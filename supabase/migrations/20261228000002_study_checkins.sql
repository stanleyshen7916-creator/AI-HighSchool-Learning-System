-- 2026-12-28（PO 要求：依課表記錄本日學習完成進度）
-- AHS.StudyCheckinRuntime。一位學生一天一列；subjects 只有科目代碼、是否完成與時間。

create table if not exists public.study_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  student_profile_id uuid not null references public.student_profiles (id) on delete cascade,
  day date not null,
  subjects jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_checkins_student_day_key unique (student_profile_id, day)
);

comment on table public.study_checkins is
  '2026-12-28: AHS.StudyCheckinRuntime — daily timetable review check-ins, one row per student per day.';

create trigger set_updated_at
  before update on public.study_checkins
  for each row execute function public.set_updated_at();

alter table public.study_checkins enable row level security;

create policy "study_checkins_owner_all"
  on public.study_checkins for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.study_checkins to authenticated;
