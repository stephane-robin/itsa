import { useState } from 'react';
import { findByFrench } from '../services/wordsService.js';
import GenderPill from './GenderPill.jsx';
import Toast from './Toast.jsx';
import { useToast } from '../hooks/useToast.js';

/** Carte "Wort suchen" : saisie d'un mot français -> traduction(s) allemande(s). */
export default function WordLookup() {
  const [french, setFrench] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const { toast, showToast } = useToast();

  const canSearch = french.trim() && !searching;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSearch) return;
    setSearching(true);
    setResults([]);
    try {
      const found = await findByFrench(french);
      if (found.length === 0) {
        showToast('error', "Wort nicht in der Datenbank gefunden");
      } else {
        setResults(found);
      }
    } catch (err) {
      showToast('error', `Erreur : ${err.message}`);
    } finally {
      setSearching(false);
    }
  }

  return (
    <section className="card">
      <h2 className="card-title">Cherche un mot</h2>
      <form className="word-form" onSubmit={handleSubmit}>
        <p className="hint">
          Suche ein französisches Wort in der Datenbank. Beginne bei einem reinen Nomen mit <b>le</b> oder <b>la</b> in Kleinbuchstaben.
        </p>
        <p className="hint">
          <i>Cherche un mot français dans la base de données. Commence par <b>le</b> ou <b>la</b> en minuscules s'il s'agit d'un nom.</i>
        </p>
        <label>
          Französisch
          <input
            value={french}
            onChange={(e) => {
              setFrench(e.target.value);
              setResults([]); // efface l'ancien résultat dès qu'on modifie la saisie
            }}
            placeholder="la table"
            aria-label="Mot français"
            autoComplete="off"
          />
        </label>
       
        <div className="form-footer">
          <span className="preview">
             {results.length > 0 && (
          <span className="lookup-results">
            {results.map((w) => (
              <GenderPill key={w.id} word={w} />
            ))}
          </span>
        )}
        </span>
          <button type="submit" className="button" disabled={!canSearch}>
            {searching ? '…' : 'Chercher'}
          </button>
        </div>
      </form>
      <Toast toast={toast} />
    </section>
  );
}