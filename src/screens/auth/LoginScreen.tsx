import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen, Text, PremiumButton, Input } from '@/components/common';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { authService } from '@/services/auth/authService';
import { spacing } from '@/theme/tokens';
import type { AuthStackParamList } from '@/navigation/AuthNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const t = useT();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onEmail = async () => {
    setErr(null);
    setLoading(true);
    try {
      await authService.signInWithEmail(email.trim(), password);
    } catch {
      setErr(t('auth.invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setErr(null);
    setGoogleLoading(true);
    try {
      await authService.signInWithGoogle();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <Screen padded scroll underTabBar={false}>
      <View style={styles.head}>
        <Text variant="h1">{t('auth.signIn')}</Text>
        <Text variant="body" color="textMuted" style={styles.headSub}>
          {t('common.appTagline')}
        </Text>
      </View>

      <Input
        label={t('auth.email')}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textMuted} />}
      />
      <Input
        label={t('auth.password')}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />}
        error={err ?? undefined}
      />

      <PremiumButton
        label={t('auth.continueWithEmail')}
        variant="primary"
        loading={loading}
        onPress={onEmail}
      />

      <Divider label={t('auth.or')} />

      <PremiumButton
        label={t('auth.continueWithGoogle')}
        variant="secondary"
        loading={googleLoading}
        onPress={onGoogle}
        leftAdornment={<Ionicons name="logo-google" size={18} color={colors.text} />}
      />

      <View style={styles.footer}>
        <Text variant="body" color="textMuted">
          {t('auth.noAccount')}{' '}
        </Text>
        <Text
          variant="bodyStrong"
          color="primary"
          onPress={() => navigation.navigate('SignUp')}
        >
          {t('auth.signUp')}
        </Text>
      </View>
    </Screen>
  );
}

function Divider({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.divider}>
      <View style={[styles.line, { backgroundColor: colors.border }]} />
      <Text variant="caption" color="textDim" style={styles.dividerLabel}>
        {label}
      </Text>
      <View style={[styles.line, { backgroundColor: colors.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { marginTop: spacing.xl, marginBottom: spacing.xl },
  headSub: { marginTop: spacing.xs },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.lg },
  line: { flex: 1, height: 1 },
  dividerLabel: { marginHorizontal: spacing.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
});
