import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Screen, Text, GlassCard, AnimatedPressable, PremiumButton } from '@/components/common';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { useProfileQuery } from '@/hooks/useProfile';
import { authService } from '@/services/auth/authService';
import { spacing, radii } from '@/theme/tokens';
import { SettingsScreen } from '@/screens/settings/SettingsScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

type ProfileStack = {
  Index: undefined;
  Settings: undefined;
};
const Stack = createNativeStackNavigator<ProfileStack>();

export function ProfileScreen() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Index" component={ProfileIndex} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

function ProfileIndex() {
  const t = useT();
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const { data: profile } = useProfileQuery();

  return (
    <Screen scroll>
      {/* --- Identity card --- */}
      <GlassCard radius="xl" padding={spacing.lg} elevated style={styles.identity}>
        <LinearGradient
          colors={[`${colors.ai}33`, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={[styles.avatar, { backgroundColor: colors.surfaceMuted }]}>
          <Ionicons name="person" size={32} color={colors.textMuted} />
        </View>
        <View style={styles.idText}>
          <Text variant="title" numberOfLines={1}>
            {profile?.full_name ?? profile?.email ?? '—'}
          </Text>
          <Text variant="caption" color="textMuted" numberOfLines={1}>
            {profile?.email ?? ''}
          </Text>
        </View>
        <View
          style={[
            styles.plan,
            { backgroundColor: profile?.pro ? colors.primarySoft : colors.surfaceMuted },
          ]}
        >
          <Text
            variant="micro"
            tint={profile?.pro ? colors.primary : colors.textMuted}
          >
            {(profile?.pro ? t('profile.pro') : t('profile.free')).toUpperCase()}
          </Text>
        </View>
      </GlassCard>

      {/* --- Menu rows --- */}
      <View style={styles.menu}>
        <Row
          icon="settings-outline"
          label={t('profile.settings')}
          onPress={() => navigation.navigate('Settings')}
        />
        <Row icon="bookmark-outline" label={t('profile.plans')} />
        <Row icon="trophy-outline" label={t('profile.achievements')} />
        <Row icon="star-outline" label={t('profile.subscription')} />
      </View>

      {!profile?.pro ? (
        <PremiumButton
          label={t('profile.upgrade')}
          variant="ai"
          leftAdornment={<Ionicons name="sparkles" size={16} color="#fff" />}
          style={{ marginTop: spacing.lg }}
        />
      ) : null}

      <PremiumButton
        label={t('settings.signOut')}
        variant="secondary"
        style={{ marginTop: spacing.md }}
        onPress={() => authService.signOut()}
      />
    </Screen>
  );
}

function Row({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable onPress={onPress}>
      <GlassCard radius="md" padding={spacing.md} elevated style={styles.row}>
        <View style={[styles.rowIcon, { backgroundColor: colors.surfaceMuted }]}>
          <Ionicons name={icon} size={18} color={colors.text} />
        </View>
        <Text variant="bodyStrong" style={styles.rowLabel}>{label}</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
      </GlassCard>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idText: { flex: 1, marginHorizontal: spacing.md },
  plan: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  menu: { marginTop: spacing.lg, gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: radii.sm,
    alignItems: 'center', justifyContent: 'center',
    marginRight: spacing.md,
  },
  rowLabel: { flex: 1 },
});
