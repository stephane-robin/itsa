import { formatGerman, GENDER_LABEL } from '../domain/gender.js';

/** Pastille colorée : rouge (der), jaune (die), noire (das), grise (sans genre). */
export default function GenderPill({ word, size = 'md' }) {
  return (
    <span className={`pill pill-${word.color} pill-${size}`} title={GENDER_LABEL[word.gender]}>
      {formatGerman(word)}
    </span>
  );
}
