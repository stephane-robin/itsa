import { useState } from 'react';
import GenderPill from './GenderPill.jsx';

/**
 * Carte de révision qui se retourne au clic :
 * recto = mot français, verso = traduction allemande dans sa pastille de couleur.
 * Un nouveau clic la retourne à nouveau vers la question.
 */
export default function RevisionCard({ word, onFirstFlip }) {
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState(false);

  function handleClick() {
    setFlipped((f) => !f);
    if (!seen) {
      setSeen(true);
      onFirstFlip?.(word.id); // signale à la page que cette carte a été retournée au moins une fois
    }
  }

  return (
    <button
      type="button"
      className={`rev-card ${flipped ? 'flipped' : ''}`}
      onClick={handleClick}
      aria-pressed={flipped}
      aria-label={flipped ? `${word.french} : traduction affichée` : `${word.french} : afficher la traduction`}
    >
      <span className="rev-inner">
        <span className="rev-side rev-front">
          <span className="rev-fr">{word.french}</span>
          <span className="rev-hidden">?</span>
        </span>
        <span className="rev-side rev-back">
          <GenderPill word={word} />
          <span className="rev-fr-small">{word.french}</span>
        </span>
      </span>
    </button>
  );
}