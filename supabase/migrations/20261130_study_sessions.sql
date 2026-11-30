-- Dados de aprendizagem pertencem ao usuário autenticado (inclusive anônimo).
-- Execute no SQL Editor do Supabase ou com `supabase db push`.

create table if not exists public.study_lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  last_slide integer not null default 1 check (last_slide > 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

create table if not exists public.study_quiz_responses (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  question_id text not null,
  answer text not null check (char_length(answer) <= 10000),
  updated_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug, question_id)
);

create table if not exists public.study_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  answers jsonb not null default '{}'::jsonb,
  answered_count integer not null check (answered_count >= 0),
  correct_count integer not null check (correct_count >= 0),
  question_count integer not null check (question_count >= 0),
  score_percent integer not null check (score_percent between 0 and 100),
  submitted_at timestamptz not null default now()
);

alter table public.study_lesson_progress enable row level security;
alter table public.study_quiz_responses enable row level security;
alter table public.study_quiz_attempts enable row level security;

create policy "Users manage their own lesson progress" on public.study_lesson_progress
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own quiz responses" on public.study_quiz_responses
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users read and create their own quiz attempts" on public.study_quiz_attempts
  for select using ((select auth.uid()) = user_id);
create policy "Users create their own quiz attempts" on public.study_quiz_attempts
  for insert with check ((select auth.uid()) = user_id);

create index if not exists study_quiz_attempts_user_lesson_submitted_idx
  on public.study_quiz_attempts (user_id, course_slug, lesson_slug, submitted_at desc);
