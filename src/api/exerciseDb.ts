import AsyncStorage from '@react-native-async-storage/async-storage';

import { ENV } from '@/constants/config';
import type { Exercise, ExerciseDbItem } from '@/types/exercise';

/**
 * ExerciseDB client.
 *
 * - Uses RapidAPI's free tier (`exercisedb.p.rapidapi.com`).
 * - Two-layer cache: in-memory Map (instant, hot), then AsyncStorage
 *   (warm restart). Each cache entry has a 7-day TTL — exercises don't
 *   change frequently enough to justify burning the rate limit.
 * - All public methods return clean `Exercise` shapes (lowercased keys,
 *   guaranteed-array fields) so callers never touch the raw API shape.
 */

const BASE = `https://${ENV.EXERCISEDB_HOST}`;
const HEADERS = {
  'x-rapidapi-host': ENV.EXERCISEDB_HOST,
  'x-rapidapi-key': ENV.EXERCISEDB_API_KEY,
};

const TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const memCache = new Map<string, { at: number; data: unknown }>();

async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  // L1 — process memory
  const hit = memCache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data as T;

  // L2 — AsyncStorage
  try {
    const raw = await AsyncStorage.getItem(`exdb:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw) as { at: number; data: T };
      if (Date.now() - parsed.at < TTL_MS) {
        memCache.set(key, parsed);
        return parsed.data;
      }
    }
  } catch {
    /* corrupted entry — fall through to network */
  }

  const fresh = await fetcher();
  const entry = { at: Date.now(), data: fresh };
  memCache.set(key, entry);
  AsyncStorage.setItem(`exdb:${key}`, JSON.stringify(entry)).catch(() => {});
  return fresh;
}

function normalise(raw: ExerciseDbItem): Exercise {
  return {
    id: String(raw.id),
    name: raw.name,
    bodyPart: (raw.bodyPart ?? '').toLowerCase(),
    target: (raw.target ?? '').toLowerCase(),
    secondaryMuscles: (raw.secondaryMuscles ?? []).map((m) => m.toLowerCase()),
    equipment: (raw.equipment ?? '').toLowerCase(),
    gifUrl: raw.gifUrl,
    instructions: raw.instructions ?? [],
  };
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`ExerciseDB ${res.status}`);
  return (await res.json()) as T;
}

export const exerciseDb = {
  async listAll(limit = 0, offset = 0): Promise<Exercise[]> {
    const key = `all:${limit}:${offset}`;
    const data = await cached(key, () =>
      get<ExerciseDbItem[]>(`/exercises?limit=${limit}&offset=${offset}`),
    );
    return data.map(normalise);
  },
  async byBodyPart(bodyPart: string): Promise<Exercise[]> {
    const data = await cached(`bp:${bodyPart}`, () =>
      get<ExerciseDbItem[]>(`/exercises/bodyPart/${encodeURIComponent(bodyPart)}`),
    );
    return data.map(normalise);
  },
  async byTarget(target: string): Promise<Exercise[]> {
    const data = await cached(`tgt:${target}`, () =>
      get<ExerciseDbItem[]>(`/exercises/target/${encodeURIComponent(target)}`),
    );
    return data.map(normalise);
  },
  async byEquipment(equipment: string): Promise<Exercise[]> {
    const data = await cached(`eq:${equipment}`, () =>
      get<ExerciseDbItem[]>(`/exercises/equipment/${encodeURIComponent(equipment)}`),
    );
    return data.map(normalise);
  },
  async byId(id: string): Promise<Exercise | null> {
    try {
      const data = await cached(`id:${id}`, () =>
        get<ExerciseDbItem>(`/exercises/exercise/${encodeURIComponent(id)}`),
      );
      return normalise(data);
    } catch {
      return null;
    }
  },
  async bodyParts(): Promise<string[]> {
    return cached('list:bp', () => get<string[]>('/exercises/bodyPartList'));
  },
  async equipmentList(): Promise<string[]> {
    return cached('list:eq', () => get<string[]>('/exercises/equipmentList'));
  },
  async targetList(): Promise<string[]> {
    return cached('list:tgt', () => get<string[]>('/exercises/targetList'));
  },
};
