import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWords } from '../services/wordsService.js';
import { buildRounds, isMatch } from '../domain/training.js';
import { formatGerman } from '../domain/gender.js';
import GenderPill from '../components/GenderPill.jsx';
import { useGems } from '../context/GemsContext.jsx';
import { trainingGems } from '../domain/gems.js';

const NEXT_ROUND_DELAY = 1200; // pause avant la manche suivante (ms)

export default function Training() {
  const [rounds, setRounds] = useState(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState(null); // { side: 'fr' | 'de', id }
  const [matched, setMatched] = useState({ fr: new Set(), de: new Set() });
  const [wrong, setWrong] = useState(null); // { fr: id, de: id } : paire rouge en attente
  const [mistakes, setMistakes] = useState(0);
  const { finishActivity } = useGems();
  const rewarded = useRef(false);
  const [error, setError] = useState(null);

  async function load() {
    setRounds(null);
    setError(null);
    setRoundIndex(0);
    setMistakes(0);
    rewarded.current = false;
    resetRound();
    try {
      setRounds(buildRounds(await listWords()));
    } catch (e) {
      setError(e.message);
    }
  }

  function resetRound() {
    setSelected(null);
    setWrong(null);
    setMatched({ fr: new Set(), de: new Set() });
  }

  useEffect(() => {
    load();
  }, []);

  const round = rounds?.[roundIndex];
  const roundDone = Boolean(round) && matched.fr.size === round.french.length;
  const isLastRound = rounds && roundIndex === rounds.length - 1;
  const finished = roundDone && isLastRound;

  // Fin de l'activité : 5 gems par tour, moins le nombre d'erreurs (une seule fois par série)
  useEffect(() => {
    if (!finished || rewarded.current) return;
    rewarded.current = true;
    finishActivity({ activity: 'training', gems: trainingGems(rounds.length, mistakes) });
  }, [finished, rounds, mistakes, finishActivity]);

  // Manche terminée : on passe automatiquement à la suivante
  useEffect(() => {
    if (!roundDone || isLastRound) return;
    const timer = setTimeout(() => {
      setRoundIndex((i) => i + 1);
      resetRound();
    }, NEXT_ROUND_DELAY);
    return () => clearTimeout(timer);
  }, [roundDone, isLastRound]);

  function handleClick(side, word) {
    if (matched[side].has(word.id)) return; // carte déjà associée : elle ne joue plus

    // Carte rouge : un clic enlève le rouge de la paire, les deux cartes redeviennent jouables
    if (wrong && wrong[side] === word.id) {
      setWrong(null);
      return;
    }

    // Aucune sélection : on sélectionne
    if (!selected) {
      setSelected({ side, id: word.id });
      return;
    }
    // Même carte : on désélectionne
    if (selected.side === side && selected.id === word.id) {
      setSelected(null);
      return;
    }
    // Même colonne : la sélection passe sur la nouvelle carte
    if (selected.side === side) {
      setSelected({ side, id: word.id });
      return;
    }

    // Deux colonnes différentes : on teste l'association
    const fr = side === 'fr' ? word : round.french.find((w) => w.id === selected.id);
    const de = side === 'de' ? word : round.german.find((w) => w.id === selected.id);
    setSelected(null);
    if (isMatch(fr, de)) {
      setMatched((m) => ({ fr: new Set(m.fr).add(fr.id), de: new Set(m.de).add(de.id) }));
    } else {
      setWrong({ fr: fr.id, de: de.id });
      setMistakes((n) => n + 1);
    }
  }

  function stateOf(side, id) {
    if (matched[side].has(id)) return 'correct';
    if (wrong?.[side] === id) return 'wrong';
    if (selected?.side === side && selected.id === id) return 'selected';
    return '';
  }

  function renderCell(side, word) {
    const state = stateOf(side, word.id);
    return (
      <button
        key={`${side}-${word.id}`}
        type="button"
        className={`match-cell ${state}`}
        onClick={() => handleClick(side, word)}
        aria-pressed={state === 'selected'}
        disabled={state === 'correct'}
        lang={side === 'de' ? 'de' : 'fr'}
      >
        {side === 'fr' ? word.french : state === 'correct' ? <GenderPill word={word} size="sm" /> : formatGerman(word)}
      </button>
    );
  }

  return (
    <main className="page training">
      <div>
        <h2 className="card-title center ligne">Relier</h2>
        <p className="muted center">Verbinde jedes französische Wort mit seiner deutschen Übersetzung.</p>
        <p className="muted center"><i>Relie chaque mot français à sa traduction allemande.</i></p>
      </div>
      <div className="lunettes">
        <img src="/lunettes.webp" alt="entrainement" className="image" />
      </div>

      {error && <p className="error">{error}</p>}
      {!rounds && !error && <p className="muted">Chargement…</p>}
      {rounds && rounds.length === 0 && <p className="muted">Aucun mot dans le dictionnaire pour l'instant.</p>}

      {round && (
        <>
                    {/* une manche terminée = un pas de la barre (5 manches -> 20 % chacune) */}
          <div className="progress" aria-label={`Runde ${roundIndex + 1} von ${rounds.length}`}>
            <div
              className="progress-bar"
              style={{ width: `${((roundIndex + (roundDone ? 1 : 0)) / rounds.length) * 100}%` }}
            />
          </div>
          <p className="muted">
            tour {roundIndex + 1} / {rounds.length} · {mistakes} erreur(s)
          </p>
          <div className="match-grid">
            <div className="match-col-fr">
              {round.french.map((w) => renderCell('fr', w))}
            </div>
            <div className="match-col-de">
              {round.german.map((w) => renderCell('de', w))}
            </div>
          </div>
          {roundDone && !finished && <p className="center match-done">✓ Tour terminé !</p>}
          {finished && (
            <p className="center match-done">
              ✓ Fertig! {rounds.reduce((n, r) => n + r.french.length, 0)} Paare gefunden, {mistakes} Fehler.
            </p>
          )}
        </>
      )}
      <div className="center">
        <Link to="/" className="button">Dashboard</Link>
      </div>
    </main>
  );
}
