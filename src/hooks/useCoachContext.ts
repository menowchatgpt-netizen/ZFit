import { useMemo } from 'react';

import { useProfileQuery, useOnboardingQuery } from './useProfile';
import type { CoachContext } from '@/services/ai/prompts';
import type { OnboardingAnswers } from '@/types/onboarding';
import type { OnboardingRow } from '@/types/database';

/**
 * Bridges Supabase rows → the shape the AI prompt builder expects.
 * Reading both queries here keeps every chat call in sync with the
 * latest profile changes.
 */
export function useCoachContext(): {
  ctx: CoachContext;
  answers: Partial<OnboardingAnswers>;
  loading: boolean;
} {
  const profile = useProfileQuery();
  const onboarding = useOnboardingQuery();

  const answers = useMemo<Partial<OnboardingAnswers>>(() => {
    const row: OnboardingRow | null = onboarding.data ?? null;
    if (!row) return {};
    return {
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      height: row.height_cm ?? undefined,
      weight: row.weight_kg ?? undefined,
      goal: row.goal ?? undefined,
      experience: row.experience ?? undefined,
      injuries: row.injuries ?? [],
      equipment: row.equipment ?? [],
      location: row.location ?? undefined,
      daysPerWeek: row.days_per_week ?? undefined,
      style: row.style ?? undefined,
      dislikedExercises: row.disliked_exercises ?? [],
      diet: row.diet ?? undefined,
    };
  }, [onboarding.data]);

  const ctx = useMemo<CoachContext>(
    () => ({
      profile: profile.data
        ? {
            full_name: profile.data.full_name,
            locale: profile.data.locale,
            ai_tone: profile.data.ai_tone,
          }
        : null,
      answers,
    }),
    [profile.data, answers],
  );

  return {
    ctx,
    answers,
    loading: profile.isLoading || onboarding.isLoading,
  };
}
