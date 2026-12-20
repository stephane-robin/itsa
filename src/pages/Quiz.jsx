import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { saveResult } from '../services/resultsService.js';
import { pickRandom, percentage, QUIZ_SIZE } from '../domain/quiz.js';
import { isCorrect } from '../domain/answer.js';
import { formatPercent } from '../domain/stats.js';
import { useStats } from '../context/StatsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import GenderPill from '../components/GenderPill.jsx';

export default function Quiz() {
  const { refresh, global } = useStats();
  const { user } = useAuth();
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [answers, setAnswers] = useState([]); // { word, given, ok }
  const [feedback, setFeedback] = useState(null); // réponse de la question en cours
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const nextRef = useRef(null);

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
      setQuestions(pickRandom(words, QUIZ_SIZE));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    start();
  }, []);

  useEffect(() => {
    if (feedback) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [feedback, index, questions]);

  function submitAnswer(e) {
    e.preventDefault();
    if (feedback) return;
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
    if (!user) return; // non connecté : le quiz se joue, mais le score n'est pas enregistré
    const correct = answers.filter((a) => a.ok).length;
    try {
      await saveResult(correct, answers.length);
      refresh();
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
          <h2 className="card-title">Ergebnis</h2>
          <p className={`score ${score >= 80 ? 'good' : score >= 50 ? 'mid' : 'low'}`}>{formatPercent(score)}</p>
          <p className="muted">
            {correct} richtige Antworten von {answers.length}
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
                  <GenderPill word={word} size="sm" />
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="row">
          <button className="button" onClick={start}>Neues Quiz</button>
          <Link to="/" className="button">Dashboard</Link>
        </div>
      </main>
    );
  }

  const word = questions[index];
  const progress = ((index + (feedback ? 1 : 0)) / questions.length) * 100;

  return (
    <main className="page quiz">
      <div className="progress" aria-label={`Question ${index + 1} sur ${questions.length}`}>
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="muted">
        Question {index + 1} / {questions.length} · {answers.filter((a) => a.ok).length} correcte(s)
      </p>
      <div className="center">
        <img src="/interrogation3.png" alt="point d'interrogation" className="image" />
      </div>
      <section className="card quiz-card">
        <p className="quiz-fr">{word.french}</p>
        <form onSubmit={submitAnswer} className="quiz-form">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={word.article ? '???' : '???'}
            disabled={Boolean(feedback)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            lang="de"
          />
          {!feedback && (
            <button type="submit" className="button">Valider</button>
          )}
        </form>
        {feedback && (
          <div className={`feedback ${feedback.ok ? 'ok' : 'ko'}`}>
            <span>{feedback.ok ? '✓ Richtig !' : '✗ Falsch'}</span>
            <GenderPill word={word} />
            <button ref={nextRef} className="button" onClick={next}>
              {index + 1 < questions.length ? 'Suivant' : 'Voir le résultat'}
            </button>
          </div>
        )}
      </section>
      <Link to="/" className="link-button">Aufgeben</Link>
    </main>
  );
}
