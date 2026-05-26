import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';

import { Screen, Text, GlassCard, AnimatedPressable, SectionHeader } from '@/components/common';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { useUserId } from '@/hooks/useAuth';
import { workoutService } from '@/services/workouts/workoutService';
import type { WorkoutRow } from '@/types/database';
import { spacing, radii } from '@/theme/tokens';

export function WorkoutsScreen() {
  const { colors } = useTheme();
  const t = useT();
  const userId = useUserId();

  const list = useQuery({
    queryKey: ['workouts', userId],
    queryFn: () => (userId ? workoutService.list(userId, 50) : Promise.resolve([] as WorkoutRow[])),
    enabled: !!userId,
  });

  return (
    <Screen padded={false}>
      <View style={styles.head}>
        <Text variant="h1">{t('workouts.title')}</Text>
      </View>

      <View style={styles.tabs}>
        <Pill label={t('workouts.generated')} active />
        <Pill label={t('workouts.favorites')} />
        <Pill label={t('workouts.history')} />
      </View>

      <View style={styles.listWrap}>
        {list.isLoading ? (
          <Skeleton />
        ) : (list.data ?? []).length === 0 ? (
          <GlassCard radius="lg" padding={spacing.xl} style={styles.empty}>
            <Ionicons name="barbell-outline" size={36} color={colors.textMuted} />
            <Text variant="body" color="textMuted" align="center" style={styles.emptyText}>
              {t('workouts.empty')}
            </Text>
          </GlassCard>
        ) : (
          <FlashList
            data={list.data ?? []}
            estimatedItemSize={132}
            renderItem={({ item }) => <WorkoutItem w={item} />}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listInner}
            ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          />
        )}
      </View>
    </Screen>
  );
}

function Pill({ label, active }: { label: string; active?: boolean }) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable
      style={[
        styles.pill,
        {
          backgroundColor: active ? colors.primarySoft : colors.surfaceElevated,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Text variant="caption" tint={active ? colors.primary : colors.textMuted}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

function WorkoutItem({ w }: { w: WorkoutRow }) {
  const { colors } = useTheme();
  const t = useT();
  const exerciseCount =
    (w.data?.warmup?.exercises?.length ?? 0) +
    (w.data?.blocks?.reduce((acc, b) => acc + b.exercises.length, 0) ?? 0) +
    (w.data?.cooldown?.exercises?.length ?? 0);

  return (
    <AnimatedPressable>
      <GlassCard radius="lg" padding={spacing.lg} elevated>
        <View style={styles.itemHead}>
          <View style={[styles.itemBadge, { backgroundColor: colors.aiSoft }]}>
            <Ionicons name="sparkles" size={12} color={colors.ai} />
            <Text variant="micro" tint={colors.ai} style={{ marginLeft: 4 }}>
              {t('workouts.generated').toUpperCase()}
            </Text>
          </View>
          {w.favorite ? <Ionicons name="bookmark" size={18} color={colors.primary} /> : null}
        </View>
        <Text variant="title" style={styles.itemTitle} numberOfLines={2}>
          {w.title}
        </Text>
        <View style={styles.itemMeta}>
          <Meta icon="time-outline" label={t('workouts.minutes', { count: w.estimated_minutes ?? 0 })} />
          <Meta icon="list-outline" label={t('workouts.exercises', { count: exerciseCount })} />
          {w.difficulty ? <Meta icon="flash-outline" label={w.difficulty} /> : null}
        </View>
      </GlassCard>
    </AnimatedPressable>
  );
}

function Meta({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={13} color={colors.textMuted} style={{ marginRight: 4 }} />
      <Text variant="caption" color="textMuted">{label}</Text>
    </View>
  );
}

function Skeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={[styles.skel, { backgroundColor: colors.surfaceMuted }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, marginBottom: spacing.md },
  tabs: { flexDirection: 'row', gap: spacing.xs, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  listWrap: { flex: 1 },
  listInner: { paddingHorizontal: spacing.lg, paddingBottom: 140 },
  empty: { marginHorizontal: spacing.lg, alignItems: 'center' },
  emptyText: { marginTop: spacing.sm },
  itemHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  itemTitle: { marginTop: spacing.sm },
  itemMeta: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm, flexWrap: 'wrap' },
  meta: { flexDirection: 'row', alignItems: 'center' },
  skel: { height: 132, borderRadius: radii.lg, opacity: 0.5 },
});
