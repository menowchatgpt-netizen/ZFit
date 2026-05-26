import React from 'react';
import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientBackground } from './GradientBackground';
import { spacing } from '@/theme/tokens';

export interface ScreenProps extends ViewProps {
  /** Wraps children in a ScrollView. Default false. */
  scroll?: boolean;
  /** Adds horizontal padding (default true). */
  padded?: boolean;
  /** Background variant. */
  variant?: 'hero' | 'flat';
  /** Edges to apply safe-area insets to. */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  /** Disables bottom inset to render under the floating tab bar. */
  underTabBar?: boolean;
}

/**
 * Standard screen scaffold. Every screen renders inside this so the
 * background, safe-area handling, and horizontal padding stay
 * consistent across the entire app.
 */
export function Screen({
  scroll = false,
  padded = true,
  variant = 'hero',
  edges = ['top', 'left', 'right'],
  underTabBar = true,
  style,
  children,
  ...rest
}: ScreenProps) {
  const Inner = scroll ? ScrollView : View;
  const innerProps = scroll
    ? {
        contentContainerStyle: [
          styles.content,
          padded && styles.padded,
          underTabBar && styles.underTabBar,
        ],
        showsVerticalScrollIndicator: false,
        keyboardShouldPersistTaps: 'handled' as const,
      }
    : { style: [styles.content, padded && styles.padded] };

  return (
    <GradientBackground variant={variant}>
      <SafeAreaView edges={edges} style={styles.flex}>
        <Inner {...(innerProps as object)} {...rest}>
          <View style={[styles.flex, style]}>{children}</View>
        </Inner>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  padded: { paddingHorizontal: spacing.lg },
  underTabBar: { paddingBottom: 120 },
});
