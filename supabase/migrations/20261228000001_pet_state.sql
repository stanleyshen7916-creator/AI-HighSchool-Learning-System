-- 2026-12-28（PO 要求：首頁寵物改成真正可以養的電子恐龍）
-- AHS.PetRuntime 的狀態原本只在瀏覽器 sessionStorage，關掉分頁就歸零。
-- 一位學生一列；state 只有恐龍的狀態數值（飽食、心情、清潔、體力、飼料、成長值、時間），沒有作答內容。

create table if not exists public.pet_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  student_profile_id uuid not null references public.student_profiles (id) on delete cascade,
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pet_state_student_key unique (student_profile_id)
);

comment on table public.pet_state is
  '2026-12-28: AHS.PetRuntime — the home-page dinosaur, one row per student.';

create trigger set_updated_at
  before update on public.pet_state
  for each row execute function public.set_updated_at();

alter table public.pet_state enable row level security;

create policy "pet_state_owner_all"
  on public.pet_state for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.pet_state to authenticated;
