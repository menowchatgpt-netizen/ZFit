import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '@/api/supabase';
import { ENV } from '@/constants/config';

WebBrowser.maybeCompleteAuthSession();

/**
 * Builds the deep-link Supabase redirects to after Google OAuth completes.
 * In dev (Expo Go) this is the proxy URL; in builds it's `zfit://auth/callback`.
 * Both URIs must be added to Supabase → Auth → URL Configuration.
 */
function buildRedirectUri(): string {
  return AuthSession.makeRedirectUri({
    scheme: ENV.AUTH_REDIRECT_SCHEME,
    path: 'auth/callback',
  });
}

/** Parses the access/refresh tokens out of the OAuth callback URL hash. */
function extractTokens(url: string): { access_token?: string; refresh_token?: string } {
  // Supabase appends tokens to the URL fragment: #access_token=...&refresh_token=...
  const fragment = url.split('#')[1] ?? url.split('?')[1] ?? '';
  const params = new URLSearchParams(fragment);
  return {
    access_token: params.get('access_token') ?? undefined,
    refresh_token: params.get('refresh_token') ?? undefined,
  };
}

export const authService = {
  async signInWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signUpWithEmail(email: string, password: string, fullName?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: fullName ? { full_name: fullName } : undefined },
    });
    if (error) throw error;
    return data;
  },

  async sendPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: buildRedirectUri(),
    });
    if (error) throw error;
  },

  /**
   * Google OAuth via Supabase. We use Supabase's hosted OAuth flow for
   * simplicity — it works in Expo Go and standalone builds with no
   * native module changes.
   */
  async signInWithGoogle(): Promise<void> {
    const redirectTo = buildRedirectUri();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: true, // we'll open the URL ourselves via WebBrowser
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) throw error;
    if (!data?.url) throw new Error('Could not start Google sign-in');

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo, {
      showInRecents: false,
    });

    if (result.type !== 'success' || !result.url) {
      throw new Error('Google sign-in cancelled');
    }

    const { access_token, refresh_token } = extractTokens(result.url);
    if (!access_token || !refresh_token) {
      throw new Error('Missing tokens from Google callback');
    }
    const { error: setErr } = await supabase.auth.setSession({ access_token, refresh_token });
    if (setErr) throw setErr;
  },

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  },
};
