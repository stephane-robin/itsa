-- =====================================================================
-- Itsa : nouveau barème des gems (toutes les activités + flammes)
-- À exécuter une fois dans Supabase > SQL Editor > Run
-- Autorise les nouveaux types d'événements : training (Relier),
-- completion (Compléter) et flame (flamme du jour).
-- Les événements déjà enregistrés sont conservés tels quels.
-- =====================================================================
alter table public.gem_events drop constraint if exists gem_events_kind_check;
alter table public.gem_events add constraint gem_events_kind_check
  check (kind in ('start','quiz','revision','week','missed_day','genres','training','completion','flame'));
