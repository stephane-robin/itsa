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
        showToast('error', "Ce mot n'est pas dans la base");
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
      <h2 className="card-title">Wort suchen</h2>
      <form className="lookup-form" onSubmit={handleSubmit}>
        <input
          value={french}
          onChange={(e) => {
            setFrench(e.target.value);
            setResults([]); // efface l'ancien résultat dès qu'on modifie la saisie
          }}
          placeholder="la table ?"
          aria-label="Mot français"
          autoComplete="off"
        />
        <button type="submit" className="button" disabled={!canSearch}>
          {searching ? '…' : 'Suchen'}
        </button>
        {results.length > 0 && (
          <span className="lookup-results">
            {results.map((w) => (
              <GenderPill key={w.id} word={w} />
            ))}
          </span>
        )}
      </form>

      <Toast toast={toast} />
    </section>
  );
}