import { Link } from 'react-router-dom';
import PhraseDuJour from '../components/PhraseDuJour.jsx';
import WordForm from '../components/WordForm.jsx';
import { useStats } from '../context/StatsContext.jsx';
import { QUIZ_SIZE, REVISION_SIZE } from '../domain/quiz.js';

export default function Dashboard() {
  const { words } = useStats();
  const empty = words === 0;

  return (
    <main className="page dashboard">
      <PhraseDuJour />
      <WordForm />
      <section className="actions">
        <Link to="/quiz" className={`big-button quiz ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-title">Quiz</span>
          <span className="big-sub">{QUIZ_SIZE} mots à traduire</span>
        </Link>
        <Link to="/revision" className={`big-button revision ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-title">Révision</span>
          <span className="big-sub">{REVISION_SIZE} mots à retourner</span>
        </Link>
      </section>
      {empty && <p className="muted center">Ajoute ton premier mot pour débloquer le quiz et la révision.</p>}
    </main>
  );
}
