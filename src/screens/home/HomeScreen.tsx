import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Screen, Text, GlassCard, PremiumButton, AnimatedPressable, SectionHeader } from '@/components/common';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { useProfileQuery } from '@/hooks/useProfile';
import { greetingKey } from '@/utils/format';
import { spacing, radii } from '@/theme/tokens';
import type { MainTabParamList } from '@/navigation/MainTabs';

type Nav = BottomTabNavigationProp<MainTabParamList>;

export function HomeScreen() {
  const t = useT();
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const { data: profile } = useProfileQuery();

  const greeting = useMemo(() => t(greetingKey()), [t]);
  const firstName = profile?.full_name?.split(' ')[0] ?? '';

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text variant="caption" color="textMuted">{greeting}</Text>
        <Text variant="h1" style={styles.name}>
          {firstName || t('common.appName')}
        </Text>
      </View>

      {/* --- Hero "today's workout" card --- */}
      <GlassCard radius="xl" padding={spacing.lg} elevated>
        <LinearGradient
          colors={[`${colors.primary}24`, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <Text variant="micro" color="textMuted">{t('home.todayWorkout').toUpperCase()}</Text>
        <Text variant="h2" style={styles.heroTitle}>
          {t('home.nothingScheduled')}
        </Text>
        <View style={styles.heroRow}>
          <Stat icon="flame" label={t('home.streak', { count: 0 })} />
          <Stat icon="calendar" label={t('home.weeklyGoal')} />
        </View>
        <View style={styles.heroBtns}>
          <PremiumButton
            label={t('home.generatePlan')}
            variant="ai"
            size="md"
            leftAdornment={<Ionicons name="sparkles" size={16} color="#fff" />}
            onPress={() => navigation.navigate('AI')}
          />
        </View>
      </GlassCard>

      {/* --- Quick actions --- */}
      <SectionHeader title={t('home.quickActions')} />
      <View style={styles.quickRow}>
        <QuickTile
          icon="chatbubbles"
          label={t('home.askCoach')}
          onPress={() => navigation.navigate('AI')}
          tint={colors.ai}
        />
        <QuickTile
          icon="barbell"
          label={t('tabs.workouts')}
          onPress={() => navigation.navigate('Workouts')}
          tint={colors.primary}
        />
        <QuickTile
          icon="pulse"
          label={t('home.recovery')}
          onPress={() => navigation.navigate('Progress')}
          tint={colors.warning}
        />
      </View>

      {/* --- Up next --- */}
      <SectionHeader title={t('home.upNext')} />
      <GlassCard radius="lg" padding={spacing.lg}>
        <Text variant="body" color="textMuted">
          {t('home.nothingScheduled')}
        </Text>
      </GlassCard>
    </Screen>
  );
}

function Stat({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={14} color={colors.textMuted} style={styles.statIcon} />
      <Text variant="caption" color="textMuted">{label}</Text>
    </View>
  );
}

interface QuickTileProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tint: string;
  onPress: () => void;
}
function QuickTile({ icon, label, tint, onPress }: QuickTileProps) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable onPress={onPress} style={styles.tileWrap}>
      <GlassCard radius="lg" padding={spacing.md} elevated style={styles.tile}>
        <View style={[styles.tileIcon, { backgroundColor: `${tint}22` }]}>
          <Ionicons name={icon} size={20} color={tint} />
        </View>
        <Text variant="bodyStrong" tint={colors.text} style={styles.tileLabel} numberOfLines={2}>
          {label}
        </Text>
      </GlassCard>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: spacing.md, marginBottom: spacing.lg },
  name: { marginTop: spacing.xxs },
  heroTitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  heroRow: { flexDirection: 'row', gap: spacing.lg, marginBottom: spacing.lg },
  stat: { flexDirection: 'row', alignItems: 'center' },
  statIcon: { marginRight: 6 },
  heroBtns: { },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  tileWrap: { flex: 1 },
  tile: { minHeight: 110, justifyContent: 'space-between' },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { marginTop: spacing.sm },
});
