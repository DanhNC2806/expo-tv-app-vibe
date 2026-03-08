-- Fav TV table: store user's favorite TV shows (Clerk auth + RLS)
-- Requires: Supabase project with Clerk configured as third-party auth (auth.jwt()->>'sub' = Clerk user id)
-- Refs: schema-primary-keys, schema-data-types, security-rls-basics, security-rls-performance, query-missing-indexes

-- Table: one row per user per TV show (user can only have one fav record per tmdb_id)
create table public.fav_tv (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  tmdb_id integer not null,
  name text,
  poster_path text,
  created_at timestamptz not null default now(),
  constraint fav_tv_user_tmdb_unique unique (user_id, tmdb_id)
);

-- Index for RLS and listing "my favorites" (critical for policy performance)
create index fav_tv_user_id_idx on public.fav_tv (user_id);

comment on table public.fav_tv is 'User favorite TV shows; access scoped by Clerk user id via RLS';

-- Enable RLS so only the database enforces tenant isolation
alter table public.fav_tv enable row level security;

-- Optional: force RLS for table owner (recommended for multi-tenant)
alter table public.fav_tv force row level security;

-- Policies: only authenticated users can access their own rows (auth.jwt()->>'sub' = Clerk user id)
-- Use (select auth.jwt()->>'sub') so the JWT is read once per statement, not per row.

create policy "Users can view own fav_tv"
  on public.fav_tv
  for select
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

create policy "Users can insert own fav_tv"
  on public.fav_tv
  for insert
  to authenticated
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can update own fav_tv"
  on public.fav_tv
  for update
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can delete own fav_tv"
  on public.fav_tv
  for delete
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

-- Grant usage to authenticated role (Supabase uses this for API access)
grant select, insert, update, delete on public.fav_tv to authenticated;
