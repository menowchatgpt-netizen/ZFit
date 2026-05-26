import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { palettes, ThemeColors, ThemeMode, radii, spacing, typography, motion, shadows } from './tokens';
import { useThemeStore } from '@/stores/themeStore';

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  radii: typeof radii;
  spacing: typeof spacing;
  typography: typeof typography;
  motion: typeof motion;
  shadows: typeof shadows;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((s) => s.preference);
  const hydrate = useThemeStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const mode: ThemeMode = useMemo(() => {
    if (preference === 'system') return systemScheme === 'light' ? 'light' : 'dark';
    return preference;
  }, [preference, systemScheme]);

  const value = useMemo<Theme>(
    () => ({
      mode,
      colors: palettes[mode],
      radii,
      spacing,
      typography,
      motion,
      shadows,
    }),
    [mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

/**
 * Convenience hook to build memoized stylesheets that depend on the theme.
 * Usage: const styles = useThemedStyles((t) => StyleSheet.create({ ... }));
 */
export function useThemedStyles<S>(factory: (theme: Theme) => S): S {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}
