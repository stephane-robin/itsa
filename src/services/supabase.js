import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

/** true si les variables d'environnement sont renseignées. */
export const isConfigured = Boolean(url && key);

export const supabase = isConfigured ? createClient(url, key) : null;

/** Lève une erreur lisible si Supabase répond une erreur. */
export function unwrap({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}
