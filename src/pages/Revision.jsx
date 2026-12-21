import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { pickRandom, REVISION_SIZE } from '../domain/quiz.js';
import RevisionCard from '../components/RevisionCard.jsx';
import WeekFlames from '../components/WeekFlames.jsx';
import { useGems } from '../context/GemsContext.jsx';

export default function Revision() {
  const [words, setWords] = useState(null);
  const [error, setError] = useState(null);
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState(new Set()); // cartes déjà retournées dans cette série
  const completedRound = useRef(null);
  const { revisionCompleted } = useGems();

  async function load() {
    setWords(null);
    setError(null);
    setSeen(new Set());
    try {
      setWords(pickRandom(await listWords(), REVISION_SIZE));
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
    revisionCompleted();
  }, [seen, words, round, revisionCompleted]);

  function handleFirstFlip(id) {
    setSeen((s) => new Set(s).add(id));
  }

  return (
    <main className="page revision">
      <div className="space-between">
        <p className="muted">
          Klicke auf ein Wort, um seine Übersetzung zu sehen.
        </p>
        <p className="muted">
          <i>Clique sur un mot pour voir sa traduction</i>
        </p>
      </div>
      <WeekFlames />
      {words && words.length > 0 && (
        <p className="muted center">
          {seen.size} / {words.length} umgedreht {seen.size === words.length && '✓'}
        </p>
      )}
      {error && <p className="error">{error}</p>}
      {!words && !error && <p className="muted">Chargement…</p>}
      {words && (
        <div className="rev-grid">
          {words.map((w) => (
            <RevisionCard key={`${round}-${w.id}`} word={w} onFirstFlip={handleFirstFlip} />
          ))}
        </div>
      )}
      <div className="row row-center">
        <button className="button" onClick={load}>Neue Reihe</button>
        <Link to="/" className="button">Dashboard</Link>
      </div>
    </main>
  );
}