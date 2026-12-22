-- =====================================================================
-- Itsa : autoriser les gems de la page "Geschlechter" (genres)
-- À exécuter une fois dans Supabase > SQL Editor > Run
-- =====================================================================
alter table public.gem_events drop constraint if exists gem_events_kind_check;
alter table public.gem_events add constraint gem_events_kind_check
  check (kind in ('start','quiz','revision','week','missed_day','genres'));
