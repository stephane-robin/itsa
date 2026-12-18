import { useState } from 'react';
import { formatGerman } from '../domain/gender.js';
import { updateWord } from '../services/wordsService.js';
import GenderPill from './GenderPill.jsx';

/** Carte de révision : clic -> traduction ; "Modifier" -> correction du mot. */
export default function RevisionCard({ word, onUpdated }) {
  const [revealed, setRevealed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [german, setGerman] = useState(formatGerman(word));
  const [french, setFrench] = useState(word.french);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  function startEdit() {
    setGerman(formatGerman(word));
    setFrench(word.french);
    setError(null);
    setEditing(true);
  }

  async function save(e) {
    e.preventDefault();
    if (!german.trim() || !french.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateWord(word.id, { french, german });
      onUpdated(updated);
      setEditing(false);
      setRevealed(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <div className="rev-card editing">
        <form onSubmit={save} className="rev-edit">
          <input value={french} onChange={(e) => setFrench(e.target.value)} aria-label="Français" />
          <input
            value={german}
            onChange={(e) => setGerman(e.target.value)}
            aria-label="Allemand"
            autoCapitalize="off"
            spellCheck="false"
            lang="de"
            autoFocus
          />
          <div className="rev-actions">
            <button type="button" className="link-button" onClick={() => setEditing(false)}>
              Annuler
            </button>
            <button type="submit" className="button button-sm" disabled={saving}>
              {saving ? '…' : 'OK'}
            </button>
          </div>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="rev-card">
      <button type="button" className="rev-face" onClick={() => setRevealed((r) => !r)}>
        <span className="rev-fr">{word.french}</span>
        {revealed ? <GenderPill word={word} /> : <span className="rev-hidden">?</span>}
      </button>
      {revealed && (
        <button type="button" className="link-button rev-edit-btn" onClick={startEdit}>
          Modifier
        </button>
      )}
    </div>
  );
}
