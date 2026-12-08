-- Per-user JSON preferences (dashboard layout, UI prefs, …).

alter table public.user_profiles
  add column if not exists preferences jsonb not null default '{}'::jsonb;

comment on column public.user_profiles.preferences is
  'User preferences JSON; dashboard_layout is the admin home board config.';
