import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { buildSelection, SELECTION_MIN } from '../domain/selection.js';
import RevisionCard from '../components/RevisionCard.jsx';
import { useGems } from '../context/GemsContext.jsx';
import { REVISION_GEMS } from '../domain/gems.js';
import { useWordSelection } from '../hooks/useWordSelection.js';

/**
 * Ma sélection de mots : comme Réviser, mais avec les mots marqués ★ pendant un quiz
 * ou une révision (tous, quel que soit leur nombre). Moins de 10 mots : la série est
 * complétée au hasard. "✓ Acquis" retire un mot de la sélection ; la carte reste
 * visible (grisée) jusqu'à la série suivante, pour pouvoir annuler.
 */
export default function Selection() {
  const [words, setWords] = useState(null);
  const [original, setOriginal] = useState(new Set()); // mots sélectionnés au chargement de la série
  const [error, setError] = useState(null);
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState(new Set());
  const completedRound = useRef(null);
  const { finishActivity } = useGems();
  const { isSelected, toggle, reset, canEdit } = useWordSelection();

  async function load() {
    setWords(null);
    setError(null);
    setSeen(new Set());
    try {
      const all = await listWords();
      reset(all);
      setOriginal(new Set(all.filter((w) => w.selected).map((w) => w.id)));
      setWords(buildSelection(all));
      setRound((r) => r + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Toutes les cartes de la série retournées -> activité terminée (une fois par série)
  useEffect(() => {
    if (!words || words.length === 0 || seen.size < words.length) return;
    if (completedRound.current === round) return;
    completedRound.current = round;
    finishActivity({ activity: 'selection', gems: REVISION_GEMS });
  }, [seen, words, round, finishActivity]);

  function handleFirstFlip(id) {
    setSeen((s) => new Set(s).add(id));
  }

  const count = original.size;
  const fillers = words ? words.length - words.filter((w) => original.has(w.id)).length : 0;

  return (
    <main className="page revision">
      <div>
        <h2 className="card-title center ligne">Ma sélection</h2>
        <p className="muted center">Klicke auf ein Wort, um seine Übersetzung zu sehen.</p>
        <p className="muted center">
          <i>Clique sur un mot pour voir sa traduction</i>
        </p>
        {words && (
          <p className="center selection-count">
            {count === 0
              ? 'Ta sélection est vide : marque des mots avec ☆ pendant un quiz ou une révision.'
              : `${count} mot${count > 1 ? 's' : ''} dans ta sélection`}
            {count > 0 && fillers > 0 && ` · complétée par ${fillers} mot${fillers > 1 ? 's' : ''} au hasard (minimum ${SELECTION_MIN})`}
          </p>
        )}
        <div className="lunettes">
          <img src="/lunettes.webp" alt="entrainement" className="image" />
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!words && !error && <p className="muted">Chargement…</p>}
      {words && (
        <div className="rev-grid">
          {words.map((w) => (
            <RevisionCard
              key={`${round}-${w.id}`}
              word={w}
              onFirstFlip={handleFirstFlip}
              selected={isSelected(w.id)}
              onToggle={canEdit ? toggle : undefined}
              variant={original.has(w.id) ? 'acquired' : 'star'}
            />
          ))}
        </div>
      )}

      <div className="bas-revision">
        <button className="button" onClick={load}>Nouvelle série</button>
        <Link to="/" className="button">Accueil</Link>
      </div>
    </main>
  );
}
