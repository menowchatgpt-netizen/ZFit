import React from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';

export interface GlassCardProps extends ViewProps {
  /** Border-radius from the radii scale or a raw number. */
  radius?: keyof typeof radii | number;
  /** Adds the soft elevated shadow. Default true. */
  elevated?: boolean;
  /** Blur intensity (0–100). Default 30. */
  intensity?: number;
  /** Layer a faint top→bottom gradient over the blur for extra depth. Default true. */
  gradient?: boolean;
  /** Internal padding shortcut. */
  padding?: number;
}

/**
 * The visual workhorse of the entire app. A frosted, slightly tinted
 * surface with a 1 px hairline border and an optional gradient sheen.
 * On Android, where BlurView is approximated, we fall back to a solid
 * tinted surface so the contrast stays right.
 */
export function GlassCard({
  radius = 'lg',
  elevated = true,
  intensity = 30,
  gradient = true,
  padding,
  style,
  children,
  ...rest
}: GlassCardProps) {
  const { colors, mode, shadows } = useTheme();
  const r = typeof radius === 'number' ? radius : radii[radius];

  const content = (
    <>
      {gradient ? (
        <LinearGradient
          colors={colors.gradientCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}
      <View style={[{ padding }, style]} {...rest}>
        {children}
      </View>
    </>
  );

  // Android BlurView is unreliable on lower-end devices — use a tinted card.
  if (Platform.OS === 'android') {
    return (
      <View
        style={[
          styles.base,
          {
            borderRadius: r,
            backgroundColor: colors.surface,
            borderColor: colors.glassBorder,
          },
          elevated && shadows.subtle,
        ]}
      >
        {content}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.base,
        {
          borderRadius: r,
          borderColor: colors.glassBorder,
          backgroundColor: colors.glass,
        },
        elevated && shadows.subtle,
      ]}
    >
      <BlurView
        tint={mode === 'dark' ? 'dark' : 'light'}
        intensity={intensity}
        style={[StyleSheet.absoluteFill, { borderRadius: r, overflow: 'hidden' }]}
      />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
