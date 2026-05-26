import React, { useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useMutation } from '@tanstack/react-query';

import { Screen, Text, GlassCard, AnimatedPressable } from '@/components/common';
import { ChatBubble, type ChatRole } from '@/components/chat/ChatBubble';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { useUserId } from '@/hooks/useAuth';
import { useCoachContext } from '@/hooks/useCoachContext';
import { ask } from '@/services/ai/coachService';
import type { GeminiMessage } from '@/api/gemini';
import { spacing, radii } from '@/theme/tokens';

interface ChatMsg {
  id: string;
  role: ChatRole;
  text: string;
}

export function AIChatScreen() {
  const t = useT();
  const { colors } = useTheme();
  const userId = useUserId();
  const { ctx, answers } = useCoachContext();

  const [messages, setMessages] = useState<ChatMsg[]>([]);

  const greeting = useMemo(() => {
    const name = ctx.profile?.full_name?.split(' ')[0];
    return name ? t('chat.welcome', { name }) : t('chat.welcomeAnon');
  }, [ctx.profile, t]);

  const ask$ = useMutation({
    mutationFn: async (input: string) => {
      if (!userId) throw new Error('no-user');
      // Build the rolling Gemini history from current state. We exclude
      // any pending placeholder messages so the model only sees finalized turns.
      const history: GeminiMessage[] = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      // Pull a small grounding catalog whenever the user mentions a body part.
      const bodyParts = detectBodyParts(input);
      return ask({
        userId,
        message: input,
        history,
        context: ctx,
        retrieval: {
          bodyParts: bodyParts.length ? bodyParts : undefined,
          equipment: answers.equipment,
          injuries: answers.injuries,
          dislikedKeywords: answers.dislikedExercises,
          goal: answers.goal,
          location: answers.location,
          limit: 20,
        },
        persist: true,
      });
    },
    onMutate: (input) => {
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: input },
        { id: `pending-${Date.now()}`, role: 'assistant', text: t('chat.thinking') },
      ]);
    },
    onSuccess: (res) => {
      setMessages((prev) => {
        const next = prev.slice(0, -1);
        next.push({ id: `a-${Date.now()}`, role: 'assistant', text: res.text });
        return next;
      });
    },
    onError: () => {
      setMessages((prev) => {
        const next = prev.slice(0, -1);
        next.push({ id: `e-${Date.now()}`, role: 'assistant', text: t('chat.error') });
        return next;
      });
    },
  });

  const onSuggestion = useCallback(
    (key: string) => ask$.mutate(t(key as never)),
    [ask$, t],
  );

  const empty = messages.length === 0;

  return (
    <Screen padded={false} underTabBar={false}>
      <View style={styles.head}>
        <Text variant="caption" color="textMuted">{t('chat.disclaimer')}</Text>
        <Text variant="h2" style={styles.title}>{t('chat.title')}</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        keyboardVerticalOffset={20}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {empty ? (
            <Animated.View entering={FadeIn.duration(280)} style={styles.welcome}>
              <View style={[styles.orb, { backgroundColor: colors.aiSoft }]}>
                <Ionicons name="sparkles" size={28} color={colors.ai} />
              </View>
              <Text variant="h2" align="center" style={styles.welcomeTitle}>
                {greeting}
              </Text>
              <View style={styles.suggestions}>
                <Suggestion icon="calendar" label={t('chat.suggestions.planWeek')} onPress={() => onSuggestion('chat.suggestions.planWeek')} />
                <Suggestion icon="swap-horizontal" label={t('chat.suggestions.replaceExercise')} onPress={() => onSuggestion('chat.suggestions.replaceExercise')} />
                <Suggestion icon="body" label={t('chat.suggestions.explainForm')} onPress={() => onSuggestion('chat.suggestions.explainForm')} />
                <Suggestion icon="moon" label={t('chat.suggestions.recovery')} onPress={() => onSuggestion('chat.suggestions.recovery')} />
              </View>
            </Animated.View>
          ) : (
            <View style={{ paddingTop: spacing.md }}>
              {messages.map((m) => (
                <ChatBubble key={m.id} role={m.role} text={m.text} />
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.composer}>
          <ChatComposer
            onSend={(t) => ask$.mutate(t)}
            disabled={ask$.isPending}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Suggestion({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable onPress={onPress} style={styles.suggestionWrap}>
      <GlassCard radius="lg" padding={spacing.md} elevated style={styles.suggestion}>
        <Ionicons name={icon} size={18} color={colors.ai} style={styles.suggestionIcon} />
        <Text variant="body" numberOfLines={2} style={styles.suggestionLabel}>{label}</Text>
      </GlassCard>
    </AnimatedPressable>
  );
}

/** Cheap intent detection for body-part retrieval — no LLM needed. */
function detectBodyParts(input: string): string[] {
  const map: Record<string, string> = {
    chest: 'chest', pec: 'chest', bench: 'chest',
    back: 'back', lat: 'back', row: 'back',
    leg: 'upper legs', squat: 'upper legs', quad: 'upper legs', hamstring: 'upper legs',
    glute: 'upper legs', butt: 'upper legs',
    calf: 'lower legs',
    shoulder: 'shoulders', press: 'shoulders', delt: 'shoulders',
    arm: 'upper arms', bicep: 'upper arms', tricep: 'upper arms', curl: 'upper arms',
    forearm: 'lower arms',
    abs: 'waist', core: 'waist', plank: 'waist',
    cardio: 'cardio', run: 'cardio',
    neck: 'neck',
  };
  const lc = input.toLowerCase();
  const found = new Set<string>();
  for (const [k, v] of Object.entries(map)) if (lc.includes(k)) found.add(v);
  return Array.from(found);
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { marginTop: spacing.xs },
  scroll: { flexGrow: 1, paddingBottom: spacing.lg },
  welcome: { padding: spacing.lg, alignItems: 'center', flex: 1, justifyContent: 'center' },
  orb: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  welcomeTitle: { marginBottom: spacing.lg },
  suggestions: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  suggestionWrap: { flexBasis: '48%' },
  suggestion: { flexDirection: 'row', alignItems: 'center', minHeight: 64 },
  suggestionIcon: { marginRight: spacing.sm },
  suggestionLabel: { flex: 1 },
  composer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.xs,
  },
});
