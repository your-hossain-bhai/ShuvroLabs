-- ShuvroLabs client portal: database, security rules and file storage.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again: it only creates what is missing and replaces the functions and policies.
--
-- Who can do what:
--   * Clients (signed in through the portal) can only READ their own projects, milestones,
--     invoices and files, read/update their own profile, and UPLOAD files into their own projects.
--   * The ShuvroLabs team edits everything from the Supabase dashboard (Table Editor / Storage),
--     which uses the service role and is not limited by these rules.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  company text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users (id) on delete cascade,
  name text not null,                          -- e.g. "Business website"
  website text,                                -- e.g. "rahimtraders.com"
  status_label text not null default 'In progress',
  started_on date,
  progress int check (progress between 0 and 100), -- leave empty to calculate from milestones
  client_action_title text,                    -- "Waiting on you" card; leave empty to hide it
  client_action_body text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_client_id_idx on public.projects (client_id);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  position int not null default 1,
  title text not null,
  note text,
  status text not null default 'todo' check (status in ('done', 'current', 'todo')),
  due_on date,
  created_at timestamptz not null default now()
);
create index if not exists milestones_project_id_idx on public.milestones (project_id, position);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  number text not null,                        -- e.g. "INV-0001"
  description text,
  amount_bdt numeric(12, 2) not null check (amount_bdt >= 0),
  status text not null default 'due' check (status in ('paid', 'due', 'overdue', 'cancelled')),
  due_on date,
  due_note text,                               -- e.g. "Due at launch"
  paid_on date,
  paid_via text,                               -- e.g. "bKash"
  pay_url text,                                -- optional payment link; otherwise "Pay now" opens WhatsApp
  created_at timestamptz not null default now()
);
create index if not exists invoices_project_id_idx on public.invoices (project_id);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  client_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text,
  storage_path text not null unique,
  uploaded_by text not null default 'shuvrolabs' check (uploaded_by in ('shuvrolabs', 'client')),
  size_bytes bigint,
  created_at timestamptz not null default now()
);
create index if not exists project_files_project_id_idx on public.project_files (project_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- true when the signed-in user is the client of this project
create or replace function public.is_my_project(pid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.projects p where p.id = pid and p.client_id = auth.uid());
$$;

-- keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- create an empty profile for every new (invited) user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.invoices enable row level security;
alter table public.project_files enable row level security;

-- Table access for signed-in users. The policies below still limit every row to its owner.
-- Written out so the portal works even if "Grant API access to new tables automatically" was off.
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.projects, public.milestones, public.invoices, public.project_files to authenticated;

drop policy if exists "own profile: read" on public.profiles;
create policy "own profile: read" on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists "own profile: create" on public.profiles;
create policy "own profile: create" on public.profiles
  for insert to authenticated with check (id = auth.uid());
drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: update" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own projects: read" on public.projects;
create policy "own projects: read" on public.projects
  for select to authenticated using (client_id = auth.uid());

drop policy if exists "own milestones: read" on public.milestones;
create policy "own milestones: read" on public.milestones
  for select to authenticated using (public.is_my_project(project_id));

drop policy if exists "own invoices: read" on public.invoices;
create policy "own invoices: read" on public.invoices
  for select to authenticated using (public.is_my_project(project_id) and status <> 'cancelled');

drop policy if exists "own files: read" on public.project_files;
create policy "own files: read" on public.project_files
  for select to authenticated using (client_id = auth.uid());
-- file rows are written by the storage trigger below, never directly by clients

-- ---------------------------------------------------------------------------
-- File storage
-- Files live in the private bucket "project-files" at:  <client user id>/<project id>/<file name>
-- Uploading a file there (from the portal or the Supabase Storage page) adds it to the client's
-- file list automatically; deleting it there removes it from the list.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit)
values ('project-files', 'project-files', false, 26214400) -- 25 MB per file
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

drop policy if exists "portal files: read own" on storage.objects;
create policy "portal files: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'project-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "portal files: upload to own project" on storage.objects;
create policy "portal files: upload to own project" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'project-files'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (
      -- "objects.name" on purpose: a bare "name" here would mean projects.name
      select 1 from public.projects p
      where p.id::text = (storage.foldername(objects.name))[2] and p.client_id = auth.uid()
    )
  );

create or replace function public.sync_project_file()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  parts text[];
  v_client uuid;
  v_project uuid;
  v_name text;
begin
  if tg_op = 'DELETE' then
    if old.bucket_id = 'project-files' then
      delete from public.project_files where storage_path = old.name;
    end if;
    return old;
  end if;

  if new.bucket_id <> 'project-files' then
    return new;
  end if;

  parts := string_to_array(new.name, '/');
  if array_length(parts, 1) < 3 then
    return new; -- not in <client>/<project>/<file>, ignore
  end if;

  begin
    v_client := parts[1]::uuid;
    v_project := parts[2]::uuid;
  exception when invalid_text_representation then
    return new;
  end;

  if not exists (select 1 from public.projects where id = v_project and client_id = v_client) then
    return new;
  end if;

  -- the portal prefixes uploads with "<timestamp>-"; drop it for the display name
  v_name := regexp_replace(parts[array_length(parts, 1)], '^[0-9]{10,}-', '');

  insert into public.project_files (project_id, client_id, name, storage_path, uploaded_by, size_bytes)
  values (
    v_project,
    v_client,
    v_name,
    new.name,
    case when auth.uid() = v_client then 'client' else 'shuvrolabs' end,
    nullif(new.metadata ->> 'size', '')::bigint
  )
  on conflict (storage_path) do nothing;
  return new;
end;
$$;

drop trigger if exists portal_files_sync_insert on storage.objects;
create trigger portal_files_sync_insert after insert on storage.objects
  for each row execute function public.sync_project_file();
drop trigger if exists portal_files_sync_delete on storage.objects;
create trigger portal_files_sync_delete after delete on storage.objects
  for each row execute function public.sync_project_file();

-- ---------------------------------------------------------------------------
-- Example: set up a project for a client who has accepted their invite.
-- Replace the email and details, then run only this block.
-- ---------------------------------------------------------------------------
-- with c as (select id from auth.users where email = 'client@example.com'),
-- p as (
--   insert into public.projects (client_id, name, website, status_label, started_on)
--   select id, 'Business website', 'example.com', 'In development', current_date from c
--   returning id
-- ),
-- m as (
--   insert into public.milestones (project_id, position, title, note, status)
--   select p.id, x.pos, x.title, x.note, x.status from p,
--   (values (1, 'Brief and content plan', 'Pages, goals and text agreed.', 'done'),
--           (2, 'Design', 'Homepage and inner pages approved.', 'current'),
--           (3, 'Development', 'Building the pages on your domain.', 'todo'),
--           (4, 'Your review', 'You check every page and send changes in one list.', 'todo'),
--           (5, 'Launch and handover', 'Site goes live; you get logins and a short guide.', 'todo'))
--   as x(pos, title, note, status)
-- )
-- insert into public.invoices (project_id, number, description, amount_bdt, status, paid_via, paid_on)
-- select p.id, 'INV-0001', 'Advance, 50%', 7500, 'paid', 'bKash', current_date from p;
