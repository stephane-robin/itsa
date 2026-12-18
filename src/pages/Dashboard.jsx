import { Link } from 'react-router-dom';
import PhraseDuJour from '../components/PhraseDuJour.jsx';
import WordForm from '../components/WordForm.jsx';
import { useStats } from '../context/StatsContext.jsx';
import { QUIZ_SIZE, REVISION_SIZE } from '../domain/quiz.js';
import { formatGermanDate } from '../domain/dates.js';
import WordLookup from '../components/WordLookup.jsx';

export default function Dashboard() {
  const { words } = useStats();
  const empty = words === 0;

  return (
    <main className="page dashboard">
      <div>
        <p className="today">{formatGermanDate()}</p>
      </div>
      <PhraseDuJour />
      <WordForm />
      <WordLookup />
      <div className="center">
        <img src="/interrogation2.png" alt="point d'interrogation" className="image" />
      </div>
      <section className="actions">
        <Link to="/quiz" className={`big-button quiz ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-title">Quiz</span>
          <span className="big-sub">{QUIZ_SIZE} Wörter zum Übersetzen</span>
        </Link>
        <Link to="/revision" className={`big-button revision ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-title">Wiederholung</span>
          <span className="big-sub">{REVISION_SIZE} Wörter zum Umdrehen</span>
        </Link>
      </section>
      {empty && <p className="muted center">Ajoute ton premier mot pour débloquer le quiz et la révision.</p>}
    </main>
  );
}
