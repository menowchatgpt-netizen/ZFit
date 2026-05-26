# ZFit — AI Fitness App

A premium, production-grade React Native app: a personal AI fitness coach grounded against the ExerciseDB catalog, with onboarding, secure auth, theming, and full localization (EN / RU).

> Stack: **Expo (SDK 51) · React Native 0.74 · TypeScript · Supabase · Gemini · ExerciseDB · Reanimated 3 · Zustand · TanStack Query · FlashList**

---

## 1. Quick start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env       # fill in the keys (see §3)

# 3. Run
npm start                  # then press `i` (iOS) / `a` (Android) / `w` (web)
```

You need:

* **Node 20+**
* **Expo CLI** (the project uses `npx expo`, no global install required)
* An **iOS simulator** (Xcode) or **Android emulator** (Android Studio), or the **Expo Go** app on a real device

---

## 2. Architecture

```
src/
├── api/                     # raw network clients
│   ├── supabase.ts          #   Supabase client w/ SecureStore-backed sessions
│   ├── gemini.ts            #   Gemini REST client
│   └── exerciseDb.ts        #   ExerciseDB client w/ 7-day two-layer cache
│
├── components/
│   ├── common/              # design system: Screen, GlassCard, PremiumButton, ...
│   ├── navigation/          #   PremiumTabBar (custom, glass, central AI button)
│   ├── chat/                #   ChatBubble, ChatComposer
│   └── onboarding/          #   OptionCard, NumberStepper, TagsInput
│
├── constants/
│   └── config.ts            # ENV reader (process.env + expoConfig.extra)
│
├── hooks/                   # useAuth, useProfile, useCoachContext
│
├── i18n/                    # typed dictionaries (en, ru) + I18nProvider + useT
│
├── navigation/              # RootNavigator (Auth | Onboarding | Main),
│                            # AuthNavigator, OnboardingNavigator, MainTabs, AuthGate
│
├── screens/
│   ├── auth/                #   Welcome, Login, SignUp
│   ├── onboarding/          #   OnboardingFlow + declarative steps
│   ├── home/                #   HomeScreen
│   ├── workouts/            #   WorkoutsScreen
│   ├── chat/                #   AIChatScreen
│   ├── progress/            #   ProgressScreen
│   ├── profile/             #   ProfileScreen + nested SettingsScreen
│   └── settings/            #   SettingsScreen
│
├── services/
│   ├── ai/                  #   prompts, exerciseRetrieval, coachService
│   ├── auth/                #   authService
│   ├── profiles/            #   profileService
│   └── workouts/            #   workoutService
│
├── stores/                  # Zustand stores (auth, theme, locale, onboarding)
│                            # all persisted via AsyncStorage (kv abstraction)
│
├── theme/                   # design tokens, dark + light palettes, ThemeProvider
│
└── types/                   # database, exercise, onboarding type contracts

supabase/
└── schema.sql               # idempotent schema with RLS, indexes, triggers
```

### Provider stack (App.tsx)

```
GestureHandlerRootView
  └─ SafeAreaProvider
     └─ QueryClientProvider           (TanStack Query)
        └─ I18nProvider               (locale + t())
           └─ ThemeProvider           (dark | light, system-aware)
              └─ AuthGate             (hydrate stores, restore session)
                 └─ RootNavigator     (Auth | Onboarding | Main)
```

### How the AI is grounded (prevents hallucinated exercises)

1. The user types a question.
2. `AIChatScreen` runs cheap keyword detection (`chest`, `legs`, `arms`, ...) to figure out which body parts are relevant.
3. `services/ai/exerciseRetrieval.retrieveExercises(...)` calls the cached `ExerciseDB` API and applies **hard filters** for injuries and equipment, then ranks by goal bias and round-robins by body part for variety.
4. The retrieved catalog is injected into the system prompt as a fixed set of `id | name | bodyPart | target | equipment` lines.
5. The prompt instructs Gemini: **"never recommend an exercise that is NOT in the catalog"**.
6. For workout generation, the same retrieval runs, then the model is asked to return **strict JSON** matching the `WorkoutPayload` shape — directly persistable to the `workouts` table.

---

## 3. Required services

### 3a. Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) — it's idempotent.
3. **Auth → URL Configuration** → add:
   ```
   zfit://auth/callback
   ```
   (and your Expo dev URL while developing).
4. **Auth → Providers → Google** → enable, paste your Google OAuth credentials.
5. Copy `Project URL` and `anon public` key into `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   ```

The schema sets up:
* `profiles` (1:1 with `auth.users`, auto-created via trigger)
* `onboarding_answers`, `user_goals`
* `workouts`, `workout_history`, `completed_workouts` view
* `exercise_favorites`
* `ai_chat_history`
* `body_progress`, `recovery_tracking`
* `subscriptions`, `notifications`, `settings`
* RLS on every user-owned table (`auth.uid() = user_id`)

### 3b. Gemini (free tier)

1. Get a key from https://aistudio.google.com/app/apikey.
2. Set:
   ```
   EXPO_PUBLIC_GEMINI_API_KEY=...
   ```
3. Default model: `gemini-1.5-flash-latest` (configurable in `src/constants/config.ts`).

### 3c. ExerciseDB

1. Subscribe (free tier) at https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb/.
2. Set:
   ```
   EXPO_PUBLIC_EXERCISEDB_API_KEY=...
   ```
3. Responses are cached for 7 days in memory + AsyncStorage to stay well under the rate limit.

### 3d. Google OAuth (optional)

If you want native-quality Google sign-in, create OAuth credentials (iOS / Android / Web) in Google Cloud and paste them into `.env`. Otherwise, Supabase's hosted Google flow (already wired up) works out of the box.

---

## 4. Theming & i18n

* Default theme: **dark**. Set via `useThemeStore.setPreference('system' | 'dark' | 'light')`.
* Theme tokens live in `src/theme/tokens.ts`. Tweak palette, gradients, shadows, motion.
* Languages: **EN** (source of truth) and **RU**. Both are fully typed — adding a key in `en.ts` propagates as a TypeScript error in `ru.ts` until translated.
* Locale is persisted; switching it from Settings is instant (no reload).

To add a third language (e.g. Spanish):

```ts
// src/i18n/es.ts
import type { Dictionary } from './en';
export const es: Dictionary = { /* ... */ };

// src/i18n/index.tsx
import { es } from './es';
export const dictionaries = { en, ru, es };
export const SUPPORTED_LOCALES: Locale[] = ['en', 'ru', 'es'];

// src/stores/localeStore.ts
export type Locale = 'en' | 'ru' | 'es';
```

---

## 5. Example AI prompts

The coach is grounded against the ExerciseDB catalog and the user's onboarding answers, so try real-world scenarios:

* "Plan a 4-day push/pull/legs split for next week."
* "I tweaked my lower back yesterday — replace today's deadlifts with something safe."
* "I only have dumbbells and a bench. Build a 30-minute upper body session."
* "Why am I stalling on bench press?"
* "Explain proper hip-hinge form for a Romanian deadlift."
* "I hate burpees and box jumps — never program them."  *(also added permanently in onboarding)*
* "How should I structure deload weeks?"
* "I slept 4 hours last night. What should I do today?"

In Russian:

* "Составь план тренировок на неделю на массу, у меня дома только гантели."
* "У меня травма колена, замени приседания."
* "Объясни технику становой тяги."

---

## 6. Production deployment

### Mobile builds (EAS)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios       # or android, or all
eas submit --platform ios      # to App Store
```

Add your secrets as **EAS secrets** so they're injected at build time:
```bash
eas secret:create --name EXPO_PUBLIC_SUPABASE_URL --value https://...
eas secret:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value eyJ...
eas secret:create --name EXPO_PUBLIC_GEMINI_API_KEY --value ...
eas secret:create --name EXPO_PUBLIC_EXERCISEDB_API_KEY --value ...
```

### App configuration to update before submission

In `app.json`:
* `expo.ios.bundleIdentifier` → your bundle ID
* `expo.android.package` → your package
* `expo.scheme` → keep as `zfit` (must match Supabase redirect)
* Replace the placeholder splash / icon assets in `assets/`

### Hardening checklist

* [ ] Rotate Supabase / Gemini / RapidAPI keys
* [ ] Enable Captcha on Supabase Auth
* [ ] Tighten RLS policies on any custom tables you add
* [ ] Set up an EAS Update channel for OTA pushes
* [ ] Configure Sentry / PostHog
* [ ] Add a Privacy Policy and Terms URL referenced by `settings.privacy` & `settings.terms`

---

## 7. Performance notes

* **FlashList** is used for any potentially long list (workouts, history, exercises) — gives constant-time recycling.
* **Reanimated** drives every animation on the UI thread (tab bar pulse, press feedback, onboarding transitions, chat bubble entry).
* **Two-layer cache** for ExerciseDB (in-memory + AsyncStorage, 7-day TTL) avoids burning the rate limit and feels instant after first run.
* **TanStack Query** caches Supabase reads (`staleTime: 5min`) and disables `refetchOnWindowFocus`.
* **expo-blur** is iOS-only at full intensity; Android falls back to a tinted surface that visually matches.

---

## 8. License

MIT — do whatever you want, but consider giving credit if it helps you ship.
