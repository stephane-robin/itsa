import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { pickRandom, REVISION_SIZE } from '../domain/quiz.js';
import RevisionCard from '../components/RevisionCard.jsx';
import Toast from '../components/Toast.jsx';
import { useToast } from '../hooks/useToast.js';

export default function Revision() {
  const [words, setWords] = useState(null);
  const [error, setError] = useState(null);
  const [round, setRound] = useState(0);
  const { toast, showToast } = useToast();

  async function load() {
    setWords(null);
    setError(null);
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

  function handleUpdated(updated) {
    setWords((list) => list.map((w) => (w.id === updated.id ? updated : w)));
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
        <div className="row">
          <button className="button" onClick={load}>Neue Reihe</button>
          <Link to="/" className="button">Dashboard</Link>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {!words && !error && <p className="muted">Chargement…</p>}
      {words && (
        <div className="rev-grid">
          {words.map((w) => (
            <RevisionCard key={`${round}-${w.id}`} word={w} onUpdated={handleUpdated} showToast={showToast} />
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </main>
  );
}