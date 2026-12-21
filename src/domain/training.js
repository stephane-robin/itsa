import { pickRandom, shuffle } from './quiz.js';
import { normalize } from './answer.js';
import { formatGerman } from './gender.js';

export const TRAINING_ROUNDS = 5; // 5 manches…
export const FRENCH_PER_ROUND = 5; // …de 5 mots français…
export const GERMAN_PER_ROUND = 10; // …face à 10 mots allemands (5 bons + 5 intrus) = 50 mots

/**
 * Prépare les manches de l'entraînement.
 * Chaque manche utilise 10 mots : 5 sont proposés en français, et les 10
 * sont proposés en allemand (les 5 traductions + 5 intrus), dans le désordre.
 * Avec moins de 50 mots dans le dictionnaire, il y a simplement moins de manches.
 */
export function buildRounds(words, random = Math.random) {
  const pool = pickRandom(words, TRAINING_ROUNDS * GERMAN_PER_ROUND, random);
  const rounds = [];
  for (let i = 0; i < pool.length; i += GERMAN_PER_ROUND) {
    const chunk = pool.slice(i, i + GERMAN_PER_ROUND);
    rounds.push({
      french: shuffle(chunk.slice(0, FRENCH_PER_ROUND), random),
      german: shuffle(chunk, random),
    });
  }
  return rounds;
}

/**
 * La carte allemande est-elle la bonne traduction de la carte française ?
 * On compare le texte allemand (article compris), pas seulement l'identifiant :
 * si deux mots français ont la même traduction, les deux cartes sont justes.
 */
export function isMatch(frenchWord, germanWord) {
  return normalize(formatGerman(frenchWord)) === normalize(formatGerman(germanWord));
}
