import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { supabase } from '@/api/supabase';
import { profileService } from '@/services/profiles/profileService';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useLocaleStore } from '@/stores/localeStore';
import { useOnboardingStore } from '@/stores/onboardingStore';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * The single source of truth for "is the user signed in and onboarded?".
 *
 * Responsibilities:
 *   - Hydrates persisted stores (theme/locale/onboarding) on mount.
 *   - Asks Supabase for the current session.
 *   - Subscribes to auth state changes (sign-in / sign-out / token refresh).
 *   - Loads the user's profile to determine the `onboarded` flag.
 *
 * The actual gating (which navigator to render) lives in RootNavigator —
 * AuthGate keeps the store updated; RootNavigator reacts.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const setSession = useAuthStore((s) => s.setSession);
  const setOnboarded = useAuthStore((s) => s.setOnboarded);
  const setStatus = useAuthStore((s) => s.setStatus);
  const status = useAuthStore((s) => s.status);

  const themeHydrate = useThemeStore((s) => s.hydrate);
  const localeHydrate = useLocaleStore((s) => s.hydrate);
  const onboardingHydrate = useOnboardingStore((s) => s.hydrate);

  const profileLoaded = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      // 1) hydrate non-auth stores in parallel
      await Promise.all([themeHydrate(), localeHydrate(), onboardingHydrate()]);

      // 2) restore session
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      setSession(data.session);
      if (!data.session) setStatus('unauthenticated');
    })();

    // 3) subscribe to auth changes
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [setSession, setStatus, themeHydrate, localeHydrate, onboardingHydrate]);

  // Whenever the user changes, fetch the profile to learn the `onboarded` flag.
  useEffect(() => {
    const userId = useAuthStore.getState().user?.id;
    if (!userId || profileLoaded.current === userId) return;
    profileLoaded.current = userId;

    (async () => {
      try {
        const p = await profileService.getProfile(userId);
        setOnboarded(Boolean(p?.onboarded));
      } catch {
        setOnboarded(false);
      }
    })();
  }, [status, setOnboarded]);

  if (status === 'initializing') return <Splash />;

  return <>{children}</>;
}

function Splash() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
