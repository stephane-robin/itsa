export const QUIZ_SIZE = 30;
export const REVISION_SIZE = 50;

/** Mélange de Fisher-Yates (renvoie une copie). `random` injectable pour les tests. */
export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Tire `count` mots au hasard, sans doublon. S'il y en a moins, on les prend tous. */
export function pickRandom(words, count, random = Math.random) {
  return shuffle(words, random).slice(0, count);
}

/** Pourcentage arrondi à 2 décimales. */
export function percentage(correct, total) {
  if (!total) return 0;
  return Math.round((correct / total) * 10000) / 100;
}
