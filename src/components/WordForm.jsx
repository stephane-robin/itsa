import { useState } from 'react';
import { addWord } from '../services/wordsService.js';
import { parseGerman, GENDER_LABEL } from '../domain/gender.js';
import { useStats } from '../context/StatsContext.jsx';
import GenderPill from './GenderPill.jsx';

export default function WordForm() {
  const { refresh } = useStats();
  const [french, setFrench] = useState('');
  const [german, setGerman] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const preview = german.trim() ? parseGerman(german) : null;
  const canSave = french.trim() && german.trim() && !saving;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setMessage(null);
    try {
      const saved = await addWord({ french, german });
      setMessage({ type: 'ok', word: saved });
      setFrench('');
      setGerman('');
      refresh();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card">
      <h2 className="card-title">Nouveau mot</h2>
      <form className="word-form" onSubmit={handleSubmit}>
        <p className="hint">
          Pour un nom uniquement, commence par <b>der</b>, <b>die</b> ou <b>das</b> en minuscules.
        </p>
        <label>
          Français
          <input value={french} onChange={(e) => setFrench(e.target.value)} placeholder="la table" autoComplete="off" />
        </label>
        <label>
          Allemand
          <input
            value={german}
            onChange={(e) => setGerman(e.target.value)}
            placeholder="der Tisch"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            lang="de"
          />
        </label>
        
        <div className="form-footer">
          <span className="preview">
            {preview && (
              <>
                <GenderPill word={{ german: preview.word, ...preview }} size="sm" />
              </>
            )}
          </span>
          <button type="submit" className="button" disabled={!canSave}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
        {message?.type === 'ok' && (
          <p className="success">
            Mot ajouté avec succès: {message.word.french} → <GenderPill word={message.word} size="sm" />
          </p>
        )}
        {message?.type === 'error' && <p className="error">{message.text}</p>}
      </form>
    </section>
  );
}
