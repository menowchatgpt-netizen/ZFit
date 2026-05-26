import { supabase } from '@/api/supabase';
import type { OnboardingRow, ProfileRow } from '@/types/database';
import type { OnboardingAnswers } from '@/types/onboarding';

export const profileService = {
  async getProfile(userId: string): Promise<ProfileRow | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async updateProfile(userId: string, patch: Partial<ProfileRow>): Promise<void> {
    const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
    if (error) throw error;
  },

  async getOnboarding(userId: string): Promise<OnboardingRow | null> {
    const { data, error } = await supabase
      .from('onboarding_answers')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async saveOnboarding(userId: string, a: OnboardingAnswers): Promise<void> {
    const row = {
      user_id: userId,
      gender: a.gender,
      age: a.age,
      height_cm: a.height,
      weight_kg: a.weight,
      goal: a.goal,
      experience: a.experience,
      injuries: a.injuries,
      equipment: a.equipment,
      location: a.location,
      days_per_week: a.daysPerWeek,
      style: a.style,
      disliked_exercises: a.dislikedExercises,
      diet: a.diet,
    };
    const { error: e1 } = await supabase
      .from('onboarding_answers')
      .upsert(row, { onConflict: 'user_id' });
    if (e1) throw e1;

    const { error: e2 } = await supabase
      .from('profiles')
      .update({ onboarded: true })
      .eq('id', userId);
    if (e2) throw e2;
  },
};
