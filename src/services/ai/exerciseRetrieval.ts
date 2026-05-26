import { exerciseDb } from '@/api/exerciseDb';
import type { Exercise } from '@/types/exercise';
import type {
  Equipment,
  FitnessGoal,
  InjuryArea,
  WorkoutLocation,
} from '@/types/onboarding';

/**
 * The grounding layer for the AI coach. The LLM does NOT pick exercises
 * from its training data — instead it sees a curated, deterministic
 * shortlist returned by this engine and is asked to organize them.
 *
 * Pipeline:  catalog  →  hard filters (injury / equipment)  →
 *            soft filters (preferences / dislikes / goal)   →
 *            ranking (relevance + variety)                  →
 *            top-N
 */

const BODY_PART_BY_INJURY: Record<InjuryArea, string[]> = {
  none: [],
  lowerBack: ['lower back', 'back', 'waist'],
  knee: ['upper legs', 'lower legs'],
  shoulder: ['shoulders', 'chest', 'back'],
  wrist: [],         // we filter at the equipment level instead
  ankle: ['lower legs'],
  neck: ['neck', 'shoulders'],
  hip: ['upper legs', 'waist'],
};

/** Equipment options surfaced in onboarding mapped to ExerciseDB equipment values. */
const EQUIPMENT_MAP: Record<Equipment, string[]> = {
  none: ['body weight'],
  dumbbells: ['dumbbell'],
  barbell: ['barbell', 'olympic barbell', 'ez barbell', 'trap bar', 'weighted'],
  kettlebell: ['kettlebell'],
  bands: ['band', 'resistance band', 'elastic band'],
  pullupBar: ['body weight'], // pull-ups use body weight in the catalog
  bench: ['barbell', 'dumbbell'], // bench is implicit; available alongside DB/BB
  machines: ['cable', 'leverage machine', 'sled machine', 'smith machine'],
  cardio: ['stationary bike', 'elliptical machine', 'rope', 'stepmill machine'],
};

/** Goal-driven body-part priorities (used for ranking, not filtering). */
const GOAL_BIAS: Record<FitnessGoal, string[]> = {
  loseFat: ['cardio', 'upper legs', 'back', 'chest', 'waist'],
  buildMuscle: ['chest', 'back', 'upper legs', 'shoulders', 'upper arms'],
  getStronger: ['back', 'chest', 'upper legs', 'shoulders'],
  improveEndurance: ['cardio', 'upper legs', 'lower legs'],
  stayFit: ['back', 'upper legs', 'chest', 'waist'],
  athletic: ['upper legs', 'lower legs', 'back', 'waist', 'shoulders'],
};

export interface RetrievalQuery {
  /** Body part(s) the user (or AI) wants to train this session. */
  bodyParts?: string[];
  /** Hard limits, derived from onboarding answers. */
  equipment?: Equipment[];
  injuries?: InjuryArea[];
  /** Things the user told us they hate. Loose keyword match. */
  dislikedKeywords?: string[];
  goal?: FitnessGoal;
  location?: WorkoutLocation;
  /** Cap final list. */
  limit?: number;
}

function tokens(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function dislikedHit(name: string, disliked: string[]): boolean {
  if (disliked.length === 0) return false;
  const tks = new Set(tokens(name));
  return disliked.some((d) =>
    tokens(d).some((t) => t.length >= 3 && tks.has(t)),
  );
}

function homeFriendly(eq: string): boolean {
  return ['body weight', 'dumbbell', 'kettlebell', 'band', 'resistance band'].some((k) =>
    eq.includes(k),
  );
}

export interface RetrievalResult {
  exercises: Exercise[];
  total: number;
  /** How many candidates were dropped by hard filters — useful for debugging. */
  dropped: { injury: number; equipment: number; disliked: number };
}

export async function retrieveExercises(q: RetrievalQuery): Promise<RetrievalResult> {
  const {
    bodyParts,
    equipment = [],
    injuries = [],
    dislikedKeywords = [],
    goal,
    location,
    limit = 25,
  } = q;

  // 1. Pull candidates. If a body-part filter exists, fetch each part in
  //    parallel (each call is cached) and merge — this is far cheaper
  //    than listAll() and works against the rate-limited free tier.
  let pool: Exercise[] = [];
  if (bodyParts && bodyParts.length > 0) {
    const groups = await Promise.all(bodyParts.map((bp) => exerciseDb.byBodyPart(bp)));
    pool = groups.flat();
  } else {
    pool = await exerciseDb.listAll(0, 0);
  }

  // De-dupe across groups
  const seen = new Set<string>();
  pool = pool.filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)));

  // 2. Build hard-filter sets
  const blockedBodyParts = new Set<string>();
  for (const inj of injuries) {
    if (inj === 'none') continue;
    BODY_PART_BY_INJURY[inj].forEach((bp) => blockedBodyParts.add(bp));
  }

  const allowedEquipment = new Set<string>();
  if (equipment.length === 0 || equipment.includes('none')) {
    allowedEquipment.add('body weight');
  }
  for (const e of equipment) EQUIPMENT_MAP[e].forEach((v) => allowedEquipment.add(v));

  const dropped = { injury: 0, equipment: 0, disliked: 0 };

  // 3. Apply hard filters
  let filtered = pool.filter((ex) => {
    if (blockedBodyParts.has(ex.bodyPart)) {
      dropped.injury += 1;
      return false;
    }
    if (allowedEquipment.size > 0 && !allowedEquipment.has(ex.equipment)) {
      dropped.equipment += 1;
      return false;
    }
    if (dislikedHit(ex.name, dislikedKeywords)) {
      dropped.disliked += 1;
      return false;
    }
    return true;
  });

  // 4. Ranking — goal bias + variety across body parts
  const bias = goal ? GOAL_BIAS[goal] : [];
  const score = (ex: Exercise): number => {
    let s = 0;
    const idx = bias.indexOf(ex.bodyPart);
    if (idx >= 0) s += 10 - idx;
    if (location === 'home' && homeFriendly(ex.equipment)) s += 3;
    if (ex.equipment === 'body weight') s += 1; // ubiquitous
    return s;
  };
  filtered.sort((a, b) => score(b) - score(a));

  // 5. Variety pass: round-robin across body parts to avoid 25 chest exercises.
  const byPart = new Map<string, Exercise[]>();
  for (const ex of filtered) {
    const list = byPart.get(ex.bodyPart) ?? [];
    list.push(ex);
    byPart.set(ex.bodyPart, list);
  }
  const out: Exercise[] = [];
  let rounds = 0;
  while (out.length < limit && rounds < 100) {
    let added = 0;
    for (const list of byPart.values()) {
      if (out.length >= limit) break;
      const next = list.shift();
      if (next) {
        out.push(next);
        added += 1;
      }
    }
    if (added === 0) break;
    rounds += 1;
  }

  return { exercises: out, total: filtered.length, dropped };
}

/**
 * Compact text representation suitable for inclusion in an LLM prompt.
 * Each line: id | name | bodyPart | target | equipment.
 */
export function exercisesToPromptContext(items: Exercise[]): string {
  return items
    .map((e) => `${e.id} | ${e.name} | ${e.bodyPart} | ${e.target} | ${e.equipment}`)
    .join('\n');
}
