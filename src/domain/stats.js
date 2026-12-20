import { percentage } from './quiz.js';

/**
 * Pourcentage global de réussite : moyenne des scores de tous les quiz.
 * Chaque quiz compte pour un, quel que soit son nombre de questions.
 * Ex. : 100 % puis 50 % -> 75 %.
 * Renvoie null s'il n'y a encore aucun test.
 */
export function globalPercentage(results) {
  if (!results.length) return null;
  const sum = results.reduce((acc, r) => acc + percentage(r.correct, r.total), 0);
  return Math.round((sum / results.length) * 100) / 100;
}

/** Affichage français : 83,33 % -> "83,3 %". */
export function formatPercent(value) {
  if (value === null || value === undefined) return '—';
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(value)} %`;
}
