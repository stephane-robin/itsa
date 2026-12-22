import { useEffect, useState } from 'react';
import { getPhraseOfTheDay } from '../services/phrasesService.js';

export default function PhraseDuJour() {
  const [phrase, setPhrase] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPhraseOfTheDay().then(setPhrase).catch((e) => setError(e.message));
  }, []);

  return (
    <section className="phrase">
      <h2 className="card-title center ligne">Satz des Tages</h2>
      {error && <p className="error">{error}</p>}
      {!error && !phrase && <p className="muted">Chargement…</p>}
      {phrase && (
        <>
          <p className="phrase-de today">{phrase.allemand}</p>
          <p className="phrase-fr center">{phrase.francais}</p>

         
        </>
      )}
    </section>
  );
}
