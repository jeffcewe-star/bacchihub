create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key,
  full_name text not null,
  role text,
  skills text[] default '{}',
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_type text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  role text,
  created_at timestamptz default now()
);

create table if not exists deals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  title text not null,
  stage text default 'Lead',
  value numeric default 0,
  event_date timestamptz,
  guest_count integer default 0,
  status text default 'Öppen',
  created_at timestamptz default now()
);

create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  capacity integer default 0,
  location text,
  qr_slug text unique not null,
  notes text,
  created_at timestamptz default now()
);

create table if not exists assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  asset_type text,
  room_id uuid references rooms(id) on delete set null,
  status text default 'Aktiv',
  notes text,
  created_at timestamptz default now()
);

create table if not exists knowledge_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  body text,
  tags text[] default '{}',
  linked_event_format text,
  linked_asset_type text,
  created_at timestamptz default now()
);

create table if not exists doc_links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  url text not null,
  description text,
  created_at timestamptz default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid references deals(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  room_id uuid references rooms(id) on delete set null,
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  guest_count integer default 0,
  event_format text,
  catering text,
  screen_count integer default 0,
  microphone_count integer default 0,
  needs_apple_tv boolean default false,
  status text default 'Planeras',
  playbook jsonb default '[]'::jsonb,
  tags text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists event_staff_assignments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  profile_id uuid references profiles(id) on delete set null,
  role text,
  shift_start timestamptz,
  shift_end timestamptz,
  created_at timestamptz default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  title text not null,
  description text,
  area text,
  priority text default 'Medel',
  status text default 'Öppen',
  assigned_to uuid references profiles(id) on delete set null,
  due_at timestamptz,
  playbook_ref text,
  created_at timestamptz default now()
);

create table if not exists work_orders (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete set null,
  room_id uuid references rooms(id) on delete set null,
  asset_id uuid references assets(id) on delete set null,
  title text not null,
  description text,
  area text,
  priority text default 'Medel',
  status text default 'Öppen',
  assigned_to uuid references profiles(id) on delete set null,
  due_at timestamptz,
  source text,
  created_at timestamptz default now()
);

create table if not exists public_reports (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete set null,
  room_slug text,
  title text not null,
  description text,
  reporter_name text,
  reporter_email text,
  status text default 'Ny',
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  kind text,
  read boolean default false,
  link text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table clients enable row level security;
alter table contacts enable row level security;
alter table deals enable row level security;
alter table rooms enable row level security;
alter table assets enable row level security;
alter table knowledge_articles enable row level security;
alter table doc_links enable row level security;
alter table events enable row level security;
alter table event_staff_assignments enable row level security;
alter table tasks enable row level security;
alter table work_orders enable row level security;
alter table public_reports enable row level security;
alter table notifications enable row level security;

-- Authenticated users can manage all internal records.
do $$
begin
  for r in select unnest(array['profiles','clients','contacts','deals','assets','knowledge_articles','doc_links','events','event_staff_assignments','tasks','work_orders','notifications']) as tbl
  loop
    execute format('drop policy if exists "%1$s auth all" on %1$s', r.tbl);
    execute format('create policy "%1$s auth all" on %1$s for all to authenticated using (true) with check (true)', r.tbl);
  end loop;
end$$;

-- Rooms can be read publicly so QR-report pages can resolve slugs.
drop policy if exists "rooms public read" on rooms;
create policy "rooms public read" on rooms for select to anon, authenticated using (true);

drop policy if exists "public_reports anon insert" on public_reports;
create policy "public_reports anon insert" on public_reports for insert to anon, authenticated with check (true);

drop policy if exists "public_reports auth read" on public_reports;
create policy "public_reports auth read" on public_reports for select to authenticated using (true);

drop policy if exists "public_reports auth update" on public_reports;
create policy "public_reports auth update" on public_reports for update to authenticated using (true) with check (true);
