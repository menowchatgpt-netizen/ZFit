/**
 * Hand-written, narrow Database type for the Supabase client.
 * Mirrors `supabase/schema.sql`. If you add tables, extend this type.
 *
 * For full auto-generated types, run:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.generated.ts
 * and re-export from this file. We use a hand-written subset to keep the
 * client bundle small and onboarding fast for new contributors.
 */

import type {
  DietaryPreference,
  Equipment,
  ExperienceLevel,
  FitnessGoal,
  Gender,
  InjuryArea,
  WorkoutLocation,
  WorkoutStyle,
} from './onboarding';

export type ThemePref = 'system' | 'dark' | 'light';
export type AiTone = 'friendly' | 'strict' | 'scientific';

export interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  locale: 'en' | 'ru';
  theme_pref: ThemePref;
  ai_tone: AiTone;
  onboarded: boolean;
  pro: boolean;
  created_at: string;
  updated_at: string;
}

export interface OnboardingRow {
  user_id: string;
  gender: Gender | null;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  goal: FitnessGoal | null;
  experience: ExperienceLevel | null;
  injuries: InjuryArea[];
  equipment: Equipment[];
  location: WorkoutLocation | null;
  days_per_week: number | null;
  style: WorkoutStyle | null;
  disliked_exercises: string[];
  diet: DietaryPreference | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  source: 'ai' | 'manual' | 'template';
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null;
  estimated_minutes: number | null;
  target_muscles: string[];
  data: WorkoutPayload;
  favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkoutPayload {
  warmup?: WorkoutBlock;
  blocks: WorkoutBlock[];
  cooldown?: WorkoutBlock;
}

export interface WorkoutBlock {
  name: string;
  description?: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutExercise {
  /** ExerciseDB id, when grounded against the catalog */
  exerciseId?: string;
  name: string;
  /** primary muscle group (lowercase ExerciseDB key) */
  bodyPart?: string;
  equipment?: string;
  sets: number;
  reps?: string;       // can be a range like "8-10"
  durationSec?: number;
  restSec?: number;
  rpe?: number;
  notes?: string;
  gifUrl?: string;
}

export interface ChatMessageRow {
  id: string;
  user_id: string;
  thread_id: string | null;
  role: 'user' | 'assistant' | 'system';
  content: string;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export interface BodyProgressRow {
  id: string;
  user_id: string;
  recorded_at: string; // YYYY-MM-DD
  weight_kg: number | null;
  body_fat_pct: number | null;
  chest_cm: number | null;
  waist_cm: number | null;
  hips_cm: number | null;
  arms_cm: number | null;
  thighs_cm: number | null;
  notes: string | null;
  created_at: string;
}

export interface RecoveryRow {
  id: string;
  user_id: string;
  recorded_at: string;
  sleep_hours: number | null;
  soreness: Record<string, number> | null;
  energy: number | null;
  mood: number | null;
  readiness: number | null;
  notes: string | null;
  created_at: string;
}

export interface SettingsRow {
  user_id: string;
  push_workout_reminders: boolean;
  push_ai_tips: boolean;
  push_streak_alerts: boolean;
  units: 'metric' | 'imperial';
  data: Record<string, unknown>;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: { Row: ProfileRow; Insert: Partial<ProfileRow> & { id: string }; Update: Partial<ProfileRow> };
      onboarding_answers: { Row: OnboardingRow; Insert: Partial<OnboardingRow> & { user_id: string }; Update: Partial<OnboardingRow> };
      workouts: { Row: WorkoutRow; Insert: Omit<WorkoutRow, 'id' | 'created_at' | 'updated_at'> & { id?: string }; Update: Partial<WorkoutRow> };
      workout_history: { Row: any; Insert: any; Update: any };
      exercise_favorites: { Row: any; Insert: any; Update: any };
      ai_chat_history: { Row: ChatMessageRow; Insert: Partial<ChatMessageRow> & { user_id: string; role: ChatMessageRow['role']; content: string }; Update: Partial<ChatMessageRow> };
      body_progress: { Row: BodyProgressRow; Insert: Partial<BodyProgressRow> & { user_id: string }; Update: Partial<BodyProgressRow> };
      recovery_tracking: { Row: RecoveryRow; Insert: Partial<RecoveryRow> & { user_id: string }; Update: Partial<RecoveryRow> };
      subscriptions: { Row: any; Insert: any; Update: any };
      notifications: { Row: any; Insert: any; Update: any };
      settings: { Row: SettingsRow; Insert: Partial<SettingsRow> & { user_id: string }; Update: Partial<SettingsRow> };
      user_goals: { Row: any; Insert: any; Update: any };
    };
    Views: {
      completed_workouts: { Row: any };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
