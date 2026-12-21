import { supabase, unwrap } from './supabase.js';

export async function listGemEvents() {
  return unwrap(await supabase.from('gem_events').select('key, kind, amount, day').order('id'));
}

/**
 * Enregistre un événement de gems. Si la même clé existe déjà
 * (ex. la révision du jour déjà comptée), rien n'est ajouté et on renvoie null.
 */
export async function addGemEvent({ key, kind, amount, day }) {
  const rows = unwrap(
    await supabase
      .from('gem_events')
      .upsert({ key, kind, amount, day }, { onConflict: 'key', ignoreDuplicates: true })
      .select('key, kind, amount, day'),
  );
  return rows[0] ?? null;
}

export async function listLevels() {
  const rows = unwrap(await supabase.from('levels').select('level').order('reached_at'));
  return rows.map((r) => r.level);
}

export async function addLevel(level) {
  unwrap(await supabase.from('levels').upsert({ level }, { onConflict: 'level', ignoreDuplicates: true }));
}
