import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { pickRandom, REVISION_SIZE } from '../domain/quiz.js';
import RevisionCard from '../components/RevisionCard.jsx';
import WeekFlames from '../components/WeekFlames.jsx';
import { useGems } from '../context/GemsContext.jsx';
import { REVISION_GEMS } from '../domain/gems.js';
import { useWordSelection } from '../hooks/useWordSelection.js';

export default function Revision() {
  const [words, setWords] = useState(null);
  const [error, setError] = useState(null);
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState(new Set()); // cartes déjà retournées dans cette série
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
      setWords(pickRandom(all, REVISION_SIZE));
      setRound((r) => r + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Toutes les cartes de la série retournées -> révision complétée (une fois par série)
  useEffect(() => {
    if (!words || words.length === 0 || seen.size < words.length) return;
    if (completedRound.current === round) return;
    completedRound.current = round;
    finishActivity({ activity: 'revision', gems: REVISION_GEMS });
  }, [seen, words, round, finishActivity]);

  function handleFirstFlip(id) {
    setSeen((s) => new Set(s).add(id));
  }

  return (
    <main className="page revision">
      <div>
        <h2 className="card-title center ligne">Réviser</h2>
        <p className="muted center">
          Klicke auf ein Wort, um seine Übersetzung zu sehen.
        </p>
        <p className="muted center">
          <i>Clique sur un mot pour voir sa traduction</i>
        </p>
        {canEdit && (
          <p className="muted center">
            <i>☆ sur une carte retournée : ajouter le mot à ma sélection</i>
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