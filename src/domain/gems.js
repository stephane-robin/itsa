// =====================================================================
// Règles des gems (logique pure, sans base de données : testable)
// =====================================================================

// --- barème commun à toutes les activités -----------------------------
export const TRAINING_GEMS_PER_ROUND = 5; // Relier : 5 par tour, moins 1 par erreur
export const REVISION_GEMS = 5; // Réviser et Ma sélection : toutes les cartes retournées
export const QUIZ_MIN_CORRECT = 30; // Quiz : à partir de 30 bonnes réponses…
export const QUIZ_FAIL_GEMS = -20; // …sinon -20
export const WEEK_GEMS = 100; // 7 flammes du lundi au dimanche
export const MISSED_DAY_GEMS = -10; // jour sans flamme
// Genres et Compléter : 1 gem par bonne réponse
// Mots croisés : 10 gems par grille complète (CROSSWORD_GEMS dans domain/crossword.js)

/** Activités qui donnent des gems et allument la flamme du jour. */
export const ACTIVITY_LABELS = {
  training: 'Relier',
  genres: 'Genres',
  completion: 'Compléter',
  revision: 'Réviser',
  selection: 'Ma sélection',
  quiz: 'Quiz',
  crossword: 'Mots croisés',
};

/** Niveaux, du plus bas au plus haut. Une fois atteint, un niveau ne se perd plus. */
export const LEVELS = [
  { id: 'bronze', label: 'Bronze', gems: 1000, average: 60, color: '#cd7f32', light: '#f0b27a' },
  { id: 'silver', label: 'Silber', gems: 5000, average: 70, color: '#a7adb4', light: '#e6e9ec' },
  { id: 'gold', label: 'Gold', gems: 10000, average: 80, color: '#d4a017', light: '#f7dc6f' },
  { id: 'diamond', label: 'Diamant', gems: 20000, average: 90, color: '#3fb6d8', light: '#bfefff' },
];

/** Quiz : 1 gem par bonne réponse à partir de 30 bonnes réponses, sinon -20. */
export function quizGems(correct) {
  return correct >= QUIZ_MIN_CORRECT ? correct : QUIZ_FAIL_GEMS;
}

/** Relier : 5 gems par tour, moins le nombre d'erreurs (peut être négatif). */
export function trainingGems(rounds, mistakes) {
  return rounds * TRAINING_GEMS_PER_ROUND - mistakes;
}

/** Genres et Compléter : 1 gem par bonne réponse. */
export function correctAnswerGems(correct) {
  return correct;
}

/**
 * Jours qui ont une flamme. Une flamme = au moins une activité terminée ce jour-là.
 * Les anciens événements "revision" (avant ce barème) comptent aussi comme flammes.
 */
export function flameDays(events) {
  return [...new Set(events.filter((e) => e.kind === 'flame' || e.kind === 'revision').map((e) => e.day))];
}

/** Applique le plancher : le total ne descend jamais sous 0. */
export function clampAmount(total, amount) {
  return amount < 0 ? Math.max(amount, -total) : amount;
}

/** Total des gems à partir des événements enregistrés. */
export function totalGems(events) {
  return events.reduce((sum, e) => sum + e.amount, 0);
}

// ----- dates (jour local, format AAAA-MM-JJ) ---------------------------

export function toDay(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day, n) {
  const date = parseDay(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
}

/** Lundi de la semaine qui contient ce jour. */
export function mondayOf(day) {
  const date = parseDay(day);
  const offset = (date.getDay() + 6) % 7; // lundi = 0 … dimanche = 6
  return addDays(day, -offset);
}

/** Les 7 jours (lundi -> dimanche) de la semaine qui contient ce jour. */
export function weekDays(day) {
  const monday = mondayOf(day);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/**
 * Jours sans flamme à pénaliser : de startDay jusqu'à HIER inclus
 * (la journée en cours n'est pas terminée).
 */
export function missedDays(startDay, today, flames) {
  const done = new Set(flames);
  const missed = [];
  for (let day = startDay; day < today; day = addDays(day, 1)) {
    if (!done.has(day)) missed.push(day);
  }
  return missed;
}

/** Lundis des semaines dont les 7 jours ont une flamme. */
export function completedWeeks(flames) {
  const done = new Set(flames);
  const mondays = new Set(flames.map(mondayOf));
  return [...mondays].filter((monday) => weekDays(monday).every((d) => done.has(d))).sort();
}

/** Niveaux nouvellement atteints : seuil de gems ET moyenne strictement supérieure. */
export function newLevels(total, average, alreadyReached) {
  const reached = new Set(alreadyReached);
  return LEVELS.filter(
    (l) => !reached.has(l.id) && total >= l.gems && average !== null && average > l.average,
  );
}

/** Plus haut niveau atteint (ou null). */
export function highestLevel(reachedIds) {
  const reached = new Set(reachedIds);
  return [...LEVELS].reverse().find((l) => reached.has(l.id)) ?? null;
}
