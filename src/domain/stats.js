import { percentage } from './quiz.js';

/**
 * Pourcentage global de réussite sur tous les tests :
 * total des bonnes réponses / total des questions posées.
 * Renvoie null s'il n'y a encore aucun test.
 */
export function globalPercentage(results) {
  const total = results.reduce((sum, r) => sum + r.total, 0);
  if (!total) return null;
  const correct = results.reduce((sum, r) => sum + r.correct, 0);
  return percentage(correct, total);
}

/** Affichage français : 83,33 % -> "83,3 %". */
export function formatPercent(value) {
  if (value === null || value === undefined) return '—';
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(value)} %`;
}
