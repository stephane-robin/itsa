import { supabase, unwrap } from './supabase.js';
import { percentage } from '../domain/quiz.js';

export async function listResults() {
  return unwrap(
    await supabase.from('quiz_results').select('id, taken_at, correct, total, percentage').order('taken_at'),
  );
}

export async function saveResult(correct, total) {
  const row = { correct, total, percentage: percentage(correct, total) };
  return unwrap(await supabase.from('quiz_results').insert(row).select().single());
}
