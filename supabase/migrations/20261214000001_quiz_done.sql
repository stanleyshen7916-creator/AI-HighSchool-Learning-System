-- 2026-12-14（PO 要求：測驗中心做過的題跨天不重抽）
-- AHS.QuestionBankRuntime 的抽題紀錄原本只在瀏覽器 sessionStorage，關掉分頁就歸零。
-- 這張表記每位學生、每份教材「本輪已交卷作答過」的題號；整份做完一輪後 round 加 1、清空重來。
-- 只存題號，不含題目、作答或分數。

create table if not exists public.quiz_done (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  student_profile_id uuid not null references public.student_profiles (id) on delete cascade,
  material_key text not null,
  round integer not null default 0,
  question_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quiz_done_material_key unique (student_profile_id, material_key)
);

comment on table public.quiz_done is
  '2026-12-14: AHS.QuestionBankRuntime — question ids already answered in 測驗中心 during the current round, per student and material.';

create trigger set_updated_at
  before update on public.quiz_done
  for each row execute function public.set_updated_at();

alter table public.quiz_done enable row level security;

create policy "quiz_done_owner_all"
  on public.quiz_done for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.quiz_done to authenticated;
