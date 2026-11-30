-- Execute esta migração depois de 20261130_study_sessions.sql.
-- O e-mail identifica a entrega sem substituir a sessão anônima do aluno.

alter table public.study_quiz_attempts
  add column if not exists email text check (char_length(email) <= 320);

create table if not exists public.study_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null check (char_length(email) between 3 and 320),
  updated_at timestamptz not null default now()
);

alter table public.study_profiles enable row level security;

drop policy if exists "Users manage their own study profile" on public.study_profiles;
create policy "Users manage their own study profile" on public.study_profiles
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
