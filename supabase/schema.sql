-- Boost: konta z Supabase Auth, profil i egzaminy. Skrypt można uruchomić wielokrotnie.

-- Profil: imię, plan nauki i dni (posiłki, woda, suplementy, sesje)
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 500000),
  updated_at timestamptz not null default now()
);

-- Egzaminy
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  user_email text,
  name text not null check (char_length(name) between 1 and 40),
  date date not null,
  created_at timestamptz not null default now()
);
alter table public.exams alter column user_email drop not null;
alter table public.exams add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete cascade;
create index if not exists exams_user_id_idx on public.exams (user_id);

alter table public.profiles enable row level security;
alter table public.exams enable row level security;

-- Koniec dostępu bez logowania (wersja sprzed Supabase Auth)
drop policy if exists "exams_select" on public.exams;
drop policy if exists "exams_insert" on public.exams;
drop policy if exists "exams_delete" on public.exams;
revoke all on public.exams, public.profiles from anon;

-- Każdy widzi i zmienia tylko swoje dane
drop policy if exists "exams_own" on public.exams;
create policy "exams_own" on public.exams for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, delete on public.exams to authenticated;
grant select, insert, update on public.profiles to authenticated;

-- Usuwanie własnego konta; profil i egzaminy znikają razem z nim (on delete cascade)
create or replace function public.delete_account() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = (select auth.uid()); $$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
