-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  google_id text unique,
  email text unique not null,
  name text,
  picture text,
  login_count integer not null default 1,
  first_login timestamptz not null default now(),
  last_login timestamptz not null default now()
);

-- Keep user emails private: enable RLS with no public anon read/write policies.
-- Access this table only from your backend using SUPABASE_SERVICE_ROLE_KEY.
alter table public.users enable row level security;

create index if not exists users_last_login_idx on public.users (last_login desc);
