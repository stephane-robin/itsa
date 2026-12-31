// =====================================================================
// Ma sélection de mots (logique pure : testable)
// =====================================================================
import { shuffle, pickRandom } from './quiz.js';

export const SELECTION_MIN = 10; // en dessous, on complète avec des mots au hasard

/**
 * Cartes de la page "Ma sélection" : tous les mots sélectionnés, quel que soit leur nombre,
 * complétés au hasard par des mots non sélectionnés pour en avoir au moins `min`.
 * Le tout est mélangé.
 */
export function buildSelection(words, min = SELECTION_MIN, random = Math.random) {
  const selected = words.filter((w) => w.selected);
  const others = words.filter((w) => !w.selected);
  const fillers = pickRandom(others, Math.max(0, min - selected.length), random);
  return shuffle([...selected, ...fillers], random);
}
