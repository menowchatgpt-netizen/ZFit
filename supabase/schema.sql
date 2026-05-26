-- =====================================================================
-- ZFit — Supabase schema
-- =====================================================================
-- This file is idempotent: safe to run multiple times via Supabase SQL
-- Editor or via the Supabase CLI. It creates every table the app uses,
-- defines indexes for the read paths the client actually uses, and
-- enables Row Level Security (RLS) with policies that scope every row
-- to its owner.
--
-- Run order:
--   1) Run this file as-is.
--   2) Configure Auth providers (Email + Google) in the Supabase dashboard.
--   3) Set the redirect URL to:  zfit://auth/callback
--
-- Naming: all user-owned tables have a `user_id uuid` column referencing
-- auth.users(id) with ON DELETE CASCADE so account deletion is clean.
-- =====================================================================

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Reusable updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles  (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  full_name     text,
  avatar_url    text,
  locale        text default 'en' check (locale in ('en','ru')),
  theme_pref    text default 'dark' check (theme_pref in ('system','dark','light')),
  ai_tone       text default 'friendly' check (ai_tone in ('friendly','strict','scientific')),
  onboarded     boolean default false,
  pro           boolean default false,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-insert profile row whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- onboarding_answers
-- ---------------------------------------------------------------------
create table if not exists public.onboarding_answers (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  gender             text,
  age                int,
  height_cm          numeric,
  weight_kg          numeric,
  goal               text,
  experience         text,
  injuries           text[]  default '{}',
  equipment          text[]  default '{}',
  location           text,
  days_per_week      int     check (days_per_week between 1 and 7),
  style              text,
  disliked_exercises text[]  default '{}',
  diet               text,
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

drop trigger if exists trg_onboarding_updated_at on public.onboarding_answers;
create trigger trg_onboarding_updated_at
  before update on public.onboarding_answers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- user_goals  (allows multiple goals over time, with active flag)
-- ---------------------------------------------------------------------
create table if not exists public.user_goals (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  goal        text not null,
  target      jsonb,
  active      boolean default true,
  created_at  timestamptz default now()
);

create index if not exists idx_user_goals_user on public.user_goals(user_id, active);

-- ---------------------------------------------------------------------
-- workouts (saved + AI-generated programs)
-- ---------------------------------------------------------------------
create table if not exists public.workouts (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  title        text not null,
  description  text,
  source       text default 'ai'  check (source in ('ai','manual','template')),
  difficulty   text             check (difficulty in ('beginner','intermediate','advanced')),
  estimated_minutes int,
  target_muscles text[] default '{}',
  -- Full structured payload: warmup/blocks/exercises/sets/rest/etc.
  data         jsonb not null,
  favorite     boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

drop trigger if exists trg_workouts_updated_at on public.workouts;
create trigger trg_workouts_updated_at
  before update on public.workouts
  for each row execute function public.set_updated_at();

create index if not exists idx_workouts_user_created on public.workouts(user_id, created_at desc);
create index if not exists idx_workouts_favorite     on public.workouts(user_id) where favorite;

-- ---------------------------------------------------------------------
-- workout_history  (every started session — finished or not)
-- completed_workouts is a view over the rows that were finished.
-- ---------------------------------------------------------------------
create table if not exists public.workout_history (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  workout_id    uuid references public.workouts(id) on delete set null,
  started_at    timestamptz default now(),
  completed_at  timestamptz,
  duration_seconds int,
  total_volume_kg  numeric,
  calories_estimated int,
  notes         text,
  -- per-set log: [{ exerciseId, sets:[{ reps, kg, rpe }] }]
  sets_log      jsonb default '[]'::jsonb
);

create index if not exists idx_workout_history_user on public.workout_history(user_id, started_at desc);
create index if not exists idx_workout_history_done on public.workout_history(user_id, completed_at desc) where completed_at is not null;

create or replace view public.completed_workouts as
  select * from public.workout_history where completed_at is not null;

-- ---------------------------------------------------------------------
-- exercise_favorites (saved exercises)
-- ---------------------------------------------------------------------
create table if not exists public.exercise_favorites (
  user_id      uuid not null references auth.users(id) on delete cascade,
  exercise_id  text not null,            -- ExerciseDB id (string)
  cached       jsonb,                    -- snapshot for offline use
  created_at   timestamptz default now(),
  primary key (user_id, exercise_id)
);

-- ---------------------------------------------------------------------
-- ai_chat_history
-- ---------------------------------------------------------------------
create table if not exists public.ai_chat_history (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  thread_id   uuid,
  role        text not null check (role in ('user','assistant','system')),
  content     text not null,
  -- token / latency / model metadata for analytics
  meta        jsonb,
  created_at  timestamptz default now()
);

create index if not exists idx_ai_chat_user_created on public.ai_chat_history(user_id, created_at desc);
create index if not exists idx_ai_chat_thread       on public.ai_chat_history(thread_id, created_at);

-- ---------------------------------------------------------------------
-- body_progress
-- ---------------------------------------------------------------------
create table if not exists public.body_progress (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  recorded_at  date default current_date,
  weight_kg    numeric,
  body_fat_pct numeric,
  chest_cm     numeric,
  waist_cm     numeric,
  hips_cm      numeric,
  arms_cm      numeric,
  thighs_cm    numeric,
  notes        text,
  created_at   timestamptz default now()
);

create index if not exists idx_body_progress_user on public.body_progress(user_id, recorded_at desc);

-- ---------------------------------------------------------------------
-- recovery_tracking  (daily readiness / soreness / sleep)
-- ---------------------------------------------------------------------
create table if not exists public.recovery_tracking (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  recorded_at   date default current_date,
  sleep_hours   numeric,
  soreness      jsonb,         -- { chest:0-10, back:..., legs:... }
  energy        int check (energy between 1 and 10),
  mood          int check (mood between 1 and 10),
  readiness     int check (readiness between 1 and 10),
  notes         text,
  created_at    timestamptz default now(),
  unique (user_id, recorded_at)
);

create index if not exists idx_recovery_user_date on public.recovery_tracking(user_id, recorded_at desc);

-- ---------------------------------------------------------------------
-- subscriptions
-- ---------------------------------------------------------------------
create table if not exists public.subscriptions (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  plan          text not null check (plan in ('free','pro','elite')),
  status        text not null check (status in ('active','trialing','canceled','past_due')),
  provider      text,         -- 'stripe' | 'apple' | 'google'
  external_id   text,
  current_period_end timestamptz,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

drop trigger if exists trg_subs_updated_at on public.subscriptions;
create trigger trg_subs_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

create index if not exists idx_subs_user on public.subscriptions(user_id, status);

-- ---------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------
create table if not exists public.notifications (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  type        text not null,    -- 'workout_reminder' | 'ai_tip' | 'streak' | ...
  title       text,
  body        text,
  payload     jsonb,
  read_at     timestamptz,
  created_at  timestamptz default now()
);

create index if not exists idx_notifications_user_unread
  on public.notifications(user_id, created_at desc) where read_at is null;

-- ---------------------------------------------------------------------
-- settings  (per-user feature flags / toggles not on profiles)
-- ---------------------------------------------------------------------
create table if not exists public.settings (
  user_id              uuid primary key references auth.users(id) on delete cascade,
  push_workout_reminders boolean default true,
  push_ai_tips           boolean default true,
  push_streak_alerts     boolean default true,
  units                  text default 'metric' check (units in ('metric','imperial')),
  data                   jsonb default '{}'::jsonb,
  updated_at             timestamptz default now()
);

drop trigger if exists trg_settings_updated_at on public.settings;
create trigger trg_settings_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security  (every user-owned table)
-- ---------------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.onboarding_answers  enable row level security;
alter table public.user_goals          enable row level security;
alter table public.workouts            enable row level security;
alter table public.workout_history     enable row level security;
alter table public.exercise_favorites  enable row level security;
alter table public.ai_chat_history     enable row level security;
alter table public.body_progress       enable row level security;
alter table public.recovery_tracking   enable row level security;
alter table public.subscriptions       enable row level security;
alter table public.notifications       enable row level security;
alter table public.settings            enable row level security;

-- Helper: quickly drop existing policies before re-creating (idempotent runs).
do $$
declare
  r record;
  owned_tables text[] := array[
    'profiles','onboarding_answers','user_goals','workouts','workout_history',
    'exercise_favorites','ai_chat_history','body_progress','recovery_tracking',
    'subscriptions','notifications','settings'
  ];
  tbl text;
begin
  foreach tbl in array owned_tables loop
    for r in
      select policyname from pg_policies
      where schemaname='public' and tablename=tbl
    loop
      execute format('drop policy if exists %I on public.%I', r.policyname, tbl);
    end loop;
  end loop;
end$$;

-- profiles: id IS the user id
create policy profiles_select on public.profiles
  for select using (auth.uid() = id);
create policy profiles_modify on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- All other user-owned tables key on user_id
create policy onboarding_owner on public.onboarding_answers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy user_goals_owner on public.user_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy workouts_owner on public.workouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy workout_history_owner on public.workout_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy exercise_favorites_owner on public.exercise_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy ai_chat_owner on public.ai_chat_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy body_progress_owner on public.body_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy recovery_owner on public.recovery_tracking
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy subscriptions_owner on public.subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy notifications_owner on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy settings_owner on public.settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
