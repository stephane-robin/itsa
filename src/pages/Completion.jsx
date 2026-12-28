import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { buildCompletion, isCompleted, MIN_LETTERS, GAP } from '../domain/completion.js';
import { percentage } from '../domain/quiz.js';
import { formatPercent } from '../domain/stats.js';
import GenderPill from '../components/GenderPill.jsx';
import { useGems } from '../context/GemsContext.jsx';
import { correctAnswerGems } from '../domain/gems.js';

/**
 * "Ausfüllen" : sur le modèle du quiz, le mot français est affiché et le mot
 * allemand apparaît dans le champ avec des lettres manquantes (en placeholder).
 * Pas de gems pour l'instant (barème à harmoniser sur tout le site).
 */
/** Le mot à trous en cases : une case par lettre, vide pour une lettre manquante. */
function PatternCells({ article, pattern }) {
  return (
    <p className="completion-pattern" lang="de" aria-label={`Modèle : ${article ? `${article} ` : ''}${pattern}`}>
      {article && <span className="slot-article">{article}</span>}
      <span className="slots" style={{ '--n': [...pattern].length }}>
        {[...pattern].map((ch, i) =>
          ch === GAP ? (
            <span key={i} className="slot empty" />
          ) : ch === ' ' ? (
            <span key={i} className="slot space" />
          ) : (
            <span key={i} className="slot">{ch}</span>
          ),
        )}
      </span>
    </p>
  );
}

export default function Completion() {
  const { finishActivity } = useGems();
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [answers, setAnswers] = useState([]); // { word, given, ok }
  const [feedback, setFeedback] = useState(null);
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
      setQuestions(buildCompletion(await listWords()));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    start();
  }, []);

  // Réponse affichée : focus sur "Nächste" ; nouvelle question : focus dans le champ
  useEffect(() => {
    if (feedback) buttonRef.current?.focus();
    else inputRef.current?.focus();
  }, [feedback, index, questions]);

  /** Un seul bouton "Nächste" : 1er clic = valider, 2e clic = question suivante. */
  function handleSubmit(e) {
    e.preventDefault();
    if (finished) return;
    if (feedback) {
      if (index + 1 < questions.length) {
        setIndex(index + 1);
        setInput('');
        setFeedback(null);
      } else {
        setFinished(true);
        // fin de l'activité : 1 gem par bonne réponse
        finishActivity({ activity: 'completion', gems: correctAnswerGems(answers.filter((a) => a.ok).length) });
      }
      return;
    }
    const { word } = questions[index];
    const result = { word, given: input.trim(), ok: isCompleted(input, word) };
    setFeedback(result);
    setAnswers((a) => [...a, result]);
  }

  const buttons = (
    <div className="row row-center">
      <button className="button" onClick={start}>Neue Reihe</button>
      <Link to="/" className="button">Dashboard</Link>
    </div>
  );

  if (error) return <main className="page"><p className="error">{error}</p>{buttons}</main>;
  if (!questions) return <main className="page"><p className="muted">Chargement…</p></main>;
  if (questions.length === 0)
    return (
      <main className="page">
        <p className="muted">Aucun mot allemand d'au moins {MIN_LETTERS} lettres dans le dictionnaire pour l'instant.</p>
        {buttons}
      </main>
    );

  if (finished) {
    const correct = answers.filter((a) => a.ok).length;
    const score = percentage(correct, answers.length);
    const mistakes = answers.filter((a) => !a.ok);
    return (
      <main className="page completion-result">
        <section className="center">
          <h2 className="card-title">Ergebnis</h2>
          <p className={`score ${score >= 80 ? 'good' : score >= 60 ? 'mid' : 'low'}`}>{formatPercent(score)}</p>
          <p className="muted">{correct} richtige Antworten von {answers.length}</p>
        </section>
        {mistakes.length > 0 && (
          <section className="card">
            <h2 className="card-title">Noch einmal ansehen</h2>
            <ul className="mistakes">
              {mistakes.map(({ word, given }) => (
                <li key={word.id}>
                  <span>{word.french}</span>
                  <span className="given">{given || '(vide)'}</span>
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

  const { word, pattern } = questions[index];
  const progress = ((index + (feedback ? 1 : 0)) / questions.length) * 100;
  const hint = word.article ? `${word.article} ${pattern}` : pattern;

  return (
    <main className="page completion">
      <div>
        <h2 className="card-title center ligne">Compléter</h2>
        <p className="muted center">Ergänze die Wörter.</p>
        <p className="muted center"><i>Complète les mots.</i></p>
        <div className="lunettes">
          <img src="/lunettes.webp" alt="entrainement" className="image" />
        </div>
      </div>
      
      <section className="quiz-card">
        <form onSubmit={handleSubmit} className="quiz-answer">
          <p className="quiz-fr">{word.french}</p>
          {/* le modèle reste visible pendant la saisie (le placeholder, lui, disparaît) */}
          <PatternCells article={word.article} pattern={pattern} />
          <div className="quiz-head">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={hint}
              disabled={Boolean(feedback)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
              lang="de"
            />
            <button ref={buttonRef} type="submit" className="button">Suivant</button>
          </div>
        </form>
        <div className={`feedback ${feedback ? (feedback.ok ? 'ok' : 'ko') : ''}`} aria-live="polite">
          {feedback && (
            <div className="feedback-row">
              <GenderPill word={word} />
              <span>{feedback.ok ? '✓ Richtig !' : '✗ Falsch'}</span>
            </div>
          )}
        </div>
      </section>
      <div className="progress" aria-label={`Frage ${index + 1} von ${questions.length}`}>
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="muted">
        Question {index + 1} / {questions.length} · {answers.filter((a) => a.ok).length} réponse(s) correcte(s)
      </p>
      <div className="center">
        <Link to="/" className="button">Dashboard</Link>
      </div>
    </main>
  );
}
