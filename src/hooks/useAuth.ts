import { useAuthStore } from '@/stores/authStore';

/** Convenience selector — returns just the most-needed auth fields. */
export function useAuth() {
  return useAuthStore((s) => ({
    status: s.status,
    user: s.user,
    session: s.session,
    onboarded: s.onboarded,
  }));
}

export function useUserId(): string | null {
  return useAuthStore((s) => s.user?.id ?? null);
}
