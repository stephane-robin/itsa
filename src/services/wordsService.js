import { supabase, unwrap } from './supabase.js';
import { parseGerman, cleanSpaces } from '../domain/gender.js';

const COLUMNS = 'id, french, german, article, gender, color, created_at, updated_at';

/** Tous les mots (le tirage aléatoire se fait côté domaine). */
export async function listWords() {
  return unwrap(await supabase.from('words').select(COLUMNS).order('id'));
}

export async function countWords() {
  const { count, error } = await supabase.from('words').select('id', { count: 'exact', head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Ajoute un mot : le genre et la couleur sont déduits de la saisie allemande. */
export async function addWord({ french, german }) {
  const parsed = parseGerman(german);
  const row = {
    french: cleanSpaces(french),
    german: parsed.word,
    article: parsed.article,
    gender: parsed.gender,
    color: parsed.color,
  };
  return unwrap(await supabase.from('words').insert(row).select(COLUMNS).single());
}

/** Corrige un mot ; la saisie allemande est ré-analysée (article -> genre -> couleur). */
export async function updateWord(id, { french, german }) {
  const parsed = parseGerman(german);
  const changes = {
    german: parsed.word,
    article: parsed.article,
    gender: parsed.gender,
    color: parsed.color,
    updated_at: new Date().toISOString(),
  };
  if (french !== undefined) changes.french = cleanSpaces(french);
  return unwrap(await supabase.from('words').update(changes).eq('id', id).select(COLUMNS).single());
}
