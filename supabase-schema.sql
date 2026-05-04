-- ModularFlow Supabase Schema
-- Run this in your Supabase SQL editor to set up the database.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  role text not null default 'team_member' check (role in ('admin', 'manager', 'team_member')),
  created_at timestamptz default now()
);

create table if not exists people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('client', 'vendor', 'team')),
  email text,
  phone text,
  created_at timestamptz default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  owner_id uuid references users(id) on delete set null,
  person_id uuid references people(id) on delete set null,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'overdue')),
  linked_payment_id uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  amount numeric(15, 2) not null,
  currency text not null default 'USD',
  type text not null check (type in ('incoming', 'outgoing')),
  person_id uuid references people(id) on delete set null,
  owner_id uuid references users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'overdue')),
  description text,
  linked_task_id uuid references tasks(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Add foreign key after both tables exist
alter table tasks add constraint fk_task_payment
  foreign key (linked_payment_id) references payments(id) on delete set null
  not valid;

create table if not exists user_settings (
  user_id uuid primary key references users(id) on delete cascade,
  enabled_modules jsonb not null default '["dashboard","tasks","payments","people","alerts"]',
  layout_config jsonb not null default '{}',
  updated_at timestamptz default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger tasks_updated_at before update on tasks
  for each row execute function update_updated_at();

create trigger payments_updated_at before update on payments
  for each row execute function update_updated_at();

create trigger user_settings_updated_at before update on user_settings
  for each row execute function update_updated_at();

-- Row Level Security (enable when using Supabase Auth)
-- alter table users enable row level security;
-- alter table tasks enable row level security;
-- alter table payments enable row level security;
-- alter table people enable row level security;
-- alter table user_settings enable row level security;
