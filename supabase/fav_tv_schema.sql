-- =============================================================================
-- Fav TV table (Clerk auth + RLS) — run once in Supabase SQL Editor
-- =============================================================================
-- Prerequisite: Supabase Dashboard → Auth → Providers → add Clerk (JWT from Clerk
-- is validated by Supabase; auth.jwt()->>'sub' returns the Clerk user id).
-- Docs: https://supabase.com/docs/guides/auth/third-party/clerk
-- =============================================================================

create table if not exists public.fav_tv (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  tmdb_id integer not null,
  name text,
  poster_path text,
  created_at timestamptz not null default now(),
  constraint fav_tv_user_tmdb_unique unique (user_id, tmdb_id)
);

create index if not exists fav_tv_user_id_idx on public.fav_tv (user_id);

comment on table public.fav_tv is 'User favorite TV shows; access scoped by Clerk user id via RLS';

alter table public.fav_tv enable row level security;
alter table public.fav_tv force row level security;

create policy "Users can view own fav_tv"
  on public.fav_tv for select to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

create policy "Users can insert own fav_tv"
  on public.fav_tv for insert to authenticated
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can update own fav_tv"
  on public.fav_tv for update to authenticated
  using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can delete own fav_tv"
  on public.fav_tv for delete to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

grant select, insert, update, delete on public.fav_tv to authenticated;
