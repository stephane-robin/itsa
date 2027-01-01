import { useState } from 'react';
import GenderPill from './GenderPill.jsx';

/**
 * Carte de révision qui se retourne au clic :
 * recto = mot français, verso = traduction allemande dans sa pastille de couleur.
 * Un nouveau clic la retourne à nouveau vers la question.
 *
 * Étoile facultative (onToggle) pour "Ma sélection", visible sur les deux faces :
 * ★ pleine = le mot est dans la sélection, ☆ vide = il n'y est pas. Un clic l'ajoute ou l'en retire.
 */
export default function RevisionCard({ word, onFirstFlip, selected = false, onToggle }) {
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
    <div className={`rev-wrap ${onToggle ? 'with-star' : ''}`}>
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

      {/* à côté de la carte et non dedans (un bouton ne peut pas contenir un bouton) : reste visible quand elle se retourne */}
      {onToggle && (
        <button
          type="button"
          className={`rev-mark rev-star ${selected ? 'on' : ''}`}
          onClick={() => onToggle(word)}
          aria-pressed={selected}
          aria-label={selected ? `Retirer ${word.french} de ma sélection` : `Ajouter ${word.french} à ma sélection`}
          title={selected ? 'Dans ma sélection' : 'Ajouter à ma sélection'}
        >
          {selected ? '★' : '☆'}
        </button>
      )}
    </div>
  );
}
