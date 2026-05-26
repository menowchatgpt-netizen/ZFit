import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Screen, Text, GlassCard, SectionHeader } from '@/components/common';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { spacing, radii } from '@/theme/tokens';

export function ProgressScreen() {
  const t = useT();
  const { colors } = useTheme();

  return (
    <Screen scroll>
      <View style={styles.head}>
        <Text variant="h1">{t('progress.title')}</Text>
      </View>

      <SectionHeader title={t('progress.overview')} />
      <View style={styles.grid}>
        <Stat icon="flame" label={t('progress.streak')} value="0" tint={colors.warning} />
        <Stat icon="time-outline" label={t('progress.minutes')} value="0" tint={colors.primary} />
        <Stat icon="barbell-outline" label={t('progress.volume')} value="0 kg" tint={colors.ai} />
        <Stat icon="checkmark-circle-outline" label={t('progress.sessions')} value="0" tint={colors.success} />
      </View>

      <SectionHeader title={t('progress.bodyMetrics')} />
      <GlassCard radius="lg" padding={spacing.lg} elevated>
        <View style={styles.metricRow}>
          <Metric label={t('progress.weight')} value="—" />
          <Metric label={t('progress.bodyFat')} value="—" />
        </View>
        <View style={styles.metricRow}>
          <Metric label={t('progress.chest')} value="—" />
          <Metric label={t('progress.waist')} value="—" />
          <Metric label={t('progress.hips')} value="—" />
        </View>
      </GlassCard>

      <SectionHeader title={t('common.week')} />
      <GlassCard radius="lg" padding={spacing.lg} elevated style={styles.chartCard}>
        <LinearGradient
          colors={[`${colors.primary}26`, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.bars}>
          {[0.2, 0.5, 0.35, 0.8, 0.6, 0.9, 0.4].map((h, i) => (
            <View
              key={i}
              style={[styles.barWrap]}
            >
              <View
                style={[
                  styles.bar,
                  { height: `${h * 100}%`, backgroundColor: colors.primary, opacity: 0.85 },
                ]}
              />
              <Text variant="micro" color="textDim" style={styles.barLabel}>
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>
    </Screen>
  );
}

interface StatProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  tint: string;
}
function Stat({ icon, label, value, tint }: StatProps) {
  return (
    <GlassCard radius="lg" padding={spacing.md} elevated style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: `${tint}22` }]}>
        <Ionicons name={icon} size={16} color={tint} />
      </View>
      <Text variant="caption" color="textMuted">{label}</Text>
      <Text variant="h2" style={styles.statValue}>{value}</Text>
    </GlassCard>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCol}>
      <Text variant="micro" color="textMuted">{label.toUpperCase()}</Text>
      <Text variant="h3" style={styles.metricValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { marginTop: spacing.md, marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statCard: { flexBasis: '48%', flexGrow: 1 },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statValue: { marginTop: 2 },

  metricRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  metricCol: { flex: 1 },
  metricValue: { marginTop: 2 },

  chartCard: { height: 220, overflow: 'hidden' },
  bars: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs },
  barWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: radii.xs, minHeight: 6 },
  barLabel: { marginTop: spacing.xs },
});
