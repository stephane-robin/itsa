-- =====================================================================
-- Itsa : gems et niveaux
-- À exécuter une fois dans Supabase > SQL Editor > Run
-- =====================================================================

-- Chaque gain ou retrait de gems est un "événement".
-- La colonne "key" est unique : un même événement ne peut pas être compté
-- deux fois (ex. "revision:2026-12-21" = la révision de ce jour-là).
create table if not exists public.gem_events (
  id          bigint generated always as identity primary key,
  key         text not null unique,
  kind        text not null check (kind in ('start','quiz','revision','week','missed_day','genres','training','completion','flame','crossword')),
  amount      int  not null,
  day         date not null,
  created_at  timestamptz not null default now()
);

-- Niveaux atteints (une ligne par niveau, jamais supprimée : un niveau ne se perd pas)
create table if not exists public.levels (
  level       text primary key check (level in ('bronze','silver','gold','diamond')),
  reached_at  timestamptz not null default now()
);

-- Droits : tout le monde peut LIRE (le header affiche tes gems),
-- seul l'utilisateur connecté (toi) peut AJOUTER. Personne ne peut modifier ni supprimer
-- depuis l'appli (le tableau de bord Supabase, lui, garde tous les droits).
grant select on public.gem_events, public.levels to anon, authenticated;
grant insert on public.gem_events, public.levels to authenticated;

alter table public.gem_events enable row level security;
alter table public.levels     enable row level security;

drop policy if exists "itsa_gems_read"    on public.gem_events;
drop policy if exists "itsa_gems_insert"  on public.gem_events;
drop policy if exists "itsa_levels_read"   on public.levels;
drop policy if exists "itsa_levels_insert" on public.levels;

create policy "itsa_gems_read"     on public.gem_events for select to anon, authenticated using (true);
create policy "itsa_gems_insert"   on public.gem_events for insert to authenticated with check (true);
create policy "itsa_levels_read"   on public.levels     for select to anon, authenticated using (true);
create policy "itsa_levels_insert" on public.levels     for insert to authenticated with check (true);
