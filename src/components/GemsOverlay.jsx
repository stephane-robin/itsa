import { useEffect } from 'react';
import { useGems } from '../context/GemsContext.jsx';
import { Coin } from './GemIcons.jsx';
import { launchConfetti } from './celebrate.js';

/** Toasts des gems (empilés en haut de l'écran) + page "niveau atteint". */
export default function GemsOverlay() {
  const { toasts, levelShown, closeLevel } = useGems();

  useEffect(() => {
    if (levelShown) return launchConfetti();
  }, [levelShown]);

  return (
    <>
      <div className="gem-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`gem-toast gem-toast-${t.type}`}>{t.text}</div>
        ))}
      </div>

      {levelShown && (
        <div className="level-overlay" role="dialog" aria-modal="true" aria-labelledby="level-title">
          <div className="level-card">
            <Coin level={levelShown} size={150} />
            <p className="card-title">Nouveau niveau atteint</p>
            <h2 id="level-title" className="level-name" style={{ color: levelShown.color }}>
              {levelShown.label}
            </h2>
            <p className="muted">
              {levelShown.gems.toLocaleString('de-DE')} 💎 und mehr als {levelShown.average} % Erfolg.
              <br />
              <i>Ce niveau est acquis pour toujours.</i>
            </p>
            <button type="button" className="button" onClick={closeLevel} autoFocus>
              Weiter
            </button>
          </div>
        </div>
      )}
    </>
  );
}
