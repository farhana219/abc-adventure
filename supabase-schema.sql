-- Run this in the Supabase SQL Editor.
-- Authentication is handled by Supabase Auth; no password or PIN is stored here.

create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users(id) on delete cascade,
  child_name text not null default 'My learner',
  teacher jsonb,
  progress jsonb not null default '{}'::jsonb,
  parent_settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists child_profiles_parent_id_idx
  on public.child_profiles(parent_id);

alter table public.child_profiles enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.child_profiles to authenticated;

drop policy if exists "Parents can view their child profiles" on public.child_profiles;
drop policy if exists "Parents can create their child profiles" on public.child_profiles;
drop policy if exists "Parents can update their child profiles" on public.child_profiles;
drop policy if exists "Parents can delete their child profiles" on public.child_profiles;

create policy "Parents can view their child profiles"
  on public.child_profiles for select
  using (auth.uid() = parent_id);

create policy "Parents can create their child profiles"
  on public.child_profiles for insert
  with check (auth.uid() = parent_id);

create policy "Parents can update their child profiles"
  on public.child_profiles for update
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

create policy "Parents can delete their child profiles"
  on public.child_profiles for delete
  using (auth.uid() = parent_id);

create or replace function public.set_child_profile_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists child_profiles_updated_at on public.child_profiles;
create trigger child_profiles_updated_at
before update on public.child_profiles
for each row execute function public.set_child_profile_updated_at();

-- A teacher account owns one classroom and can add multiple independent learners.
create table if not exists public.teacher_classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null unique references auth.users(id) on delete cascade,
  class_name text not null,
  alphabet_template integer check (alphabet_template between 1 and 3),
  character jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.teacher_students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.teacher_classes(id) on delete cascade,
  student_name text not null check (length(trim(student_name)) between 1 and 30),
  teacher jsonb,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.teacher_classes enable row level security;
alter table public.teacher_students enable row level security;

grant select, insert, update, delete on public.teacher_classes to authenticated;
grant select, insert, update, delete on public.teacher_students to authenticated;

drop policy if exists "Teachers manage their own classes" on public.teacher_classes;
create policy "Teachers manage their own classes"
  on public.teacher_classes for all
  using (auth.uid() = teacher_id)
  with check (auth.uid() = teacher_id);

drop policy if exists "Teachers manage students in their classes" on public.teacher_students;
create policy "Teachers manage students in their classes"
  on public.teacher_students for all
  using (exists (
    select 1 from public.teacher_classes
    where teacher_classes.id = teacher_students.class_id
      and teacher_classes.teacher_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.teacher_classes
    where teacher_classes.id = teacher_students.class_id
      and teacher_classes.teacher_id = auth.uid()
  ));

drop trigger if exists teacher_classes_updated_at on public.teacher_classes;
create trigger teacher_classes_updated_at
before update on public.teacher_classes
for each row execute function public.set_child_profile_updated_at();

drop trigger if exists teacher_students_updated_at on public.teacher_students;
create trigger teacher_students_updated_at
before update on public.teacher_students
for each row execute function public.set_child_profile_updated_at();
