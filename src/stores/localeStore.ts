import { create } from 'zustand';

import { kv, STORAGE_KEYS } from './storage';

export type Locale = 'en' | 'ru';

interface LocaleState {
  locale: Locale;
  hydrated: boolean;
  setLocale: (next: Locale) => void;
  /** Returns true if a stored value existed (so the I18n provider can fall back to device locale otherwise). */
  hydrate: () => Promise<boolean>;
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: 'en',
  hydrated: false,

  setLocale: (next) => {
    set({ locale: next });
    void kv.set(STORAGE_KEYS.locale, next);
  },

  hydrate: async () => {
    const stored = await kv.get<Locale>(STORAGE_KEYS.locale);
    set({ locale: stored ?? 'en', hydrated: true });
    return stored != null;
  },
}));
