import { Link } from 'react-router-dom';
import PhraseDuJour from '../components/PhraseDuJour.jsx';
import WordForm from '../components/WordForm.jsx';
import { useStats } from '../context/StatsContext.jsx';
import { QUIZ_SIZE, REVISION_SIZE } from '../domain/quiz.js';
import { formatGermanDate } from '../domain/dates.js';
import WordLookup from '../components/WordLookup.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { words } = useStats();
  const { user } = useAuth();
  const empty = words === 0;
  const nom = "Stefan";

  return (
    <main className="page dashboard">
      <div>
        <p className="today">{formatGermanDate()}</p>
        <p className="center">Hallo {user && ` ${nom}`}</p>
      </div>
      <PhraseDuJour />
      <WordForm />
      <WordLookup />
      <div className="center">
        <img src="/interrogation3.png" alt="point d'interrogation" className="image" />
      </div>
      <section className="actions">
  <Link to="/quiz" className={`big-button quiz ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
    <img src="/imgQuiz2.jpg" alt="" className="big-image" />
    <span className="big-body">
      <span className="big-title">Quiz</span>
      <span className="big-sub">{QUIZ_SIZE} Wörter zum Übersetzen</span>
    </span>
  </Link>
  <Link to="/revision" className={`big-button revision ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
    <img src="/imgRevision.png" alt="" className="big-image" />
    <span className="big-body">
      <span className="big-title">Wiederholung</span>
      <span className="big-sub">{REVISION_SIZE} Wörter zum Umdrehen</span>
    </span>
  </Link>
</section>
      {empty && <p className="muted center">Ajoute ton premier mot pour débloquer le quiz et la révision.</p>}
    </main>
  );
}
