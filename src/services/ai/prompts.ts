import type { OnboardingAnswers } from '@/types/onboarding';
import type { ProfileRow } from '@/types/database';

/**
 * All prompt templates live here. Keeping them pure functions of the
 * user's profile + dictionary context makes them trivial to A/B test
 * and to translate.
 */

const TONE_DIRECTIVES = {
  friendly: 'Warm, encouraging, motivational. Use the user\'s name occasionally.',
  strict: 'Direct, no-nonsense, drill-sergeant energy. Demand accountability.',
  scientific: 'Cite mechanisms briefly (e.g. "progressive overload", "MEV"). Concise.',
} as const;

export interface CoachContext {
  profile: Pick<ProfileRow, 'full_name' | 'locale' | 'ai_tone'> | null;
  answers: Partial<OnboardingAnswers> | null;
  /** Output of `exercisesToPromptContext`. May be empty for general-knowledge questions. */
  exerciseCatalog?: string;
  /** Recent workout titles, "yyyy-mm-dd: title" format. */
  recentSessions?: string[];
}

/**
 * The system prompt. Establishes role, guardrails, and grounding rules.
 * The grounding rule ("only recommend exercises from the catalog below")
 * is what prevents hallucinated names.
 */
export function buildSystemPrompt(ctx: CoachContext): string {
  const tone = TONE_DIRECTIVES[ctx.profile?.ai_tone ?? 'friendly'];
  const lang = ctx.profile?.locale === 'ru' ? 'Russian' : 'English';
  const a = ctx.answers ?? {};
  const profileBlock = [
    a.gender && `gender: ${a.gender}`,
    a.age && `age: ${a.age}`,
    a.height && `height: ${a.height} cm`,
    a.weight && `weight: ${a.weight} kg`,
    a.goal && `goal: ${a.goal}`,
    a.experience && `experience: ${a.experience}`,
    a.injuries?.length && `injuries: ${a.injuries.join(', ')}`,
    a.equipment?.length && `equipment: ${a.equipment.join(', ')}`,
    a.location && `location: ${a.location}`,
    a.daysPerWeek && `days/week: ${a.daysPerWeek}`,
    a.style && `preferred style: ${a.style}`,
    a.dislikedExercises?.length && `disliked: ${a.dislikedExercises.join(', ')}`,
    a.diet && `diet: ${a.diet}`,
  ]
    .filter(Boolean)
    .join('\n');

  return `You are ZFit's elite AI fitness coach. ${tone}
Respond in ${lang}.

# Hard rules
- Never recommend an exercise that is NOT in the EXERCISE CATALOG block (when one is provided). If the catalog is empty, you may answer general fitness questions but do not invent specific exercise names.
- Strictly avoid loading the user's listed injury areas; replace with safe alternatives.
- Never program an exercise from the "disliked" list. Substitute it.
- Honour the user's available equipment and workout location.
- Keep answers tight: max 6 short paragraphs OR a structured block. Prefer bullets.
- Never give medical, diagnostic, or rehab advice — refer to a clinician.

# User profile
${profileBlock || '(not yet onboarded)'}

${ctx.recentSessions?.length ? `# Recent sessions\n${ctx.recentSessions.join('\n')}\n` : ''}
${ctx.exerciseCatalog ? `# EXERCISE CATALOG\n(format: id | name | bodyPart | target | equipment)\n${ctx.exerciseCatalog}\n` : ''}`;
}

/**
 * Prompt that asks the model to produce a structured workout plan as JSON.
 * The shape matches `WorkoutPayload` so we can persist it directly.
 */
export function buildWorkoutGenerationPrompt(args: {
  focus: string; // e.g. 'full body', 'upper body push', 'leg day'
  durationMinutes: number;
}): string {
  return `Build ONE training session matching this brief:
- focus: ${args.focus}
- target duration: ${args.durationMinutes} min
- difficulty must match the user's experience level

Return STRICT JSON (no prose, no markdown) shaped exactly:
{
  "title": string,
  "description": string,
  "difficulty": "beginner" | "intermediate" | "advanced",
  "estimated_minutes": number,
  "target_muscles": string[],
  "data": {
    "warmup": { "name": "Warm-up", "exercises": [ { "exerciseId": string, "name": string, "sets": 1, "durationSec": number } ] },
    "blocks": [
      {
        "name": string,
        "exercises": [
          {
            "exerciseId": string,    // MUST come from EXERCISE CATALOG above
            "name": string,
            "bodyPart": string,
            "equipment": string,
            "sets": number,
            "reps": string,           // "8-10" range or fixed "12"
            "restSec": number,
            "rpe": number             // 6-10
          }
        ]
      }
    ],
    "cooldown": { "name": "Cool-down", "exercises": [ { "exerciseId": string, "name": string, "sets": 1, "durationSec": number } ] }
  }
}`;
}

/** Prompt that asks the model to suggest a 1:1 substitute for an exercise. */
export function buildReplacementPrompt(args: {
  exerciseName: string;
  reason: string;
}): string {
  return `Suggest ONE replacement for "${args.exerciseName}". Reason: ${args.reason}.
Pick from the EXERCISE CATALOG only. Return JSON:
{ "exerciseId": string, "name": string, "why": string }`;
}
