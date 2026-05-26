import { supabase } from '@/api/supabase';
import type { WorkoutRow } from '@/types/database';
import type { GeneratedWorkout } from '@/services/ai/coachService';

export const workoutService = {
  async list(userId: string, limit = 25): Promise<WorkoutRow[]> {
    const { data, error } = await supabase
      .from('workouts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },

  async favorites(userId: string): Promise<WorkoutRow[]> {
    const { data, error } = await supabase
      .from('workouts')
      .select('*')
      .eq('user_id', userId)
      .eq('favorite', true)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async saveGenerated(userId: string, w: GeneratedWorkout): Promise<WorkoutRow> {
    const { data, error } = await supabase
      .from('workouts')
      .insert({
        user_id: userId,
        title: w.title,
        description: w.description,
        source: 'ai',
        difficulty: w.difficulty,
        estimated_minutes: w.estimated_minutes,
        target_muscles: w.target_muscles,
        data: w.data,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as WorkoutRow;
  },

  async toggleFavorite(workoutId: string, favorite: boolean): Promise<void> {
    const { error } = await supabase
      .from('workouts')
      .update({ favorite })
      .eq('id', workoutId);
    if (error) throw error;
  },

  async logSession(userId: string, workoutId: string | null, payload: {
    durationSeconds: number;
    totalVolumeKg?: number;
    setsLog?: unknown;
    notes?: string;
  }): Promise<void> {
    const { error } = await supabase.from('workout_history').insert({
      user_id: userId,
      workout_id: workoutId,
      started_at: new Date(Date.now() - payload.durationSeconds * 1000).toISOString(),
      completed_at: new Date().toISOString(),
      duration_seconds: payload.durationSeconds,
      total_volume_kg: payload.totalVolumeKg ?? null,
      sets_log: payload.setsLog ?? [],
      notes: payload.notes ?? null,
    });
    if (error) throw error;
  },
};
