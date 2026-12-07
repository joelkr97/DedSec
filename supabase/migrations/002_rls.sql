-- CivicTrack — Row Level Security (002_rls.sql)
-- Server-side role checks in the Next.js API routes are the primary enforcement;
-- these RLS policies are the database-level backstop. Never trust client-side
-- role information, and never expose the service-role key in the browser.

alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.complaint_updates enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.complaint_categories enable row level security;
alter table public.departments enable row level security;

-- Helper: the caller's role, read from their own profile row (server-verified).
create or replace function public.my_role() returns text
language sql stable security definer as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Profiles: users read their own row; admins/super admins read all.
create policy "profiles self read" on public.profiles for select
  using (id = auth.uid() or public.my_role() in ('admin','super_admin'));
create policy "profiles admin write" on public.profiles for all
  using (public.my_role() in ('admin','super_admin'))
  with check (public.my_role() in ('admin','super_admin'));

-- Complaints: public read (contact email is hidden by the API layer, not the table);
-- only the reporter, their department's staff, or an admin may update.
create policy "complaints public read" on public.complaints for select using (true);
create policy "complaints citizen insert" on public.complaints for insert
  with check (auth.uid() is not null);
create policy "complaints staff/admin update" on public.complaints for update
  using (public.my_role() in ('admin','super_admin','department_staff') or reporter_id = auth.uid());

create policy "updates read" on public.complaint_updates for select using (true);
create policy "updates staff/admin insert" on public.complaint_updates for insert
  with check (public.my_role() in ('admin','super_admin','department_staff'));

-- Notifications: only the addressed user (or an admin) reads them.
create policy "notifications own read" on public.notifications for select
  using (user_email = (select email from auth.users where id = auth.uid()) or public.my_role() in ('admin','super_admin'));

-- Audit logs, settings, contact messages: admins only.
create policy "audit admin only" on public.audit_logs for all
  using (public.my_role() in ('admin','super_admin'));
create policy "settings public read" on public.site_settings for select using (true);
create policy "settings admin write" on public.site_settings for update
  using (public.my_role() in ('admin','super_admin'));
create policy "contact admin read" on public.contact_messages for select
  using (public.my_role() in ('admin','super_admin'));
create policy "contact anyone insert" on public.contact_messages for insert with check (true);

-- Media: published media is public; only admins manage it.
create policy "media public read" on public.media_assets for select using (published = true);
create policy "media admin write" on public.media_assets for all
  using (public.my_role() in ('admin','super_admin'));

-- Reference data is public to read.
create policy "categories public read" on public.complaint_categories for select using (true);
create policy "departments public read" on public.departments for select using (true);

-- IMPORTANT: the Super Admin (joelkazhudadiyil@gmail.com) must never be demoted,
-- suspended or deleted by an ordinary user. Enforce it in the API layer
-- (lib/auth.ts guardUserChange) and with a trigger as a database backstop:
create or replace function public.protect_super_admin() returns trigger
language plpgsql as $$
begin
  if old.email = 'joelkazhudadiyil@gmail.com' and (old.role <> new.role or new.suspended = true) then
    raise exception 'The Super Admin account is protected and cannot be demoted or suspended.';
  end if;
  return new;
end;
$$;
create trigger protect_super_admin_trigger
  before update on public.profiles
  for each row execute function public.protect_super_admin();

create or replace function public.block_super_admin_delete() returns trigger
language plpgsql as $$
begin
  if old.email = 'joelkazhudadiyil@gmail.com' then
    raise exception 'The Super Admin account cannot be deleted.';
  end if;
  return old;
end;
$$;
create trigger block_super_admin_delete_trigger
  before delete on public.profiles
  for each row execute function public.block_super_admin_delete();
