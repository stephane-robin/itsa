-- =====================================================================
-- Itsa : "Ma sélection de mots"
-- À exécuter une fois dans Supabase > SQL Editor > Run, AVANT de pousser le code.
--
-- - colonne words.selected : le mot fait partie de ta sélection (étoile ★)
--   La modification reste réservée à l'utilisateur connecté (règle "itsa_words_update").
-- - type de gems "selection" : terminer une série de la page Ma sélection
-- =====================================================================
alter table public.words add column if not exists selected boolean not null default false;
create index if not exists words_selected_idx on public.words (id) where selected;

alter table public.gem_events drop constraint if exists gem_events_kind_check;
alter table public.gem_events add constraint gem_events_kind_check
  check (kind in ('start','quiz','revision','week','missed_day','genres','training','completion','flame','crossword','selection'));
