import { Link } from 'react-router-dom';
import { useStats } from '../context/StatsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPercent } from '../domain/stats.js';
import { useGems } from '../context/GemsContext.jsx';
import { DiamondIcon, Coin } from './GemIcons.jsx';

/** Icône "personne" ; un point vert s'ajoute quand tu es connecté. */
function UserIcon({ connected }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {connected && <circle cx="19.5" cy="5" r="3.5" fill="var(--ok)" stroke="var(--blanc)" strokeWidth="1.5" />}
    </svg>
  );
}

export default function Header() {
  const { global, tests, words } = useStats();
  const { user } = useAuth();
  const { total, level } = useGems();

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="logo">
          itsa
          <img src="/favicon-64.png" alt="" className="logo-icon" />
        </Link>
      </div>
      <div className="header-right">
        <Link
          to="/login"
          className={`login-link ${user ? 'connected' : ''}`}
          title={user ? `Connecté : ${user.email}` : 'Déconnexion'}
          aria-label={user ? 'Compte (connecté)' : 'Déconnexion'}
        >
          <UserIcon connected={Boolean(user)} />
        </Link>
        <div className="global-score" title="Réussite globale sur tous les quiz">
          <span className="global-label">Résultats</span>
          <span className="global-value">{formatPercent(global)}</span>
          <span className="global-gems" title={level ? `${total} Gems · Niveau ${level.label}` : `${total} Gems`}>
            <DiamondIcon /> {total.toLocaleString('de-DE')}
            {level && <Coin level={level} />}
          </span>
          <span className="global-meta">
            {tests} quiz · {words} mots
          </span>
        </div>
      </div>
    </header>
  );
}
