import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import {
  Screen,
  Text,
  GlassCard,
  SectionHeader,
  AnimatedPressable,
  PremiumButton,
} from '@/components/common';
import { useTheme } from '@/theme/ThemeProvider';
import { useI18n, useT } from '@/i18n';
import { useThemeStore, type ThemePreference } from '@/stores/themeStore';
import { useLocaleStore, type Locale } from '@/stores/localeStore';
import { authService } from '@/services/auth/authService';
import { spacing, radii } from '@/theme/tokens';

export function SettingsScreen() {
  const t = useT();
  const { colors } = useTheme();
  const navigation = useNavigation<any>();

  const themePref = useThemeStore((s) => s.preference);
  const setThemePref = useThemeStore((s) => s.setPreference);

  const { locale, setLocale } = useI18n();

  const [pushReminders, setPushReminders] = React.useState(true);
  const [pushAi, setPushAi] = React.useState(true);

  return (
    <Screen scroll>
      <View style={styles.head}>
        <Ionicons
          name="chevron-back"
          size={26}
          color={colors.text}
          onPress={() => navigation.goBack()}
        />
        <Text variant="h1" style={styles.title}>{t('settings.title')}</Text>
      </View>

      {/* --- Appearance --- */}
      <SectionHeader title={t('settings.appearance')} />
      <GlassCard radius="lg" padding={spacing.md} elevated>
        <Text variant="caption" color="textMuted" style={styles.fieldLabel}>
          {t('settings.theme')}
        </Text>
        <Segmented
          options={[
            { value: 'system' as ThemePreference, label: t('settings.themeSystem') },
            { value: 'dark' as ThemePreference, label: t('settings.themeDark') },
            { value: 'light' as ThemePreference, label: t('settings.themeLight') },
          ]}
          value={themePref}
          onChange={setThemePref}
        />
      </GlassCard>

      <View style={styles.gap} />

      <GlassCard radius="lg" padding={spacing.md} elevated>
        <Text variant="caption" color="textMuted" style={styles.fieldLabel}>
          {t('settings.language')}
        </Text>
        <Segmented
          options={[
            { value: 'en' as Locale, label: 'English' },
            { value: 'ru' as Locale, label: 'Русский' },
          ]}
          value={locale}
          onChange={setLocale}
        />
      </GlassCard>

      {/* --- Notifications --- */}
      <SectionHeader title={t('settings.notifications')} />
      <GlassCard radius="lg" padding={0} elevated>
        <Toggle
          label={t('settings.pushReminders')}
          value={pushReminders}
          onChange={setPushReminders}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Toggle label={t('settings.pushAi')} value={pushAi} onChange={setPushAi} />
      </GlassCard>

      {/* --- Account --- */}
      <SectionHeader title={t('settings.account')} />
      <GlassCard radius="lg" padding={0} elevated>
        <RowLink icon="person-outline" label={t('settings.editProfile')} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <RowLink icon="shield-checkmark-outline" label={t('settings.privacy')} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <RowLink icon="document-text-outline" label={t('settings.terms')} />
      </GlassCard>

      {/* --- Danger zone --- */}
      <SectionHeader title={t('settings.dangerZone')} />
      <PremiumButton
        label={t('settings.signOut')}
        variant="secondary"
        onPress={() => authService.signOut()}
      />
      <View style={styles.gap} />
      <PremiumButton
        label={t('settings.deleteAccount')}
        variant="ghost"
        style={{ /* destructive */ }}
      />

      <Text variant="caption" color="textDim" align="center" style={styles.version}>
        {t('settings.version')} 1.0.0
      </Text>
    </Screen>
  );
}

interface SegmentedProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}
function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <View style={[styles.segWrap, { backgroundColor: colors.surfaceMuted }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <AnimatedPressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[
              styles.segItem,
              active && { backgroundColor: colors.surfaceElevated, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth },
            ]}
          >
            <Text variant="bodyStrong" tint={active ? colors.text : colors.textMuted}>
              {o.label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.toggleRow}>
      <Text variant="body">{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.surfaceMuted, true: colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );
}

function RowLink({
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
    <AnimatedPressable onPress={onPress} style={styles.linkRow} pressOpacity={0.7}>
      <Ionicons name={icon} size={18} color={colors.text} style={{ marginRight: spacing.md }} />
      <Text variant="body" style={{ flex: 1 }}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.sm },
  title: { marginLeft: spacing.xs },
  gap: { height: spacing.sm },

  fieldLabel: { marginBottom: spacing.sm, letterSpacing: 1 },
  segWrap: {
    flexDirection: 'row',
    borderRadius: radii.md,
    padding: 4,
    gap: 4,
  },
  segItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: radii.sm,
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: spacing.md },

  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },

  version: { marginTop: spacing.xl, marginBottom: spacing.md },
});
