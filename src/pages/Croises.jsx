import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { buildCrossword, isCrosswordAnswer, CROSSWORD_GEMS } from '../domain/crossword.js';
import { useGems } from '../context/GemsContext.jsx';

const ARROW = { across: '→', down: '↓' };

/**
 * Mots croisés : 10 mots allemands dont les grilles s'entrecroisent.
 * Le mot français sert de définition. On choisit une grille (clic sur la flèche
 * ou sur une case), puis on tape le mot allemand dans le champ.
 */
export default function Croises() {
  const { finishActivity } = useGems();
  const [grid, setGrid] = useState(null);
  const [found, setFound] = useState(new Set()); // ids des mots trouvés
  const [selected, setSelected] = useState(null); // id du mot sélectionné
  const [input, setInput] = useState('');
  const [wrong, setWrong] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const rewarded = useRef(false);

  async function load() {
    setGrid(null);
    setError(null);
    setFound(new Set());
    setInput('');
    setWrong(false);
    rewarded.current = false;
    try {
      const g = buildCrossword(await listWords());
      setGrid(g);
      setSelected(g.entries[0]?.id ?? null);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // case -> lettre et mots qui passent par cette case
  const cells = useMemo(() => {
    const map = new Map();
    for (const e of grid?.entries ?? []) {
      e.cells.forEach((k, i) => {
        if (!map.has(k)) map.set(k, { letter: e.answer[i], entries: [], number: null });
        map.get(k).entries.push(e.id);
        if (i === 0) map.get(k).number = e.number;
      });
    }
    return map;
  }, [grid]);

  const entries = grid?.entries ?? [];
  const current = entries.find((e) => e.id === selected);
  const finished = entries.length > 0 && found.size === entries.length;

  // Grille complète : 10 gems (une seule fois par grille)
  useEffect(() => {
    if (!finished || rewarded.current) return;
    rewarded.current = true;
    finishActivity({ activity: 'crossword', gems: CROSSWORD_GEMS });
  }, [finished, finishActivity]);

  function select(id) {
    setSelected(id);
    setWrong(false);
    setInput('');
    inputRef.current?.focus();
  }

  /** Clic sur une case : sélectionne son mot ; au croisement, alterne entre les deux mots. */
  function clickCell(k) {
    const ids = cells.get(k).entries;
    const open = ids.filter((id) => !found.has(id));
    const choices = open.length ? open : ids;
    const next = choices.includes(selected) && choices.length > 1
      ? choices[(choices.indexOf(selected) + 1) % choices.length]
      : choices[0];
    select(next);
  }

  function submit(e) {
    e.preventDefault();
    if (!current || found.has(current.id) || !input.trim()) return;
    if (!isCrosswordAnswer(input, current)) {
      setWrong(true);
      return;
    }
    const nextFound = new Set(found).add(current.id);
    setFound(nextFound);
    setInput('');
    setWrong(false);
    // on passe au mot suivant encore à trouver
    const next = entries.find((en) => !nextFound.has(en.id) && en.number > current.number)
      ?? entries.find((en) => !nextFound.has(en.id));
    if (next) select(next.id);
    else setSelected(null);
  }

  const buttons = (
    <div className="row row-center">
      <button className="button" onClick={load}>Nouvelle grille</button>
      <Link to="/" className="button">Arrêter</Link>
    </div>
  );

  if (error) return <main className="page"><p className="error">{error}</p>{buttons}</main>;
  if (!grid) return <main className="page"><p className="muted">Chargement…</p></main>;
  if (entries.length === 0)
    return <main className="page"><p className="muted">Pas assez de mots pour construire une grille.</p>{buttons}</main>;

  const progress = (found.size / entries.length) * 100;
  const activeCells = new Set(current && !finished ? current.cells : []);
  const foundCells = new Set(entries.filter((e) => found.has(e.id)).flatMap((e) => e.cells));

  return (
    <main className="page croises">
      <div>
        <h2 className="card-title center ligne">Mots croisés</h2>
        <p className="center">Trouve les mots croisés allemands à partir de leur traduction française.</p>
        <p className="center">Attention, tant que tu ne trouves pas, la solution n'est pas validée.</p>
        <div className="lunettes">
          <img src="/lunettes.webp" alt="entrainement" className="image" />
        </div>
      </div>

      {/* la grille : uniquement les cases des mots, sans cases noires */}
      <div className="cw-grid" style={{ '--cols': grid.cols, '--rows': grid.rows }}>
        {[...cells].map(([k, cell]) => {
          const [r, c] = k.split(',').map(Number);
          const isFound = foundCells.has(k);
          return (
            <button
              key={k}
              type="button"
              className={`cw-cell ${activeCells.has(k) ? 'active' : ''} ${isFound ? 'found' : ''}`}
              style={{ gridRow: r + 1, gridColumn: c + 1 }}
              onClick={() => clickCell(k)}
              aria-label={isFound ? cell.letter : 'case vide'}
              tabIndex={-1}
            >
              {cell.number && <span className="cw-number">{cell.number}</span>}
              {isFound ? cell.letter : ''}
            </button>
          );
        })}
      </div>

      {/* saisie du mot sélectionné */}
      {!finished && current && (
        <form className="cw-answer" onSubmit={submit}>
          <p className="cw-current">
            <span className="cw-clue-tag">{current.number} {ARROW[current.direction]}</span>
            {current.word.french}
            <span className="muted"> · {current.answer.length} lettres</span>
          </p>
          <div className="quiz-head">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setWrong(false);
              }}
              placeholder="Mot allemand (sans article)"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
              lang="de"
              className={wrong ? 'cw-wrong' : ''}
            />
            <button type="submit" className="button">OK</button>
          </div>
          <p className={`feedback ${wrong ? 'ko' : ''}`} aria-live="polite">{wrong ? '✗ Falsch' : ''}</p>
        </form>
      )}

      {finished && <p className="center match-done">✓ Fertig! Alle Wörter gefunden. +{CROSSWORD_GEMS} 💎</p>}

      {/* les "définitions" : le mot français, avec la flèche du sens */}
      <div className="cw-clues">
        {['across', 'down'].map((direction) => (
          <section key={direction}>
            <h2 className="card-title">{direction === 'across' ? 'Horizontalement →' : 'Verticalement ↓'}</h2>
            <ul>
              {entries.filter((e) => e.direction === direction).map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    className={`cw-clue ${e.id === selected && !finished ? 'selected' : ''} ${found.has(e.id) ? 'found' : ''}`}
                    onClick={() => !found.has(e.id) && select(e.id)}
                    disabled={found.has(e.id)}
                  >
                    <span className="cw-clue-tag">{e.number} {ARROW[e.direction]}</span>
                    {e.word.french}
                    {found.has(e.id) && <span className="cw-solution"> · {e.word.german}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      
      <div className="progress" aria-label={`${found.size} von ${entries.length} Wörtern gefunden`}>
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="muted">
        {found.size} / {entries.length} mots trouvés
      </p>
      {buttons}
    </main>
  );
}
