import Constants from 'expo-constants';

/**
 * Centralized env reader. We read from BOTH process.env (for `EXPO_PUBLIC_*`
 * inlined at build time) and `expo-constants.expoConfig.extra` (for values
 * declared in app.json). This dual-source pattern keeps local dev (.env)
 * and CI/CD (eas.json secrets) interchangeable.
 */
function read(key: string): string {
  const fromEnv = (process.env as Record<string, string | undefined>)[key];
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;
  return extra[key] ?? '';
}

export const ENV = {
  SUPABASE_URL: read('EXPO_PUBLIC_SUPABASE_URL'),
  SUPABASE_ANON_KEY: read('EXPO_PUBLIC_SUPABASE_ANON_KEY'),

  GEMINI_API_KEY: read('EXPO_PUBLIC_GEMINI_API_KEY'),
  GEMINI_MODEL: 'gemini-1.5-flash-latest',

  EXERCISEDB_HOST: 'exercisedb.p.rapidapi.com',
  EXERCISEDB_API_KEY: read('EXPO_PUBLIC_EXERCISEDB_API_KEY'),

  GOOGLE_CLIENT_ID_IOS: read('EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS'),
  GOOGLE_CLIENT_ID_ANDROID: read('EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID'),
  GOOGLE_CLIENT_ID_WEB: read('EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB'),

  AUTH_REDIRECT_SCHEME: 'zfit',
} as const;

/** Whether all critical secrets are present. Useful for showing a setup screen in dev. */
export const ENV_READY =
  ENV.SUPABASE_URL.length > 0 && ENV.SUPABASE_ANON_KEY.length > 0;
