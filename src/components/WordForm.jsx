import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addWord, DuplicateWordError } from '../services/wordsService.js';
import { parseGerman } from '../domain/gender.js';
import { useStats } from '../context/StatsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import GenderPill from './GenderPill.jsx';
import Toast from './Toast.jsx';
import { useToast } from '../hooks/useToast.js';

export default function WordForm() {
  const { refresh } = useStats();
  const { user } = useAuth();
  const [french, setFrench] = useState('');
  const [german, setGerman] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null); // erreur technique (réseau…)
  const { toast, showToast } = useToast();

  const preview = german.trim() ? parseGerman(german) : null;
  const canSave = french.trim() && german.trim() && !saving;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      await addWord({ french, german });
      setFrench('');
      setGerman('');
      showToast('ok', 'Erfolgreich hinzugefügt');
      refresh();
    } catch (err) {
      if (err instanceof DuplicateWordError) {
        showToast('error', ' Dieses Wort ist schon vorhanden');
      } else {
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  // Non connecté : le formulaire est remplacé par une invitation à se connecter.
  if (!user) {
    return (
      <section className="card locked">
        <h2 className="card-title">Nouveau mot <span className="premium">premium</span></h2>
        <p className="muted">🔒 Anmelden um neue Wörter hinzuzufügen.</p>
        <Link to="/login" className="button">Anmelden</Link>
      </section>
    );
  }

  return (
    <section className="card">
      <h2 className="card-title">Nouveau mot <span className="premium">premium</span></h2>
      <form className="word-form" onSubmit={handleSubmit}>
        <p className="hint">
          Beginne bei einem reinen Nomen mit <b>le</b> oder <b>la</b> in Kleinbuchstaben.
        </p>
        <p className="hint">
          <i>Pour les noms commence par <b>le</b> ou <b>la</b> en minuscules.</i>
        </p>
        <label>
          Französisch
          <input value={french} onChange={(e) => setFrench(e.target.value)} placeholder="la table" autoComplete="off" />
        </label>
        <label>
          Deutsch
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
            {preview && <GenderPill word={{ german: preview.word, ...preview }} size="m" />}
          </span>
          <button type="submit" className="button" disabled={!canSave}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>

        {error && <p className="error">{error}</p>}
      </form>

      <Toast toast={toast} />
    </section>
  );
}
