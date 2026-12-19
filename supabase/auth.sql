-- =====================================================================
-- Itsa : réserver l'écriture à l'utilisateur connecté
-- À exécuter une fois dans Supabase > SQL Editor > Run
--
-- Après ce script :
--   - visiteur non connecté (rôle "anon")      : lecture seule
--   - toi, connecté (rôle "authenticated")     : lecture + ajout + modification
--   - personne                                  : suppression
--
-- IMPORTANT : désactive aussi les inscriptions dans Supabase
-- (Authentication > Sign In / Providers > "Allow new users to sign up" : OFF),
-- sinon n'importe qui pourrait se créer un compte et devenir "authenticated".
-- =====================================================================

-- 1) Droits sur les tables --------------------------------------------
revoke insert, update, delete on public.words        from anon;
revoke insert, update, delete on public.quiz_results from anon;

grant usage on schema public to anon, authenticated;
grant select on public.words, public.phrases, public.quiz_results to anon, authenticated;
grant insert, update on public.words        to authenticated;
grant insert         on public.quiz_results to authenticated;

-- 2) Règles RLS ---------------------------------------------------------
drop policy if exists "itsa_words_all"       on public.words;
drop policy if exists "itsa_words_read"      on public.words;
drop policy if exists "itsa_words_insert"    on public.words;
drop policy if exists "itsa_words_update"    on public.words;
drop policy if exists "itsa_phrases_read"    on public.phrases;
drop policy if exists "itsa_results_read"    on public.quiz_results;
drop policy if exists "itsa_results_insert"  on public.quiz_results;

create policy "itsa_words_read"     on public.words
  for select to anon, authenticated using (true);
create policy "itsa_words_insert"   on public.words
  for insert to authenticated with check (true);
create policy "itsa_words_update"   on public.words
  for update to authenticated using (true) with check (true);

create policy "itsa_phrases_read"   on public.phrases
  for select to anon, authenticated using (true);

create policy "itsa_results_read"   on public.quiz_results
  for select to anon, authenticated using (true);
create policy "itsa_results_insert" on public.quiz_results
  for insert to authenticated with check (true);
