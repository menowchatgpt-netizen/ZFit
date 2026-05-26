import { useQuery } from '@tanstack/react-query';

import { profileService } from '@/services/profiles/profileService';
import { useUserId } from './useAuth';

export function useProfileQuery() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => (userId ? profileService.getProfile(userId) : Promise.resolve(null)),
    enabled: !!userId,
  });
}

export function useOnboardingQuery() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['onboarding', userId],
    queryFn: () => (userId ? profileService.getOnboarding(userId) : Promise.resolve(null)),
    enabled: !!userId,
  });
}
