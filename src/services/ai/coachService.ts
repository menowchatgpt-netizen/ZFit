import { generate, parseJsonResponse, type GeminiMessage } from '@/api/gemini';
import { supabase } from '@/api/supabase';
import {
  buildReplacementPrompt,
  buildSystemPrompt,
  buildWorkoutGenerationPrompt,
  type CoachContext,
} from './prompts';
import {
  exercisesToPromptContext,
  retrieveExercises,
  type RetrievalQuery,
} from './exerciseRetrieval';
import type { WorkoutPayload } from '@/types/database';
import type { Exercise } from '@/types/exercise';

/**
 * High-level orchestration for the AI coach.
 *
 * Every call follows the same pattern:
 *   1. retrieve exercise catalog grounded to the user's constraints
 *   2. build a system prompt that includes the catalog + profile
 *   3. call Gemini with the chat history + new user turn
 *   4. (optional) persist the user + assistant message to ai_chat_history
 */

export interface AskOptions {
  userId: string;
  message: string;
  /** Last-N messages for context. Pass empty array on a fresh thread. */
  history: GeminiMessage[];
  context: CoachContext;
  threadId?: string;
  /** Tighter retrieval scope when the user asks about specific muscles. */
  retrieval?: RetrievalQuery;
  persist?: boolean;
}

export interface AskResult {
  text: string;
  usedCatalog: number;
}

async function buildContextWithCatalog(
  base: CoachContext,
  retrieval?: RetrievalQuery,
): Promise<{ ctx: CoachContext; pool: Exercise[] }> {
  if (!retrieval) return { ctx: base, pool: [] };
  try {
    const r = await retrieveExercises(retrieval);
    return {
      ctx: { ...base, exerciseCatalog: exercisesToPromptContext(r.exercises) },
      pool: r.exercises,
    };
  } catch {
    // ExerciseDB is down or unconfigured — degrade gracefully to general advice.
    return { ctx: base, pool: [] };
  }
}

export async function ask(opts: AskOptions): Promise<AskResult> {
  const { ctx, pool } = await buildContextWithCatalog(opts.context, opts.retrieval);
  const system = buildSystemPrompt(ctx);

  const text = await generate({
    systemInstruction: system,
    history: opts.history,
    userMessage: opts.message,
    temperature: 0.6,
    maxOutputTokens: 900,
  });

  if (opts.persist) {
    await supabase.from('ai_chat_history').insert([
      { user_id: opts.userId, thread_id: opts.threadId ?? null, role: 'user',      content: opts.message },
      { user_id: opts.userId, thread_id: opts.threadId ?? null, role: 'assistant', content: text },
    ]);
  }

  return { text, usedCatalog: pool.length };
}

export interface GeneratedWorkout {
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimated_minutes: number;
  target_muscles: string[];
  data: WorkoutPayload;
}

export async function generateWorkout(args: {
  context: CoachContext;
  retrieval: RetrievalQuery;
  focus: string;
  durationMinutes: number;
}): Promise<GeneratedWorkout> {
  const { ctx } = await buildContextWithCatalog(args.context, args.retrieval);
  const system = buildSystemPrompt(ctx);
  const userPrompt = buildWorkoutGenerationPrompt({
    focus: args.focus,
    durationMinutes: args.durationMinutes,
  });
  const raw = await generate({
    systemInstruction: system,
    history: [],
    userMessage: userPrompt,
    temperature: 0.5,
    maxOutputTokens: 1800,
    json: true,
  });
  return parseJsonResponse<GeneratedWorkout>(raw);
}

export async function suggestReplacement(args: {
  context: CoachContext;
  retrieval: RetrievalQuery;
  exerciseName: string;
  reason: string;
}): Promise<{ exerciseId: string; name: string; why: string }> {
  const { ctx } = await buildContextWithCatalog(args.context, args.retrieval);
  const system = buildSystemPrompt(ctx);
  const raw = await generate({
    systemInstruction: system,
    history: [],
    userMessage: buildReplacementPrompt(args),
    temperature: 0.4,
    maxOutputTokens: 250,
    json: true,
  });
  return parseJsonResponse(raw);
}
