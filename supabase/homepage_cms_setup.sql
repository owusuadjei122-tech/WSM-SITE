-- Homepage content management for the WSM admin dashboard.
-- Run this in Supabase SQL Editor after events_setup.sql.

create table if not exists public.site_content (
  key text primary key,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.site_content enable row level security;

grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

drop policy if exists "Public read site content" on public.site_content;
create policy "Public read site content"
on public.site_content
for select
to anon, authenticated
using (true);

drop policy if exists "Admin manage site content" on public.site_content;
create policy "Admin manage site content"
on public.site_content
for all
to authenticated
using (public.is_cms_admin())
with check (public.is_cms_admin());

-- Reuse the existing public bucket and admin upload policies for the CMS.
-- Supports larger hero video uploads while retaining a 50 MB ceiling.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array[
      'image/jpeg', 'image/png', 'image/webp', 'image/avif',
      'video/mp4', 'video/webm', 'video/quicktime'
    ]
where id = 'program-flyers';
