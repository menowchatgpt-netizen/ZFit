import { create } from 'zustand';

import { kv, STORAGE_KEYS } from './storage';
import type { OnboardingAnswers } from '@/types/onboarding';

interface OnboardingState {
  step: number;
  answers: Partial<OnboardingAnswers>;

  setStep: (step: number) => void;
  next: () => void;
  prev: () => void;
  setAnswer: <K extends keyof OnboardingAnswers>(key: K, value: OnboardingAnswers[K]) => void;
  reset: () => void;

  /** Persist a checkpoint of in-progress answers (so a partial flow survives a kill). */
  persist: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  step: 0,
  answers: {},

  setStep: (step) => set({ step }),
  next: () => set({ step: get().step + 1 }),
  prev: () => set({ step: Math.max(0, get().step - 1) }),

  setAnswer: (key, value) => {
    const next = { ...get().answers, [key]: value };
    set({ answers: next });
    void kv.set(STORAGE_KEYS.onboarding, { step: get().step, answers: next });
  },

  reset: () => {
    set({ step: 0, answers: {} });
    void kv.remove(STORAGE_KEYS.onboarding);
  },

  persist: async () => {
    await kv.set(STORAGE_KEYS.onboarding, { step: get().step, answers: get().answers });
  },

  hydrate: async () => {
    const stored = await kv.get<{ step: number; answers: Partial<OnboardingAnswers> }>(
      STORAGE_KEYS.onboarding,
    );
    if (stored) set({ step: stored.step, answers: stored.answers });
  },
}));
