-- ============================================================
-- Well of Salvation Ministries - Programs CMS setup (Supabase)
-- Run this in Supabase SQL Editor.
-- Single source of truth for services, events, and special programs.
-- ============================================================

-- 1) Updated-at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 2) Programs table (single source for services + events)
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('service', 'event', 'special_program')),
  description text not null default '',
  flyer_image_url text,
  start_datetime timestamptz not null,
  end_datetime timestamptz,
  date date not null,
  start_time time,
  end_time time,
  location text not null default '',
  program_type text not null check (program_type in ('service', 'event', 'special_program')),
  service_day text check (service_day in ('Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')),
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('published', 'draft')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint service_requires_day check (
    (program_type <> 'service') or (service_day is not null)
  )
);

-- Backward-compat migration: rename legacy column if present
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'programs'
      and column_name = 'flyer_image'
  ) and not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'programs'
      and column_name = 'flyer_image_url'
  ) then
    execute 'alter table public.programs rename column flyer_image to flyer_image_url';
  end if;
end $$;

-- Ensure required columns exist for unified schema
alter table public.programs add column if not exists type text;
alter table public.programs add column if not exists start_datetime timestamptz;
alter table public.programs add column if not exists end_datetime timestamptz;

update public.programs
set type = coalesce(type, program_type)
where type is null;

update public.programs
set start_datetime = coalesce(start_datetime, (date::text || 'T' || coalesce(start_time::text, '00:00:00'))::timestamptz)
where start_datetime is null;

alter table public.programs alter column type set not null;
alter table public.programs alter column start_datetime set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'programs_type_check'
  ) then
    alter table public.programs
      add constraint programs_type_check check (type in ('service', 'event', 'special_program'));
  end if;
end $$;

create index if not exists programs_status_date_idx on public.programs(status, date);
create index if not exists programs_type_date_idx on public.programs(program_type, date);
create index if not exists programs_service_day_idx on public.programs(service_day);

drop trigger if exists trg_programs_set_updated_at on public.programs;
create trigger trg_programs_set_updated_at
before update on public.programs
for each row execute function public.set_updated_at();

-- 3) Storage bucket (public read)
insert into storage.buckets (id, name, public)
values ('program-flyers', 'program-flyers', true)
on conflict (id) do nothing;

-- Backward-compat: some deployments used `programs` as the bucket name.
insert into storage.buckets (id, name, public)
values ('programs', 'programs', true)
on conflict (id) do nothing;

-- Optional: keep event files under events/ prefix
create or replace function public.storage_foldername(name text)
returns text[]
language sql
immutable
as $$
  select string_to_array(name, '/');
$$;

-- 4) RLS
alter table public.programs enable row level security;

-- Centralized admin allowlist (avoids hard-coding emails directly inside policies)
create table if not exists public.cms_admin_users (
  email text primary key,
  created_at timestamptz not null default timezone('utc', now())
);

insert into public.cms_admin_users (email)
values ('theolencer@gmail.com')
on conflict (email) do nothing;

-- Security-definer helper so RLS policies can reliably resolve admin status
-- without depending on direct table grants for authenticated users.
create or replace function public.is_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(
      auth.jwt() -> 'app_metadata' ->> 'role',
      auth.jwt() -> 'user_metadata' ->> 'role',
      auth.jwt() ->> 'role',
      ''
    ) = 'admin'
    or exists (
      select 1
      from public.cms_admin_users admin_user
      where admin_user.email = lower(coalesce(auth.email(), auth.jwt() ->> 'email', ''))
    );
$$;

grant execute on function public.is_cms_admin() to anon, authenticated;

-- Drop old policies safely for idempotency
drop policy if exists "Public read programs" on public.programs;
drop policy if exists "Admin full access programs" on public.programs;

-- Public users: read-only
create policy "Public read programs"
on public.programs
for select
to anon, authenticated
using (status = 'published');

-- Admin users: full CRUD
create policy "Admin full access programs"
on public.programs
for all
to authenticated
using (
  public.is_cms_admin()
)
with check (
  public.is_cms_admin()
);

-- Storage RLS: public read, admin upload/update/delete
drop policy if exists "Public read program images" on storage.objects;
drop policy if exists "Admin manage program images" on storage.objects;
drop policy if exists "Admin upload program images" on storage.objects;
drop policy if exists "Admin update program images" on storage.objects;
drop policy if exists "Admin delete program images" on storage.objects;

create policy "Public read program images"
on storage.objects
for select
to anon, authenticated
using (bucket_id in ('program-flyers', 'programs'));

-- NOTE:
-- We intentionally keep Storage policies simple and role-based.
-- Strict filename/metadata checks in RLS can cause false denials across
-- Supabase Storage API variants, so validation is handled in the app layer.

create policy "Admin upload program images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id in ('program-flyers', 'programs')
  and public.is_cms_admin()
);

create policy "Admin update program images"
on storage.objects
for update
to authenticated
using (
  bucket_id in ('program-flyers', 'programs')
  and public.is_cms_admin()
)
with check (
  bucket_id in ('program-flyers', 'programs')
  and public.is_cms_admin()
);

create policy "Admin delete program images"
on storage.objects
for delete
to authenticated
using (
  bucket_id in ('program-flyers', 'programs')
  and public.is_cms_admin()
);
