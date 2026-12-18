import { supabase, unwrap } from './supabase.js';
import { parseGerman, cleanSpaces, formatGerman } from '../domain/gender.js';

const COLUMNS = 'id, french, german, article, gender, color, created_at, updated_at';

/** Erreur levée quand le mot allemand existe déjà dans le dictionnaire. */
export class DuplicateWordError extends Error {
  constructor(existing) {
    super(
      existing
        ? `Ce mot existe déjà : ${existing.french} → ${formatGerman(existing)}`
        : 'Ce mot existe déjà dans le dictionnaire.',
    );
    this.name = 'DuplicateWordError';
    this.existing = existing ?? null;
  }
}

/** Échappe % et _ (jokers de ILIKE) pour une comparaison exacte. */
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

/**
 * Cherche un mot allemand déjà enregistré.
 * Comparaison sans l'article et sans tenir compte des majuscules :
 * "der Tisch", "die Tisch" et "tisch" désignent le même mot.
 * Les trémas comptent : "Mutter" et "Mütter" restent deux mots différents.
 */
export async function findByGerman(word, excludeId = null) {
  let query = supabase.from('words').select(COLUMNS).ilike('german', escapeLike(word)).limit(1);
  if (excludeId !== null) query = query.neq('id', excludeId);
  const rows = unwrap(await query);
  return rows[0] ?? null;
}

/**
 * Cherche les traductions d'un mot français (majuscules ignorées, texte exact).
 * Renvoie un tableau : un même mot français peut avoir plusieurs traductions.
 */
export async function findByFrench(french) {
  const text = cleanSpaces(french);
  if (!text) return [];
  return unwrap(
    await supabase.from('words').select(COLUMNS).ilike('french', escapeLike(text)).order('id'),
  );
}

/** Tous les mots (le tirage aléatoire se fait côté domaine). */
export async function listWords() {
  return unwrap(await supabase.from('words').select(COLUMNS).order('id'));
}

export async function countWords() {
  const { count, error } = await supabase.from('words').select('id', { count: 'exact', head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Erreur 23505 de PostgreSQL = violation de l'index unique (filet de sécurité). */
function isUniqueViolation(error) {
  return error?.code === '23505';
}

/** Ajoute un mot après avoir vérifié qu'il n'existe pas déjà. */
export async function addWord({ french, german }) {
  const parsed = parseGerman(german);

  const existing = await findByGerman(parsed.word);
  if (existing) throw new DuplicateWordError(existing);

  const row = {
    french: cleanSpaces(french),
    german: parsed.word,
    article: parsed.article,
    gender: parsed.gender,
    color: parsed.color,
  };
  const { data, error } = await supabase.from('words').insert(row).select(COLUMNS).single();
  if (isUniqueViolation(error)) throw new DuplicateWordError(null);
  if (error) throw new Error(error.message);
  return data;
}

/** Corrige un mot ; refuse si la correction crée un doublon d'un autre mot. */
export async function updateWord(id, { french, german }) {
  const parsed = parseGerman(german);

  const existing = await findByGerman(parsed.word, id);
  if (existing) throw new DuplicateWordError(existing);

  const changes = {
    german: parsed.word,
    article: parsed.article,
    gender: parsed.gender,
    color: parsed.color,
    updated_at: new Date().toISOString(),
  };
  if (french !== undefined) changes.french = cleanSpaces(french);
  const { data, error } = await supabase.from('words').update(changes).eq('id', id).select(COLUMNS).single();
  if (isUniqueViolation(error)) throw new DuplicateWordError(null);
  if (error) throw new Error(error.message);
  return data;
}