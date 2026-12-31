import { useState } from 'react';
import GenderPill from './GenderPill.jsx';

/**
 * Carte de révision qui se retourne au clic :
 * recto = mot français, verso = traduction allemande dans sa pastille de couleur.
 * Un nouveau clic la retourne à nouveau vers la question.
 *
 * Bouton facultatif (onToggle) pour "Ma sélection" :
 * - variant "star"     : ☆ / ★ sur le verso, pour ajouter un mot important à la sélection
 * - variant "acquired" : "✓ Acquis" pour retirer le mot de la sélection ("↶ Remettre" pour annuler)
 */
export default function RevisionCard({ word, onFirstFlip, selected = false, onToggle, variant = 'star' }) {
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState(false);

  function handleClick() {
    setFlipped((f) => !f);
    if (!seen) {
      setSeen(true);
      onFirstFlip?.(word.id); // signale à la page que cette carte a été retournée au moins une fois
    }
  }

  const acquired = variant === 'acquired';
  const showMark = onToggle && (acquired || flipped);
  const removed = acquired && !selected;

  return (
    <div className={`rev-wrap ${acquired && onToggle ? 'with-badge' : ''} ${removed ? 'removed' : ''}`}>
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

      {showMark && acquired && (
        <button
          type="button"
          className="rev-mark rev-acquired"
          onClick={() => onToggle(word)}
          title={selected ? 'Mot acquis : le retirer de ma sélection' : 'Remettre dans ma sélection'}
        >
          {selected ? '✓ Acquis' : '↶ Remettre'}
        </button>
      )}
      {showMark && !acquired && (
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
