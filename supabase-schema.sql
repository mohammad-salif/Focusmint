-- Supabase SQL schema for study timer

-- Enable the pgcrypto extension for gen_random_uuid()
create extension if not exists pgcrypto;

-- users table
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  avatar_url text,
  created_at timestamptz default now()
);

-- study_sessions table
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  subject text not null,
  started_at timestamptz not null default now(),
  stopped_at timestamptz,
  status text not null default 'active', -- 'active' or 'completed'
  duration_seconds integer,
  created_at timestamptz default now()
);

-- index to query active sessions quickly
create index if not exists idx_study_sessions_status_started on public.study_sessions (status, started_at);
