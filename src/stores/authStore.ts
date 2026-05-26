import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';

export type AuthStatus = 'initializing' | 'unauthenticated' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  /** Whether the authenticated user has finished onboarding (computed from profile flag). */
  onboarded: boolean;

  setSession: (session: Session | null) => void;
  setOnboarded: (onboarded: boolean) => void;
  setStatus: (status: AuthStatus) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'initializing',
  session: null,
  user: null,
  onboarded: false,

  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
      status: session ? 'authenticated' : 'unauthenticated',
    }),

  setOnboarded: (onboarded) => set({ onboarded }),
  setStatus: (status) => set({ status }),

  reset: () =>
    set({ status: 'unauthenticated', session: null, user: null, onboarded: false }),
}));
