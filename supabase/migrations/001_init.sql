-- CivicTrack — Supabase schema (001_init.sql)
-- Run in the Supabase SQL editor, or: supabase db push
-- Tables mirror the demo-mode data model in lib/store.ts.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'citizen' check (role in ('citizen','department_staff','admin','super_admin')),
  department text,
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.complaint_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.complaints (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  priority text not null default 'Medium' check (priority in ('Low','Medium','High','Urgent')),
  status text not null default 'Submitted'
    check (status in ('Submitted','Under Review','Verified','Assigned','In Progress','Resolved','Rejected','Reopened')),
  reporter_id uuid references public.profiles(id),
  reporter_name text not null,
  reporter_email text not null,
  address text not null,
  landmark text,
  lat double precision,
  lng double precision,
  department text,
  assigned_to text,
  images jsonb not null default '[]'::jsonb,
  resolution_images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists complaints_status_idx on public.complaints(status);
create index if not exists complaints_category_idx on public.complaints(category);
create index if not exists complaints_reporter_idx on public.complaints(reporter_email);

create table if not exists public.complaint_updates (
  id uuid primary key default gen_random_uuid(),
  complaint_id text not null references public.complaints(id) on delete cascade,
  status text not null,
  remark text not null default '',
  by_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  title text not null,
  body text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_email);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  detail text not null default '',
  level text not null default 'info' check (level in ('info','warn','error')),
  created_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  kind text not null default 'image',
  uploaded_by text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id int primary key default 1,
  site_name text not null default 'CivicTrack',
  tagline text not null default 'Your City. Your Voice. A Better Tomorrow.',
  announcement text not null default '',
  contact_email text not null default 'support@civictrack.example',
  contact_phone text not null default '',
  maintenance_mode boolean not null default false
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Seed reference data (categories + departments)
insert into public.complaint_categories (name) values
  ('Roads and Potholes'),('Streetlight Problems'),('Garbage and Sanitation'),
  ('Drainage and Sewage'),('Water Supply'),('Public Property Damage'),
  ('Traffic and Road Safety'),('Other Civic Issues')
on conflict (name) do nothing;

insert into public.departments (name) values
  ('Roads and Infrastructure'),('Electrical and Streetlights'),('Sanitation and Waste'),
  ('Water Supply'),('Drainage'),('Public Works'),('Traffic Management')
on conflict (name) do nothing;

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Storage bucket for complaint/media uploads (create in the Supabase dashboard
-- under Storage, or with: insert into storage.buckets (id, name, public) values ('civictrack-media','civictrack-media', true);)
