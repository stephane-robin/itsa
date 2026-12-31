import { Link } from 'react-router-dom';
import PhraseDuJour from '../components/PhraseDuJour.jsx';
import WordForm from '../components/WordForm.jsx';
import { useStats } from '../context/StatsContext.jsx';
import { QUIZ_SIZE, REVISION_SIZE } from '../domain/quiz.js';
import { formatGermanDate } from '../domain/dates.js';
import { useAuth } from '../context/AuthContext.jsx';
import FlagBrush from '../components/FlagBrush.jsx';
import WeekFlames from '../components/WeekFlames.jsx';
import BerlinCard from '../components/BerlinCard.jsx';

export default function Dashboard() {
  const { words } = useStats();
  const { user } = useAuth();
  const empty = words === 0;
  const nom = "Stefan";

  return (
    <main className="page dashboard">
      <div>
        <p className="center">{formatGermanDate()}</p>
        <div className="bonjour">
          <p>Hallo {user && ` ${nom}`}</p>
          <img src="/lunettes.webp" alt="lunettes" className="image" />
        </div>
        
      </div>
      <PhraseDuJour />
       <WeekFlames />
      <section className="actions">
        {/* RELIER */}
        <Link to="/training" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz1.webp" alt="entrainement" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Relier</span>
            <span className="big-sub">{REVISION_SIZE} Wörter zum Verbinden</span>
            <span className="big-sub"><i>{REVISION_SIZE} mots à relier</i></span>
          </span>
        </Link>
        {/* GENRES */}
        <Link to="/genres" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz2.webp" alt="quiz" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Genres</span>
            <span className="big-sub">{QUIZ_SIZE} Geschlechter zu finden</span>
            <span className="big-sub"><i>{REVISION_SIZE} genres à trouver</i></span>
          </span>
        </Link>
        {/* COMPLETER */}
        <Link to="/ausfuellen" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz3.webp" alt="quiz" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Compléter</span>
            <span className="big-sub">{QUIZ_SIZE} Wörter zum Ausfüllen</span>
            <span className="big-sub"><i>{REVISION_SIZE} mots à compléter</i></span>
          </span>
        </Link>
        {/* REVISION */}
        <Link to="/revision" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz4.webp" alt="révision" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Réviser</span>
            <span className="big-sub">{REVISION_SIZE} Wörter zum Umdrehen</span>
            <span className="big-sub"><i>{REVISION_SIZE} mots à retourner</i></span>
          </span>
        </Link>
        {/* CROISES */}
        <Link to="/croises" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz5.webp" alt="révision" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Mots croisés</span>
            <span className="big-sub">10 Kreuzworträtsel zum Lösen.</span>
            <span className="big-sub"><i>10 mots croisés à trouver</i></span>
          </span>
        </Link>
        {/* MA LISTE */}
        <Link to="/selection" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz6.webp" alt="révision" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Ma liste</span>
            <span className="big-sub">Meine Wortsammlung.</span>
            <span className="big-sub"><i>Ma sélection de mots.</i></span>
          </span>
        </Link>
        {/* QUIZ */}
        <Link to="/quiz" className={`big-button ${empty ? 'disabled' : ''}`} aria-disabled={empty}>
          <span className="big-media">
            <img src="/imgQuiz7.webp" alt="quiz" className="big-image" />
          </span>
          <span className="big-body">
            <span className="big-title">Quiz</span>
            <span className="big-sub">{QUIZ_SIZE} Wörter zum Übersetzen</span>
            <span className="big-sub"><i>{REVISION_SIZE} mots à traduire</i></span>
          </span>
        </Link>
      </section>
      <div className="brush-wrap">
        <FlagBrush />
        <WordForm />
      </div>      
      <BerlinCard />
      {empty && <p className="muted center">Ajoute ton premier mot pour débloquer le quiz et la révision.</p>}
    </main>
  );
}
