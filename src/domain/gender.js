// Détection du genre à partir de l'article saisi.
// Règle : seuls "der", "die", "das" écrits en minuscules en tête de saisie
// déterminent le genre. Sinon le mot est classé "none" (gris) :
// verbe, adjectif, ou nom saisi sans article (corrigeable plus tard).

export const ARTICLE_TO_GENDER = { der: 'm', die: 'f', das: 'n' };
export const GENDER_TO_ARTICLE = { m: 'der', f: 'die', n: 'das' };
export const GENDER_TO_COLOR = { m: 'red', f: 'yellow', n: 'black', none: 'grey' };

export const GENDER_LABEL = {
  m: 'masculin',
  f: 'féminin',
  n: 'neutre',
  none: 'sans genre',
};

/** Nettoie les espaces superflus. */
export function cleanSpaces(text) {
  return String(text ?? '').trim().replace(/\s+/g, ' ');
}

/**
 * Analyse la saisie allemande.
 * "der Tisch" -> { word: 'Tisch', article: 'der', gender: 'm', color: 'red' }
 * "schnell"   -> { word: 'schnell', article: null, gender: 'none', color: 'grey' }
 * "Der Tisch" -> majuscule : non reconnu, classé gris (règle volontaire).
 */
export function parseGerman(input) {
  const text = cleanSpaces(input);
  const match = text.match(/^(der|die|das) (.+)$/);
  if (match) {
    const article = match[1];
    const gender = ARTICLE_TO_GENDER[article];
    return { word: match[2], article, gender, color: GENDER_TO_COLOR[gender] };
  }
  return { word: text, article: null, gender: 'none', color: GENDER_TO_COLOR.none };
}

/** Reconstitue la forme complète attendue : "der Tisch" ou "schnell". */
export function formatGerman({ german, article }) {
  return article ? `${article} ${german}` : german;
}
