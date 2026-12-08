-- Fly Fishing Quest: Supabase setup
-- 1. Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- 2. Turn off email confirmation: Authentication > Sign In / Providers > Email >
--    switch off "Confirm email" > Save. (This can't be set from SQL.)

-- Already ran an older version of this file? Run just these two lines to allow the
-- Columbia and Snake rivers on the existing posts table:
--   alter table public.posts drop constraint if exists posts_river_check;
--   alter table public.posts add constraint posts_river_check check (river in ('solduc','puget','yakima','spokane','granderonde','columbia','snake'));

-- Each player's XP, badges and explored rivers (one row per account)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  progress    jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Players read their own progress" on public.profiles;
create policy "Players read their own progress" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "Players create their own progress" on public.profiles;
create policy "Players create their own progress" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "Players update their own progress" on public.profiles;
create policy "Players update their own progress" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert, update on public.profiles to authenticated;

-- Every saved catch. Your history is your own rows; river feeds read everyone's.
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at  bigint not null,
  river       text not null check (river in ('solduc','puget','yakima','spokane','granderonde','columbia','snake')),
  species     text not null check (species in ('steelhead','coho','chinook','cutthroat','rainbow','brown','brook')),
  length      int  not null check (length between 1 and 60),
  sun         int  check (sun between 0 and 100),
  weather     int  check (weather between 0 and 4),
  temp        int  check (temp between 0 and 120),
  fly         text check (char_length(fly) <= 40),
  photo       text check (char_length(photo) <= 250000),
  angler      text not null check (char_length(angler) between 1 and 24),
  xp          int
);

alter table public.posts drop constraint if exists posts_river_check;
alter table public.posts add constraint posts_river_check
  check (river in ('solduc','puget','yakima','spokane','granderonde','columbia','snake'));

create index if not exists posts_river_time on public.posts (river, created_at desc);
create index if not exists posts_user_time  on public.posts (user_id, created_at desc);

alter table public.posts enable row level security;

drop policy if exists "Signed-in players read catches" on public.posts;
create policy "Signed-in players read catches" on public.posts
  for select to authenticated using (true);

drop policy if exists "Players save their own catches" on public.posts;
create policy "Players save their own catches" on public.posts
  for insert to authenticated with check (user_id = (select auth.uid()));

grant select, insert on public.posts to authenticated;
