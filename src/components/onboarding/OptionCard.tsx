import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/common/AnimatedPressable';
import { Text } from '@/components/common/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { motion, radii, spacing } from '@/theme/tokens';

export interface OptionCardProps {
  label: string;
  selected: boolean;
  multi?: boolean;
  onPress: () => void;
}

export function OptionCard({ label, selected, multi, onPress }: OptionCardProps) {
  const { colors } = useTheme();
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(selected ? 1 : 0, { duration: motion.fast });
  }, [selected, progress]);

  const animStyle = useAnimatedStyle(() => ({
    borderColor: progress.value > 0.5 ? colors.primary : colors.border,
    backgroundColor:
      progress.value > 0.5 ? colors.primarySoft : colors.surfaceElevated,
  }));

  return (
    <AnimatedPressable onPress={onPress} pressScale={0.98}>
      <Animated.View style={[styles.card, animStyle]}>
        <Text
          variant="bodyStrong"
          color={selected ? 'text' : 'text'}
          style={styles.label}
        >
          {label}
        </Text>
        <View
          style={[
            styles.indicator,
            multi ? styles.indicatorBox : styles.indicatorDot,
            { borderColor: selected ? colors.primary : colors.borderStrong },
            selected && { backgroundColor: colors.primary },
          ]}
        >
          {selected ? (
            <Ionicons name="checkmark" size={14} color={colors.onPrimary} />
          ) : null}
        </View>
      </Animated.View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
  },
  label: { flex: 1 },
  indicator: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  indicatorDot: { borderRadius: 11 },
  indicatorBox: { borderRadius: 6 },
});
