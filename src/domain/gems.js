// =====================================================================
// Règles des gems (logique pure, sans base de données : testable)
// =====================================================================

export const REVISION_GEMS = 10; // révision complétée : +10 une fois par jour
export const WEEK_GEMS = 100; // semaine lundi -> dimanche entièrement validée
export const MISSED_DAY_GEMS = -5; // jour sans révision
export const LOW_QUIZ_GEMS = -5; // quiz sous 50 %
export const LOW_QUIZ_LIMIT = 50;

/** Niveaux, du plus bas au plus haut. Une fois atteint, un niveau ne se perd plus. */
export const LEVELS = [
  { id: 'bronze', label: 'Bronze', gems: 1000, average: 60, color: '#cd7f32', light: '#f0b27a' },
  { id: 'silver', label: 'Silber', gems: 5000, average: 70, color: '#a7adb4', light: '#e6e9ec' },
  { id: 'gold', label: 'Gold', gems: 10000, average: 80, color: '#d4a017', light: '#f7dc6f' },
  { id: 'diamond', label: 'Diamant', gems: 20000, average: 90, color: '#3fb6d8', light: '#bfefff' },
];

/** Gems d'un quiz : le pourcentage arrondi par défaut, ou -5 sous 50 %. */
export function quizGems(score) {
  if (score < LOW_QUIZ_LIMIT) return LOW_QUIZ_GEMS;
  return Math.floor(score);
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
 * Jours sans révision à pénaliser : de startDay jusqu'à HIER inclus
 * (la journée en cours n'est pas terminée).
 */
export function missedDays(startDay, today, revisionDays) {
  const done = new Set(revisionDays);
  const missed = [];
  for (let day = startDay; day < today; day = addDays(day, 1)) {
    if (!done.has(day)) missed.push(day);
  }
  return missed;
}

/** Lundis des semaines dont les 7 jours ont été validés par une révision. */
export function completedWeeks(revisionDays) {
  const done = new Set(revisionDays);
  const mondays = new Set(revisionDays.map(mondayOf));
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
