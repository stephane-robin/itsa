import { Link } from 'react-router-dom';
import { useStats } from '../context/StatsContext.jsx';
import { formatPercent } from '../domain/stats.js';

export default function Header() {
  const { global, tests, words } = useStats();

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="logo">
          itsa
          <img src="/symbole.png" alt="" className="logo-icon" />
        </Link>      
      </div>
      <div className="global-score" title="Réussite globale sur tous les quiz">
        <span className="global-label">Réussite</span>
        <span className="global-value">{formatPercent(global)}</span>
        <span className="global-meta">
          {tests} quiz · {words} mots
        </span>
      </div>
    </header>
  );
}
