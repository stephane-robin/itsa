import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { saveResult } from '../services/resultsService.js';
import { pickRandom, percentage, QUIZ_SIZE } from '../domain/quiz.js';
import { isCorrect } from '../domain/answer.js';
import { formatPercent } from '../domain/stats.js';
import { useStats } from '../context/StatsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useGems } from '../context/GemsContext.jsx';
import { quizGems } from '../domain/gems.js';
import GenderPill from '../components/GenderPill.jsx';
import { celebrationFor } from '../domain/celebration.js';
import { launchConfetti, launchFireworks } from '../components/celebrate.js';
import { useWordSelection } from '../hooks/useWordSelection.js';

/** Étoile ☆ / ★ : ajoute le mot à "Ma sélection" (ou l'en retire). */
function StarButton({ word, selected, onToggle }) {
  return (
    <button
      type="button"
      className={`quiz-star ${selected ? 'on' : ''}`}
      onClick={() => onToggle(word)}
      aria-pressed={selected}
      title={selected ? 'Dans ma sélection' : 'Ajouter à ma sélection'}
    >
      {selected ? '★ Dans ma sélection' : '☆ À revoir'}
    </button>
  );
}

export default function Quiz() {
  const { refresh, global } = useStats();
  const { user } = useAuth();
  const { finishActivity } = useGems();
  const { isSelected, toggle, reset, canEdit } = useWordSelection();
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [answers, setAnswers] = useState([]); // { word, given, ok }
  const [feedback, setFeedback] = useState(null); // réponse de la question en cours
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const buttonRef = useRef(null);

  async function start() {
    setError(null);
    setQuestions(null);
    setIndex(0);
    setAnswers([]);
    setFeedback(null);
    setFinished(false);
    setInput('');
    try {
      const words = await listWords();
      reset(words);
      setQuestions(pickRandom(words, QUIZ_SIZE));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    start();
  }, []);

  // Fin du quiz : confettis (>= 60 %) ou feu d'artifice (> 80 %)
  useEffect(() => {
    if (!finished || answers.length === 0) return;
    const correct = answers.filter((a) => a.ok).length;
    const kind = celebrationFor(percentage(correct, answers.length));
    if (kind === 'fireworks') return launchFireworks();
    if (kind === 'confetti') return launchConfetti();
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  // Réponse affichée : le focus va sur "Nächste" (Entrée = question suivante).
  // Nouvelle question : le focus revient dans le champ de saisie.
  useEffect(() => {
    if (feedback) buttonRef.current?.focus();
    else inputRef.current?.focus();
  }, [feedback, index, questions]);

  /**
   * Un seul bouton "Nächste", deux rôles :
   * 1er clic -> valide la réponse ; 2e clic -> passe à la question suivante.
   */
  function handleSubmit(e) {
    e.preventDefault();
    if (finished) return;
    if (feedback) {
      next();
      return;
    }
    const word = questions[index];
    const result = { word, given: input.trim(), ok: isCorrect(input, word) };
    setFeedback(result);
    setAnswers((a) => [...a, result]);
  }

  async function next() {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setInput('');
      setFeedback(null);
      return;
    }
    setFinished(true);
    const correct = answers.filter((a) => a.ok).length;
    if (!user) {
      // non connecté : gems et flamme annoncés par un toast, rien n'est enregistré
      finishActivity({ activity: 'quiz', gems: quizGems(correct) });
      return;
    }
    try {
      const saved = await saveResult(correct, answers.length);
      refresh();
      finishActivity({ activity: 'quiz', gems: quizGems(correct), key: `quiz:${saved.id}` });
    } catch (e) {
      setError(`Le résultat n'a pas pu être enregistré : ${e.message}`);
    }
  }

  if (error && !questions) return <main className="page"><p className="error">{error}</p></main>;
  if (!questions) return <main className="page"><p className="muted">Préparation du quiz…</p></main>;
  if (questions.length === 0)
    return (
      <main className="page">
        <p>Aucun mot dans le dictionnaire pour l'instant.</p>
        <Link to="/" className="button">Retour</Link>
      </main>
    );

  if (finished) {
    const correct = answers.filter((a) => a.ok).length;
    const score = percentage(correct, answers.length);
    const mistakes = answers.filter((a) => !a.ok);
    return (
      <main className="page quiz-result">
        <section className="center">
          <h2 className="card-title">Résultats</h2>
          <p className={`score ${score >= 80 ? 'good' : score >= 60 ? 'mid' : 'low'}`}>{formatPercent(score)}</p>
          <p className="muted">
            {correct} réponses justes sur {answers.length}
          </p>
          {!user && <p className="muted">Score non enregistré : tu n'es pas connecté.</p>}
          {error && <p className="error">{error}</p>}
        </section>
        {mistakes.length > 0 && (
          <section className="card">
            <h2 className="card-title">Noch einmal ansehen</h2>
            <ul className="mistakes">
              {mistakes.map(({ word, given }) => (
                <li key={word.id}>
                  <span>{word.french}</span>
                  <span className="given">{given || '(vide)'}</span>
                  <GenderPill word={word} size="m" />
                  {canEdit && <StarButton word={word} selected={isSelected(word.id)} onToggle={toggle} />}
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="row row-center">
          <button className="button" onClick={start}>Nouveau Quiz</button>
          <Link to="/" className="button">Accueil</Link>
        </div>
      </main>
    );
  }

  const word = questions[index];
  const progress = ((index + (feedback ? 1 : 0)) / questions.length) * 100;

  return (
    <main className="page quiz">
      <div className="center">
        <img src="/interrogation3.png" alt="point d'interrogation" className="image" />
      </div>

      {/* question */}
      <section className="quiz-card">
        <form onSubmit={handleSubmit} className="quiz-answer">  
          <div className="feedback"> 
            <p className="quiz-fr">{word.french}</p>  
            {feedback && (<GenderPill word={word} />)}
          </div>
          <div className="quiz-head">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="???"
            disabled={Boolean(feedback)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            lang="de"
          />
          <button ref={buttonRef} type="submit" className="button">OK</button>
          </div>
        </form>

        {/* zone toujours presente : la page ne saute pas quand la reponse s'affiche */}
        <div className={`feedback ${feedback ? (feedback.ok ? 'ok' : 'ko') : ''}`} aria-live="polite">
          {feedback && (
            <div className="feedback-row">
              <span>{feedback.ok ? '✓ Réponse juste' : '✗ Réponse fausse'}</span>
              {canEdit && (
                <StarButton
                  word={word}
                  selected={isSelected(word.id)}
                  onToggle={(w) => {
                    toggle(w);
                    buttonRef.current?.focus(); // OK passe a la question suivante
                  }}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* barre de progression */}
      <div className="progress" aria-label={`Question ${index + 1} sur ${questions.length}`}>
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="muted">
        Question {index + 1} / {questions.length} · {answers.filter((a) => a.ok).length} réponse(s) juste(s)
      </p>
      
      <div className="center">
        <Link to="/" className="button">Arrêter</Link>
      </div>
    </main>
  );
}