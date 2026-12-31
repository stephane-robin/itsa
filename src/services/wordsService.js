import { supabase, unwrap } from './supabase.js';
import { parseGerman, cleanSpaces, formatGerman } from '../domain/gender.js';

const COLUMNS = 'id, french, german, article, gender, color, selected, created_at, updated_at';

/** Erreur levée quand le mot français existe déjà dans le dictionnaire. */
export class DuplicateWordError extends Error {
  constructor(existing) {
    super(
      existing
        ? `Ce mot français existe déjà : ${existing.french} → ${formatGerman(existing)}`
        : 'Ce mot français existe déjà dans le dictionnaire.',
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
 * Cherche les traductions d'un mot français (majuscules ignorées, texte exact).
 * Renvoie un tableau : un même mot français peut avoir plusieurs traductions.
 */
export async function findByFrench(french, excludeId = null) {
  const text = cleanSpaces(french);
  if (!text) return [];
  let query = supabase.from('words').select(COLUMNS).ilike('french', escapeLike(text)).order('id');
  if (excludeId !== null) query = query.neq('id', excludeId);
  return unwrap(await query);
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

/**
 * Ajoute un mot après avoir vérifié que le mot FRANÇAIS n'existe pas déjà
 * (majuscules et espaces superflus ignorés). Le même mot allemand peut,
 * lui, apparaître plusieurs fois.
 */
export async function addWord({ french, german }) {
  const parsed = parseGerman(german);

  const [existing] = await findByFrench(french);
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

/** Ajoute (true) ou retire (false) un mot de "Ma sélection". Réservé à l'utilisateur connecté. */
export async function setSelected(id, selected) {
  const { error } = await supabase.from('words').update({ selected }).eq('id', id);
  if (error) throw new Error(error.message);
}
