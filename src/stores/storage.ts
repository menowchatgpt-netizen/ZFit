import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Thin async key/value layer used by all stores. Centralized so we can swap
 * the implementation (e.g. MMKV) without touching call sites.
 */
export const kv = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* swallow — non-fatal */
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      /* noop */
    }
  },
};

export const STORAGE_KEYS = {
  theme: 'zfit:theme',
  locale: 'zfit:locale',
  onboarding: 'zfit:onboarding',
  authSession: 'zfit:authSession',
} as const;
