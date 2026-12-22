import { pickRandom } from './quiz.js';

export const GENRES_SIZE = 50; // 50 noms par série
export const ARTICLES = ['der', 'die', 'das'];

/** Seuls les noms dont le genre est connu (saisis avec der / die / das) peuvent être proposés. */
export function nounsOnly(words) {
  return words.filter((w) => ARTICLES.includes(w.article));
}

/** Tire au hasard jusqu'à 50 noms. */
export function pickNouns(words, count = GENRES_SIZE, random = Math.random) {
  return pickRandom(nounsOnly(words), count, random);
}

/** L'article choisi est-il le bon ? */
export function isRightArticle(word, article) {
  return word.article === article;
}
