-- =====================================================================
-- Itsa : schéma de la base (à coller dans Supabase > SQL Editor > Run)
-- =====================================================================

-- Mots du dictionnaire ------------------------------------------------
create table if not exists public.words (
  id          bigint generated always as identity primary key,
  french      text not null,
  german      text not null,                     -- sans l'article : "Tisch"
  article     text check (article in ('der','die','das')),
  gender      text not null default 'none'
              check (gender in ('m','f','n','none')),
  color       text not null default 'grey'
              check (color in ('red','yellow','black','grey')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Phrases du jour -----------------------------------------------------
create table if not exists public.phrases (
  id         int primary key,                    -- 1 à 100
  categorie  text,
  allemand   text not null,
  francais   text not null
);

-- Résultats des quiz --------------------------------------------------
create table if not exists public.quiz_results (
  id          bigint generated always as identity primary key,
  taken_at    timestamptz not null default now(),
  correct     int not null check (correct >= 0),
  total       int not null check (total > 0),
  percentage  numeric(5,2) not null
);

-- =====================================================================
-- Accès depuis l'appli (rôle "anon" = clé publishable / anon)
-- Les projets Supabase récents exigent des droits explicites.
-- TEMPORAIRE : tant qu'il n'y a pas d'authentification, l'appli a tous
-- les droits nécessaires. Ne diffuse pas l'adresse de ton appli.
-- Quand on ajoutera la connexion, on remplacera "anon" par "authenticated".
-- =====================================================================
grant usage on schema public to anon;
grant select, insert, update on public.words to anon;
grant select on public.phrases to anon;
grant select, insert on public.quiz_results to anon;

alter table public.words        enable row level security;
alter table public.phrases      enable row level security;
alter table public.quiz_results enable row level security;

drop policy if exists "itsa_words_all"       on public.words;
drop policy if exists "itsa_phrases_read"    on public.phrases;
drop policy if exists "itsa_results_read"    on public.quiz_results;
drop policy if exists "itsa_results_insert"  on public.quiz_results;

create policy "itsa_words_all"      on public.words
  for all to anon using (true) with check (true);
create policy "itsa_phrases_read"   on public.phrases
  for select to anon using (true);
create policy "itsa_results_read"   on public.quiz_results
  for select to anon using (true);
create policy "itsa_results_insert" on public.quiz_results
  for insert to anon with check (true);
