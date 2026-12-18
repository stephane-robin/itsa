import { supabase, unwrap } from './supabase.js';
import { phraseIdForDate } from '../domain/dates.js';

export async function getPhraseOfTheDay(date = new Date()) {
  const id = phraseIdForDate(date, 100);
  return unwrap(
    await supabase.from('phrases').select('id, categorie, allemand, francais').eq('id', id).maybeSingle(),
  );
}
