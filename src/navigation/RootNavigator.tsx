import React, { useMemo } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { AuthNavigator } from './AuthNavigator';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainTabs } from './MainTabs';

export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Top-level navigator. Picks a stack based on auth + onboarding state:
 *
 *   unauthenticated         → AuthNavigator
 *   authenticated, !onboarded → OnboardingNavigator
 *   authenticated, onboarded  → MainTabs
 *
 * State changes trigger React Navigation's animated cross-fade between
 * stacks because the rendered component identity actually changes.
 */
export function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const onboarded = useAuthStore((s) => s.onboarded);
  const { mode, colors } = useTheme();

  const navTheme = useMemo(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        primary: colors.primary,
        border: colors.border,
        notification: colors.ai,
      },
    };
  }, [mode, colors]);

  const initialRoute: keyof RootStackParamList =
    status !== 'authenticated' ? 'Auth' : onboarded ? 'Main' : 'Onboarding';

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: 'fade' }}
        initialRouteName={initialRoute}
      >
        {status !== 'authenticated' ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : !onboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
