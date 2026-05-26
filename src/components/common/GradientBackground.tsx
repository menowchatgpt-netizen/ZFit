import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme/ThemeProvider';

export interface GradientBackgroundProps extends ViewProps {
  variant?: 'hero' | 'flat';
}

/**
 * Cinematic backdrop used by every full-screen surface. The `hero`
 * variant overlays a subtle 3-stop gradient + a soft radial-ish glow
 * (faked with a second offset gradient) for depth.
 */
export function GradientBackground({
  variant = 'hero',
  children,
  style,
  ...rest
}: GradientBackgroundProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }, style]} {...rest}>
      {variant === 'hero' ? (
        <>
          <LinearGradient
            colors={colors.gradientHero}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          {/* corner glow — emphasizes "futuristic" aesthetic */}
          <LinearGradient
            colors={[`${colors.ai}26`, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFillObject, { opacity: 0.6 }]}
            pointerEvents="none"
          />
        </>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
