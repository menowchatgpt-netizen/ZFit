import { create } from 'zustand';

import { kv, STORAGE_KEYS } from './storage';

export type ThemePreference = 'system' | 'dark' | 'light';

interface ThemeState {
  preference: ThemePreference;
  hydrated: boolean;
  setPreference: (next: ThemePreference) => void;
  hydrate: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'dark', // dark by default per product spec
  hydrated: false,

  setPreference: (next) => {
    set({ preference: next });
    void kv.set(STORAGE_KEYS.theme, next);
  },

  hydrate: async () => {
    const stored = await kv.get<ThemePreference>(STORAGE_KEYS.theme);
    set({ preference: stored ?? 'dark', hydrated: true });
  },
}));
