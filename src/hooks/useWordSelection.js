import { useCallback, useRef, useState } from 'react';
import { setSelected } from '../services/wordsService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGems } from '../context/GemsContext.jsx';

/**
 * Étoiles de "Ma sélection" sur une liste de mots.
 * - reset(words)  : repart de l'état enregistré (colonne words.selected)
 * - isSelected(id)
 * - toggle(word)  : ajoute ou retire le mot, enregistré tout de suite dans Supabase
 * - canEdit       : seul l'utilisateur connecté peut modifier la sélection
 */
export function useWordSelection() {
  const { user } = useAuth();
  const { notify } = useGems();
  const [ids, setIds] = useState(() => new Set());
  const idsRef = useRef(ids); // valeur à jour, même entre deux rendus
  idsRef.current = ids;

  const update = (fn) => setIds((old) => {
    const next = new Set(old);
    fn(next);
    idsRef.current = next;
    return next;
  });

  const reset = useCallback((words) => {
    const next = new Set(words.filter((w) => w.selected).map((w) => w.id));
    idsRef.current = next;
    setIds(next);
  }, []);

  const toggle = useCallback(async (word) => {
    const on = !idsRef.current.has(word.id);
    update((s) => (on ? s.add(word.id) : s.delete(word.id))); // affichage immédiat
    try {
      await setSelected(word.id, on);
      notify('ok', on ? `★ « ${word.french} » ajouté à ta sélection` : `« ${word.french} » retiré de ta sélection`);
    } catch (e) {
      update((s) => (on ? s.delete(word.id) : s.add(word.id))); // on annule
      notify('error', `Sélection : ${e.message}`);
    }
  }, [notify]);

  const isSelected = useCallback((id) => ids.has(id), [ids]);

  return { isSelected, toggle, reset, canEdit: Boolean(user) };
}
