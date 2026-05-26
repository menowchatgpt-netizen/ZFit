import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { AnimatedPressable } from '@/components/common/AnimatedPressable';
import { GlassCard } from '@/components/common/GlassCard';
import { Text } from '@/components/common/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export interface NumberStepperProps {
  value: number;
  unit: string;
  min: number;
  max: number;
  onChange: (n: number) => void;
}

/**
 * Big, tappable +/- stepper for numeric onboarding answers. Designed to
 * feel premium — large numerals, soft glass surface, and auto-clamping.
 */
export function NumberStepper({ value, unit, min, max, onChange }: NumberStepperProps) {
  const { colors } = useTheme();

  const inc = useCallback(
    (delta: number) => {
      const next = Math.max(min, Math.min(max, value + delta));
      if (next !== value) {
        onChange(next);
        Haptics.selectionAsync().catch(() => {});
      }
    },
    [min, max, value, onChange],
  );

  return (
    <GlassCard radius="lg" padding={spacing.xl} style={styles.card}>
      <View style={styles.row}>
        <AnimatedPressable
          onPress={() => inc(-1)}
          haptic={false}
          style={[styles.btn, { backgroundColor: colors.surfaceMuted }]}
        >
          <Ionicons name="remove" size={26} color={colors.text} />
        </AnimatedPressable>

        <View style={styles.value}>
          <Text variant="display" align="center">
            {value}
          </Text>
          <Text variant="caption" color="textMuted" align="center" style={styles.unit}>
            {unit}
          </Text>
        </View>

        <AnimatedPressable
          onPress={() => inc(+1)}
          haptic={false}
          style={[styles.btn, { backgroundColor: colors.surfaceMuted }]}
        >
          <Ionicons name="add" size={26} color={colors.text} />
        </AnimatedPressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  btn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { flex: 1, alignItems: 'center' },
  unit: { marginTop: 4, letterSpacing: 1 },
});
