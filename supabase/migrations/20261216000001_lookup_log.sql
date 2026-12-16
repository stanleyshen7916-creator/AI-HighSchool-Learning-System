-- 2026-12-16（PO 要求：查過的英文單字與段落要記錄下來、列為練習內容）
-- AHS.LookupRuntime。每位學生、每個查過的單字或段落一列。

create table if not exists public.lookup_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  student_profile_id uuid not null references public.student_profiles (id) on delete cascade,
  item_key text not null,
  item_type text not null,
  english text not null,
  chinese text not null,
  material_key text not null default '',
  times integer not null default 1,
  known boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lookup_log_item_key unique (student_profile_id, item_key)
);

comment on table public.lookup_log is
  '2026-12-16: AHS.LookupRuntime — English words and paragraphs a student looked up in 測驗中心, per student.';

create trigger set_updated_at
  before update on public.lookup_log
  for each row execute function public.set_updated_at();

alter table public.lookup_log enable row level security;

create policy "lookup_log_owner_all"
  on public.lookup_log for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.lookup_log to authenticated;
