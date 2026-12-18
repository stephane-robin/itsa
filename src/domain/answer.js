import { formatGerman } from './gender.js';

/**
 * Normalise une réponse pour la comparaison :
 * - insensible aux majuscules et aux espaces superflus
 * - ü -> u, ä -> a, ö -> o, ß -> ss
 * Ainsi "das madchen", "das Mädchen" et "das Madchen" sont équivalents.
 */
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/ü/g, 'u')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ß/g, 'ss');
}

/**
 * Vérifie la réponse au quiz.
 * Pour un nom avec genre, l'article est exigé : "der Tisch" (pas "Tisch").
 * Pour un mot sans genre (gris), seul le mot est attendu.
 */
export function isCorrect(input, word) {
  return normalize(input) === normalize(formatGerman(word));
}
