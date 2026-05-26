import React, { useCallback } from 'react';
import { Pressable, type PressableProps, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/theme/tokens';

const AnimPressable = Animated.createAnimatedComponent(Pressable);

export interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  style?: ViewStyle | ViewStyle[];
  /** Scale at fully pressed state. Default 0.97. Set to 1 to disable. */
  pressScale?: number;
  /** Opacity at fully pressed state. Default 1 (no fade). */
  pressOpacity?: number;
  /** Trigger a tiny haptic tap on press-in. Default true on `onPress`. */
  haptic?: boolean | 'light' | 'medium' | 'heavy';
}

/**
 * Universal premium-feel pressable. Single source of truth for the
 * subtle scale + opacity animation that runs on every interactive
 * surface in the app. Drives interactions on the UI thread via
 * Reanimated so it never drops a frame even mid-list-scroll.
 */
export function AnimatedPressable({
  style,
  pressScale = 0.97,
  pressOpacity = 1,
  haptic = true,
  onPressIn,
  onPress,
  children,
  ...rest
}: AnimatedPressableProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const fireHaptic = useCallback(() => {
    if (!haptic) return;
    const style =
      haptic === 'medium' ? Haptics.ImpactFeedbackStyle.Medium :
      haptic === 'heavy'  ? Haptics.ImpactFeedbackStyle.Heavy  :
                            Haptics.ImpactFeedbackStyle.Light;
    Haptics.impactAsync(style).catch(() => {});
  }, [haptic]);

  return (
    <AnimPressable
      {...rest}
      onPressIn={(e) => {
        scale.value = withSpring(pressScale, motion.spring);
        opacity.value = withTiming(pressOpacity, { duration: motion.fast });
        fireHaptic();
        onPressIn?.(e);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, motion.spring);
        opacity.value = withTiming(1, { duration: motion.fast });
      }}
      onPress={onPress}
      style={[aStyle, style as ViewStyle]}
    >
      {children as React.ReactNode}
    </AnimPressable>
  );
}
