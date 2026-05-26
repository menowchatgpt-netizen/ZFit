import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { Screen, Text, PremiumButton } from '@/components/common';
import { OptionCard } from '@/components/onboarding/OptionCard';
import { NumberStepper } from '@/components/onboarding/NumberStepper';
import { TagsInput } from '@/components/onboarding/TagsInput';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { motion, spacing } from '@/theme/tokens';
import { useOnboardingStore } from '@/stores/onboardingStore';
import { useAuthStore } from '@/stores/authStore';
import { profileService } from '@/services/profiles/profileService';
import { ONBOARDING_STEPS, STEP_COUNT, SUBTITLE_FOR, TITLE_FOR, type Step } from './steps';
import type { OnboardingAnswers } from '@/types/onboarding';

/**
 * Generic, config-driven onboarding flow. The `ONBOARDING_STEPS` array
 * (in `./steps.ts`) describes every question; this component just walks
 * the list and renders the appropriate input for each step's `kind`.
 *
 * On the final step we persist to Supabase via `profileService.saveOnboarding`
 * and toggle the `onboarded` flag on the auth store — RootNavigator picks
 * up the change and animates over to the main tab navigator.
 */
export function OnboardingFlow() {
  const t = useT();
  const { colors } = useTheme();
  const userId = useAuthStore((s) => s.user?.id);
  const setOnboarded = useAuthStore((s) => s.setOnboarded);

  const step = useOnboardingStore((s) => s.step);
  const answers = useOnboardingStore((s) => s.answers);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const setStep = useOnboardingStore((s) => s.setStep);
  const reset = useOnboardingStore((s) => s.reset);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clamp step to a valid index (defends against stale persisted state).
  const safeStep = Math.max(0, Math.min(step, STEP_COUNT - 1));
  const current: Step = ONBOARDING_STEPS[safeStep];

  // Animated progress bar
  const progress = useSharedValue((safeStep + 1) / STEP_COUNT);
  useEffect(() => {
    progress.value = withTiming((safeStep + 1) / STEP_COUNT, {
      duration: motion.base,
      easing: Easing.out(Easing.cubic),
    });
  }, [safeStep, progress]);
  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const canAdvance = useMemo(() => {
    const v = answers[current.id];
    if (current.optional) return true;
    if (current.kind === 'multi') return Array.isArray(v) && v.length > 0;
    if (current.kind === 'tags') return true; // optional
    return v !== undefined && v !== null;
  }, [answers, current]);

  const onBack = useCallback(() => {
    if (safeStep === 0) return;
    setStep(safeStep - 1);
  }, [safeStep, setStep]);

  const onNext = useCallback(async () => {
    if (safeStep < STEP_COUNT - 1) {
      setStep(safeStep + 1);
      return;
    }
    // Final step → persist
    if (!userId) return;
    setSubmitting(true);
    setError(null);
    try {
      // Apply numeric defaults so the persisted row is complete.
      const payload: OnboardingAnswers = {
        gender: (answers.gender ?? 'preferNot') as OnboardingAnswers['gender'],
        age: answers.age ?? 28,
        height: answers.height ?? 175,
        weight: answers.weight ?? 75,
        goal: (answers.goal ?? 'stayFit') as OnboardingAnswers['goal'],
        experience: (answers.experience ?? 'beginner') as OnboardingAnswers['experience'],
        injuries: (answers.injuries ?? ['none']) as OnboardingAnswers['injuries'],
        equipment: (answers.equipment ?? ['none']) as OnboardingAnswers['equipment'],
        location: (answers.location ?? 'home') as OnboardingAnswers['location'],
        daysPerWeek: answers.daysPerWeek ?? 4,
        style: (answers.style ?? 'hypertrophy') as OnboardingAnswers['style'],
        dislikedExercises: answers.dislikedExercises ?? [],
        diet: (answers.diet ?? 'none') as OnboardingAnswers['diet'],
      };
      await profileService.saveOnboarding(userId, payload);
      setOnboarded(true);
      reset();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }, [safeStep, setStep, userId, answers, setOnboarded, reset]);

  return (
    <Screen padded edges={['top', 'left', 'right']} underTabBar={false}>
      {/* ---- Header: back arrow + progress ---- */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.backWrap}>
            {safeStep > 0 ? (
              <Ionicons
                name="chevron-back"
                size={26}
                color={colors.text}
                onPress={onBack}
              />
            ) : null}
          </View>
          <Text variant="caption" color="textMuted">
            {t('onboarding.progress', { step: safeStep + 1, total: STEP_COUNT })}
          </Text>
          <View style={styles.backWrap} />
        </View>
        <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
          <Animated.View style={[styles.barFill, { backgroundColor: colors.primary }, barStyle]} />
        </View>
      </View>

      {/* ---- Title block ---- */}
      <Animated.View
        key={`title-${safeStep}`}
        entering={FadeInDown.duration(motion.base)}
        exiting={FadeOutUp.duration(motion.fast)}
        style={styles.titleBlock}
      >
        <Text variant="h2">{t(TITLE_FOR(current.i18nKey))}</Text>
        <Text variant="body" color="textMuted" style={styles.subtitle}>
          {t(SUBTITLE_FOR(current.i18nKey))}
        </Text>
      </Animated.View>

      {/* ---- Step body ---- */}
      <Animated.View
        key={`body-${safeStep}`}
        entering={FadeInDown.delay(60).duration(motion.base)}
        style={styles.body}
      >
        <StepBody
          step={current}
          value={answers[current.id]}
          onChange={(v: unknown) => setAnswer(current.id, v as never)}
        />
      </Animated.View>

      {/* ---- Footer ---- */}
      <View style={styles.footer}>
        {error ? (
          <Text variant="caption" color="danger" align="center" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <PremiumButton
          label={
            safeStep === STEP_COUNT - 1
              ? t('common.done')
              : t('common.continue')
          }
          variant="primary"
          loading={submitting}
          disabled={!canAdvance}
          onPress={onNext}
        />
      </View>
    </Screen>
  );
}

interface StepBodyProps {
  step: Step;
  value: unknown;
  onChange: (next: unknown) => void;
}

function StepBody({ step, value, onChange }: StepBodyProps) {
  const t = useT();

  if (step.kind === 'single') {
    return (
      <View>
        {step.options.map((o) => (
          <OptionCard
            key={o.value}
            label={t(o.labelKey)}
            selected={value === o.value}
            onPress={() => onChange(o.value)}
          />
        ))}
      </View>
    );
  }

  if (step.kind === 'multi') {
    const arr = (Array.isArray(value) ? value : []) as string[];
    const toggle = (v: string) => {
      // 'none' is mutually-exclusive with the others.
      if (v === 'none') return onChange(arr.includes('none') ? [] : ['none']);
      const without = arr.filter((x) => x !== 'none');
      const next = without.includes(v) ? without.filter((x) => x !== v) : [...without, v];
      onChange(next);
    };
    return (
      <View>
        {step.options.map((o) => (
          <OptionCard
            key={o.value}
            label={t(o.labelKey)}
            multi
            selected={arr.includes(o.value)}
            onPress={() => toggle(o.value)}
          />
        ))}
      </View>
    );
  }

  if (step.kind === 'number') {
    const v = (value as number | undefined) ?? step.default;
    return (
      <NumberStepper
        value={v}
        unit={step.unit}
        min={step.min}
        max={step.max}
        onChange={(n) => onChange(n)}
      />
    );
  }

  // tags
  return (
    <TagsInput
      values={(value as string[] | undefined) ?? []}
      onChange={(next) => onChange(next)}
      placeholder="e.g. burpees"
    />
  );
}

const styles = StyleSheet.create({
  header: { marginTop: spacing.md, marginBottom: spacing.lg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  backWrap: { width: 36 },
  barTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: { height: '100%' },
  titleBlock: { marginBottom: spacing.lg },
  subtitle: { marginTop: spacing.xs },
  body: { flex: 1 },
  footer: { paddingBottom: spacing.lg },
  error: { marginBottom: spacing.sm },
});
