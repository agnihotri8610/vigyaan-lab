-- VigyanLab Supabase Database Schema & Row Level Security (RLS)
-- Run this entire script once in your Supabase Dashboard -> SQL Editor.

-- 1. Profiles table (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null check (role in ('student', 'teacher')),
  school text default '',
  class_level text default '10',
  created_at timestamptz not null default now()
);

-- 2. Classes created by teachers
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  join_code text not null unique,
  created_at timestamptz not null default now()
);

-- 3. Student memberships in classes
create table if not exists public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

-- 4. Per-simulation progress for each student
create table if not exists public.sim_progress (
  student_id uuid not null references public.profiles(id) on delete cascade,
  sim_slug text not null,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  time_spent_sec integer not null default 0,
  hook_guess integer,
  hook_correct boolean,
  readings jsonb not null default '[]'::jsonb,
  best_score integer not null default 0,
  attempts_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (student_id, sim_slug)
);

-- 5. Individual quiz attempts for class weak-area analytics
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  sim_slug text not null,
  score integer not null,
  wrong_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 6. Teacher simulation assignments
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  sim_slug text not null,
  due_date date not null,
  created_at timestamptz not null default now()
);

-- 7. Issue / physics error reports
create table if not exists public.feedback_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  sim_slug text,
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.sim_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.assignments enable row level security;
alter table public.feedback_reports enable row level security;

-- Helper function: is current user the teacher of a given student?
create or replace function public.is_teacher_of(target_student_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.class_members cm
    join public.classes c on c.id = cm.class_id
    where cm.student_id = target_student_id
      and c.teacher_id = auth.uid()
  );
$$;

-- Helper function: join a class by 6-digit join_code safely
create or replace function public.join_class_by_code(code_input text)
returns uuid
language plpgsql
security definer
as $$
declare
  found_class_id uuid;
begin
  select id into found_class_id from public.classes where join_code = trim(code_input) limit 1;
  if found_class_id is null then
    raise exception 'Invalid class join code';
  end if;
  insert into public.class_members (class_id, student_id)
  values (found_class_id, auth.uid())
  on conflict do nothing;
  return found_class_id;
end;
$$;

-- Helper function: allow user to purge their own data (DPDP Act 2023)
create or replace function public.delete_my_profile_data()
returns void
language plpgsql
security definer
as $$
begin
  delete from public.quiz_attempts where student_id = auth.uid();
  delete from public.sim_progress where student_id = auth.uid();
  delete from public.class_members where student_id = auth.uid();
  delete from public.classes where teacher_id = auth.uid();
  delete from public.profiles where id = auth.uid();
end;
$$;

-- Policies for profiles
create policy "Users view own profile" on public.profiles
  for select using (id = auth.uid() or public.is_teacher_of(id));

create policy "Users insert own profile" on public.profiles
  for insert with check (id = auth.uid());

create policy "Users update own profile" on public.profiles
  for update using (id = auth.uid());

-- Policies for classes
create policy "Teachers manage own classes" on public.classes
  for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

create policy "Students view classes they belong to" on public.classes
  for select using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = id and cm.student_id = auth.uid()
    )
  );

-- Policies for class_members
create policy "Students view own memberships" on public.class_members
  for select using (student_id = auth.uid());

create policy "Teachers view memberships of their classes" on public.class_members
  for select using (
    exists (
      select 1 from public.classes c
      where c.id = class_id and c.teacher_id = auth.uid()
    )
  );

create policy "Students insert own membership" on public.class_members
  for insert with check (student_id = auth.uid());

-- Policies for sim_progress
create policy "Students manage own sim progress" on public.sim_progress
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "Teachers read students sim progress" on public.sim_progress
  for select using (public.is_teacher_of(student_id));

-- Policies for quiz_attempts
create policy "Students manage own quiz attempts" on public.quiz_attempts
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "Teachers read students quiz attempts" on public.quiz_attempts
  for select using (public.is_teacher_of(student_id));

-- Policies for assignments
create policy "Teachers manage own assignments" on public.assignments
  for all using (
    exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid())
  ) with check (
    exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid())
  );

create policy "Students view class assignments" on public.assignments
  for select using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = class_id and cm.student_id = auth.uid()
    )
  );

-- Policies for feedback_reports
create policy "Authenticated users submit feedback" on public.feedback_reports
  for insert with check (auth.uid() = user_id);
