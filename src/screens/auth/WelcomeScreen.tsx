import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '@/components/common/Screen';
import { Text } from '@/components/common/Text';
import { PremiumButton } from '@/components/common/PremiumButton';
import { GlassCard } from '@/components/common/GlassCard';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { spacing, motion } from '@/theme/tokens';
import type { AuthStackParamList } from '@/navigation/AuthNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const t = useT();

  // Slow rotating aurora behind the orb
  const angle = useSharedValue(0);
  useEffect(() => {
    angle.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 8000, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 8000, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [angle]);
  const auroraStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${angle.value * 360}deg` }],
  }));

  // Subtle entrance
  const fade = useSharedValue(0);
  const lift = useSharedValue(20);
  useEffect(() => {
    fade.value = withTiming(1, { duration: motion.slow });
    lift.value = withTiming(0, { duration: motion.slow });
  }, [fade, lift]);
  const heroStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: lift.value }],
  }));

  return (
    <Screen padded edges={['top', 'left', 'right']} underTabBar={false}>
      <View style={styles.heroSlot}>
        <Animated.View style={[styles.aurora, auroraStyle]}>
          <LinearGradient
            colors={[`${colors.ai}55`, `${colors.primary}33`, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <GlassCard radius="pill" padding={28} style={styles.orb}>
          <Ionicons name="sparkles" size={56} color={colors.ai} />
        </GlassCard>
      </View>

      <Animated.View style={[styles.copy, heroStyle]}>
        <Text variant="display" align="center">
          {t('auth.welcomeTitle')}
        </Text>
        <Text variant="body" color="textMuted" align="center" style={styles.subtitle}>
          {t('auth.welcomeSubtitle')}
        </Text>
      </Animated.View>

      <View style={styles.actions}>
        <PremiumButton
          label={t('auth.getStarted')}
          variant="ai"
          onPress={() => navigation.navigate('SignUp')}
        />
        <View style={styles.spacerSm} />
        <PremiumButton
          label={t('auth.signIn')}
          variant="ghost"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroSlot: {
    flex: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aurora: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    overflow: 'hidden',
    opacity: 0.7,
  },
  orb: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xxl,
  },
  subtitle: { marginTop: spacing.md },
  actions: { marginBottom: spacing.xl },
  spacerSm: { height: spacing.sm },
});
