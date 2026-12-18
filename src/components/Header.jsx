import { Link } from 'react-router-dom';
import { useStats } from '../context/StatsContext.jsx';
import { formatGermanDate } from '../domain/dates.js';
import { formatPercent } from '../domain/stats.js';

export default function Header() {
  const { global, tests, words } = useStats();

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="logo">itsa</Link>
        <span className="today">{formatGermanDate()}</span>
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
