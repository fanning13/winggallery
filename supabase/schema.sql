-- Wing Gallery database schema
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.

-- 1. Museums: one row per museum a user has visited (their "room").
create table if not exists public.museums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  full_name text,
  city text,
  lat double precision,
  lng double precision,
  visited_on date not null default current_date,
  intro text,
  intro_by_ai boolean not null default false,
  reason text,
  reason_tag text,
  rating smallint check (rating between 0 and 5),
  review text,
  created_at timestamptz not null default now()
);

-- 2. Pieces: at most 5 per museum (slots 0-4).
create table if not exists public.pieces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  museum_id uuid not null references public.museums (id) on delete cascade,
  slot smallint not null check (slot between 0 and 4),
  photo_path text not null,
  title text,
  artist text,
  year text,
  about text,
  note text,
  -- pending = AI guessed, user has not confirmed; confirmed = sure; unknown = AI could not tell
  ai_status text not null default 'pending' check (ai_status in ('pending', 'confirmed', 'unknown')),
  created_at timestamptz not null default now(),
  unique (museum_id, slot)
);

-- 3. Feedback from testers.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  message text not null,
  page text,
  created_at timestamptz not null default now()
);

create index if not exists pieces_museum_idx on public.pieces (museum_id);
create index if not exists museums_user_idx on public.museums (user_id);

-- Row Level Security: everyone can only see and change their own rows.
alter table public.museums enable row level security;
alter table public.pieces enable row level security;
alter table public.feedback enable row level security;

drop policy if exists "own museums" on public.museums;
create policy "own museums" on public.museums
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own pieces" on public.pieces;
create policy "own pieces" on public.pieces
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "insert feedback" on public.feedback;
create policy "insert feedback" on public.feedback
  for insert with check (user_id = auth.uid());

-- Storage: a private bucket for photos. Each user's files live in a folder named after their user id.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "own photos read" on storage.objects;
create policy "own photos read" on storage.objects
  for select using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own photos insert" on storage.objects;
create policy "own photos insert" on storage.objects
  for insert with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own photos delete" on storage.objects;
create policy "own photos delete" on storage.objects
  for delete using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
