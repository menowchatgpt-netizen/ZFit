import React from 'react';
import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AnimatedPressable } from './AnimatedPressable';
import { Text } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

export type PremiumButtonVariant = 'primary' | 'secondary' | 'ghost' | 'ai';
export type PremiumButtonSize = 'sm' | 'md' | 'lg';

export interface PremiumButtonProps {
  label: string;
  onPress?: () => void;
  variant?: PremiumButtonVariant;
  size?: PremiumButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  testID?: string;
}

const HEIGHT: Record<PremiumButtonSize, number> = { sm: 40, md: 52, lg: 60 };
const PADDING_X: Record<PremiumButtonSize, number> = { sm: spacing.md, md: spacing.lg, lg: spacing.xl };

export function PremiumButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = true,
  leftAdornment,
  rightAdornment,
  style,
  testID,
}: PremiumButtonProps) {
  const { colors, shadows } = useTheme();

  const isGradient = variant === 'primary' || variant === 'ai';
  const gradientColors = variant === 'ai' ? colors.gradientAi : colors.gradientPrimary;

  const labelColor =
    variant === 'primary' ? colors.onPrimary :
    variant === 'ai'      ? '#FFFFFF' :
    variant === 'ghost'   ? colors.text :
                            colors.text;

  const baseStyle: ViewStyle = {
    height: HEIGHT[size],
    borderRadius: radii.pill,
    paddingHorizontal: PADDING_X[size],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : undefined,
  };

  const content = (
    <View style={styles.row}>
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <>
          {leftAdornment ? <View style={styles.adornL}>{leftAdornment}</View> : null}
          <Text variant={size === 'sm' ? 'bodyStrong' : 'title'} tint={labelColor}>
            {label}
          </Text>
          {rightAdornment ? <View style={styles.adornR}>{rightAdornment}</View> : null}
        </>
      )}
    </View>
  );

  if (isGradient) {
    return (
      <AnimatedPressable
        testID={testID}
        onPress={loading || disabled ? undefined : onPress}
        style={[baseStyle, shadows.subtle, style]}
        haptic={variant === 'ai' ? 'medium' : 'light'}
      >
        <LinearGradient
          colors={gradientColors as unknown as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {content}
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      testID={testID}
      onPress={loading || disabled ? undefined : onPress}
      style={[
        baseStyle,
        variant === 'secondary' && {
          backgroundColor: colors.surfaceElevated,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        style,
      ]}
    >
      {content}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  adornL: { marginRight: spacing.sm },
  adornR: { marginLeft: spacing.sm },
});
