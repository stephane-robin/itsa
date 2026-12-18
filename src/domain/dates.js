/** Date du jour en allemand : "Freitag, 18. Dezember 2026". */
export function formatGermanDate(date = new Date()) {
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Nombre de jours (calendrier local) depuis le 1er janvier 1970. */
export function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/**
 * Identifiant (1 à count) de la phrase du jour.
 * La même toute la journée, puis la suivante le lendemain, en boucle,
 * sans saut au changement d'année.
 */
export function phraseIdForDate(date = new Date(), count = 100) {
  return (dayNumber(date) % count) + 1;
}
