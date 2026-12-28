import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { pickNouns, isRightArticle, ARTICLES } from '../domain/genres.js';
import { percentage } from '../domain/quiz.js';
import { formatPercent } from '../domain/stats.js';
import { useGems } from '../context/GemsContext.jsx';
import { correctAnswerGems } from '../domain/gems.js';
import GenderPill from '../components/GenderPill.jsx';

const ARTICLE_COLOR = { der: 'red', die: 'yellow', das: 'black' };

export default function Genres() {
  const { finishActivity } = useGems();
  const [nouns, setNouns] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // { word, given, ok }
  const [feedback, setFeedback] = useState(null); // réponse à la question en cours
  const [error, setError] = useState(null);
  const nextRef = useRef(null);
  const rewarded = useRef(false);

  async function start() {
    setNouns(null);
    setError(null);
    setIndex(0);
    setAnswers([]);
    setFeedback(null);
    rewarded.current = false;
    try {
      setNouns(pickNouns(await listWords()));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    start();
  }, []);

  const finished = Boolean(nouns) && nouns.length > 0 && answers.length === nouns.length && !feedback;
  const correct = answers.filter((a) => a.ok).length;

  // Fin de série : autant de gems que de bonnes réponses (une seule fois par série)
  useEffect(() => {
    if (!finished || rewarded.current) return;
    rewarded.current = true;
    finishActivity({ activity: 'genres', gems: correctAnswerGems(correct) });
  }, [finished, correct, finishActivity]);

  // Réponse affichée : le focus va sur "Nächste" (Entrée = nom suivant)
  useEffect(() => {
    if (feedback) nextRef.current?.focus();
  }, [feedback]);

  function choose(article) {
    if (feedback) return;
    const word = nouns[index];
    const result = { word, given: article, ok: isRightArticle(word, article) };
    setFeedback(result);
    setAnswers((a) => [...a, result]);
  }

  function next() {
    if (!feedback) return;
    setFeedback(null);
    if (index + 1 < nouns.length) setIndex(index + 1);
  }

  const buttons = (
    <div className="row row-center">
      <button className="button" onClick={start}>Neue Reihe</button>
      <Link to="/" className="button">Dashboard</Link>
    </div>
  );

  if (error) return <main className="page"><p className="error">{error}</p>{buttons}</main>;
  if (!nouns) return <main className="page"><p className="muted">Chargement…</p></main>;
  if (nouns.length === 0)
    return (
      <main className="page">
        <p className="muted">Aucun nom avec der, die ou das dans le dictionnaire pour l'instant.</p>
        {buttons}
      </main>
    );

  if (finished) {
    const score = percentage(correct, answers.length);
    const mistakes = answers.filter((a) => !a.ok);
    return (
      <main className="page genres-result">
        <section className="center">
          <h2 className="card-title">Ergebnis</h2>
          <p className={`score ${score >= 80 ? 'good' : score >= 50 ? 'mid' : 'low'}`}>{formatPercent(score)}</p>
          <p className="muted">
            {correct} richtige Antworten von {answers.length} · +{correct} 💎
          </p>
        </section>
        {mistakes.length > 0 && (
          <section className="card">
            <h2 className="card-title">Noch einmal ansehen</h2>
            <ul className="mistakes">
              {mistakes.map(({ word, given }) => (
                <li key={word.id}>
                  <span>{word.french}</span>
                  <span className="given">{given} {word.german}</span>
                  <GenderPill word={word} size="sm" />
                </li>
              ))}
            </ul>
          </section>
        )}
        {buttons}
      </main>
    );
  }

  const word = nouns[index];
  const progress = ((index + (feedback ? 1 : 0)) / nouns.length) * 100;

  return (
    <main className="page genres">
      <div>
        <h2 className="card-title center ligne">Genres</h2>
        <p className="muted center">Bestimme das Geschlecht jedes Wortes.</p>
        <p className="muted center"><i>Trouve le genre de chacun des mots.</i></p>
        <div className="lunettes">
          <img src="/lunettes.webp" alt="entrainement" className="image" />
        </div>
      </div>
      
      <section className="genres-card">
        <div className="quiz-head">
          <p className="genres-word" lang="de">
            {feedback ? <GenderPill word={word} /> : word.german}
          </p>
          <p className="muted">{word.french}</p>
        </div>

        <div className="article-buttons">
          {ARTICLES.map((article) => (
            <button
              key={article}
              type="button"
              className={`article-button article-${ARTICLE_COLOR[article]} ${feedback?.given === article ? 'chosen' : ''}`}
              onClick={() => choose(article)}
              disabled={Boolean(feedback)}
            >
              {article}
            </button>
          ))}
        </div>

        {/* zone toujours présente : la page ne saute pas quand la réponse s'affiche */}
        <div className={`feedback ${feedback ? (feedback.ok ? 'ok' : 'ko') : ''}`} aria-live="polite">
          {feedback && <span>{feedback.ok ? '✓ Réponse correcte !' : '✗ Réponse fausse'}</span>}
          <button ref={nextRef} type="button" className="button" onClick={next} disabled={!feedback}>
            Suivant
          </button>
        </div>
      </section>
        
      <div className="progress" aria-label={`Frage ${index + 1} von ${nouns.length}`}>
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="muted">
        Question {index + 1} / {nouns.length} · {correct} réponse(s) correcte(s)
      </p>
      <div className="center">
        <Link to="/" className="button">Dashboard</Link>
      </div>
    </main>
  );
}
