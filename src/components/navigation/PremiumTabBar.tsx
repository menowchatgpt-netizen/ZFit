import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components/common/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { spacing, motion, radii } from '@/theme/tokens';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Workouts: 'barbell',
  AI: 'sparkles',
  Progress: 'pulse',
  Profile: 'person',
};

const TAB_LABELS: Record<string, 'tabs.home' | 'tabs.workouts' | 'tabs.ai' | 'tabs.progress' | 'tabs.profile'> = {
  Home: 'tabs.home',
  Workouts: 'tabs.workouts',
  AI: 'tabs.ai',
  Progress: 'tabs.progress',
  Profile: 'tabs.profile',
};

const AI_BUTTON_SIZE = 64;

export function PremiumTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, mode, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const t = useT();

  // Continuous gentle pulse on the AI button glow.
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + pulse.value * 0.45,
    transform: [{ scale: 1 + pulse.value * 0.08 }],
  }));

  const aiPress = useSharedValue(1);
  const aiPressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: aiPress.value }],
  }));

  return (
    <View pointerEvents="box-none" style={[styles.host, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.barWrap}>
        {Platform.OS === 'ios' ? (
          <BlurView
            intensity={50}
            tint={mode === 'dark' ? 'dark' : 'light'}
            style={[StyleSheet.absoluteFill, { borderRadius: radii.xl }]}
          />
        ) : null}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: colors.tabBar,
              borderRadius: radii.xl,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.glassBorder,
            },
          ]}
        />

        <View style={styles.row}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const isAi = route.name === 'AI';

            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                Haptics.selectionAsync().catch(() => {});
                navigation.navigate(route.name);
              }
            };

            if (isAi) {
              return (
                <View key={route.key} style={styles.aiSlot}>
                  <Animated.View
                    style={[
                      styles.aiGlow,
                      { shadowColor: colors.ai },
                      shadows.glow,
                      glowStyle,
                    ]}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t(TAB_LABELS[route.name])}
                    onPress={onPress}
                    onPressIn={() => {
                      aiPress.value = withSpring(0.92, motion.spring);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                    }}
                    onPressOut={() => {
                      aiPress.value = withSpring(1, motion.spring);
                    }}
                  >
                    <Animated.View style={[styles.aiButton, aiPressStyle]}>
                      <LinearGradient
                        colors={colors.gradientAi as unknown as [string, string, ...string[]]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                      />
                      <Ionicons name="sparkles" size={26} color="#FFFFFF" />
                    </Animated.View>
                  </Pressable>
                </View>
              );
            }

            return (
              <TabItem
                key={route.key}
                focused={focused}
                onPress={onPress}
                icon={ICONS[route.name]}
                label={t(TAB_LABELS[route.name])}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

interface TabItemProps {
  focused: boolean;
  onPress: () => void;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}

function TabItem({ focused, onPress, icon, label }: TabItemProps) {
  const { colors } = useTheme();
  const progress = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(focused ? 1 : 0, { duration: motion.fast });
  }, [focused, progress]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.4 + progress.value * 0.6 }],
  }));

  const tint = focused ? colors.text : colors.textDim;

  return (
    <Pressable onPress={onPress} style={styles.item} accessibilityRole="button" accessibilityLabel={label}>
      <Ionicons name={icon} size={22} color={tint} />
      <Text variant="micro" tint={tint} style={styles.label}>
        {label}
      </Text>
      <Animated.View style={[styles.dot, { backgroundColor: colors.primary }, dotStyle]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
  },
  barWrap: {
    height: 70,
    borderRadius: radii.xl,
    overflow: 'visible',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  label: { marginTop: 4 },
  dot: {
    position: 'absolute',
    bottom: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  aiSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiButton: {
    width: AI_BUTTON_SIZE,
    height: AI_BUTTON_SIZE,
    borderRadius: AI_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginTop: -34, // elevates above the bar
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  aiGlow: {
    position: 'absolute',
    top: -34,
    width: AI_BUTTON_SIZE,
    height: AI_BUTTON_SIZE,
    borderRadius: AI_BUTTON_SIZE / 2,
  },
});
