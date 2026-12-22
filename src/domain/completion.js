import { pickRandom, shuffle } from './quiz.js';
import { normalize } from './answer.js';

export const COMPLETION_SIZE = 50; // 50 questions par série
export const MIN_LETTERS = 7; // les mots de moins de 7 lettres ne sont pas proposés
export const LONG_WORD = 11; // à partir de 11 lettres, on cache plus de lettres
export const BASE_MISSING = 5; // 5 lettres manquantes pour un mot de 7 à 10 lettres
export const GAP = '_'; // symbole d'une lettre manquante

const isLetter = (ch) => /\p{L}/u.test(ch);

/** Nombre de lettres d'un mot (espaces et tirets non comptés). */
export function letterCount(text) {
  return [...text].filter(isLetter).length;
}

/**
 * Nombre de lettres à cacher :
 * 5 pour un mot de 7 à 10 lettres ; au-delà, la moitié des lettres (arrondie).
 */
export function missingCount(letters) {
  return letters < LONG_WORD ? BASE_MISSING : Math.round(letters / 2);
}

/** Mots proposables : au moins 7 lettres dans le mot allemand (sans l'article). */
export function eligibleWords(words) {
  return words.filter((w) => letterCount(w.german) >= MIN_LETTERS);
}

/**
 * Cache des lettres au hasard. La première lettre reste toujours visible.
 * "Schlüssel" -> "S_h_ü__e_" (par exemple).
 */
export function maskWord(german, random = Math.random) {
  const chars = [...german];
  const candidates = chars.map((ch, i) => i).filter((i) => i > 0 && isLetter(chars[i]));
  const hidden = new Set(shuffle(candidates, random).slice(0, missingCount(letterCount(german))));
  return chars.map((ch, i) => (hidden.has(i) ? GAP : ch)).join('');
}

/** Prépare la série : jusqu'à 50 mots éligibles, chacun avec son mot à trous. */
export function buildCompletion(words, count = COMPLETION_SIZE, random = Math.random) {
  return pickRandom(eligibleWords(words), count, random).map((word) => ({
    word,
    pattern: maskWord(word.german, random),
  }));
}

/**
 * Réponse juste ? Le mot complet est attendu ; l'article est facultatif
 * puisqu'il est déjà donné. Mêmes tolérances que le quiz (u/a/o, majuscules).
 */
export function isCompleted(input, word) {
  const given = normalize(input);
  const plain = normalize(word.german);
  return given === plain || (word.article && given === normalize(`${word.article} ${word.german}`));
}
