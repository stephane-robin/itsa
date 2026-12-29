import { shuffle } from './quiz.js';
import { normalize } from './answer.js';

export const CROSSWORD_WORDS = 10; // 10 mots par grille
export const CROSSWORD_GEMS = 10; // grille entièrement complétée
export const MIN_LENGTH = 4;
export const MAX_LENGTH = 10;
export const MAX_COLS = 13; // largeur maximale : la grille doit tenir sur un téléphone
export const MAX_ROWS = 16;
const ATTEMPTS = 40; // nombre de grilles essayées ; on garde la meilleure

const ACROSS = { dr: 0, dc: 1 }; // horizontal (→)
const DOWN = { dr: 1, dc: 0 }; // vertical (↓)

/** Lettres de la grille : le mot allemand sans article, en majuscules (ß reste ß). */
export function toAnswer(german) {
  return [...german].map((ch) => (ch === 'ß' ? 'ß' : ch.toLocaleUpperCase('de-DE'))).join('');
}

/** Mots utilisables : un seul mot (lettres uniquement), de 4 à 10 lettres, sans doublon. */
export function eligibleWords(words) {
  const seen = new Set();
  return words.filter((w) => {
    const text = w.german ?? '';
    if (!/^\p{L}+$/u.test(text) || text.length < MIN_LENGTH || text.length > MAX_LENGTH) return false;
    const key = toAnswer(text);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const key = (r, c) => `${r},${c}`;

/** Grille en cours de construction : lettres posées et sens des mots qui passent par chaque case. */
function createBoard() {
  return { letters: new Map(), dirs: new Map(), placed: [], minR: 0, maxR: 0, minC: 0, maxC: 0 };
}

function cellsOf(answer, row, col, dir) {
  return [...answer].map((ch, i) => ({ r: row + i * dir.dr, c: col + i * dir.dc, ch }));
}

/**
 * Le mot peut-il être posé ici ? Règles des mots croisés :
 * - une case déjà occupée doit porter la même lettre, et être traversée dans l'autre sens ;
 * - une nouvelle lettre ne doit toucher aucune lettre sur ses côtés (pas de mots collés) ;
 * - les cases juste avant et juste après le mot doivent être vides.
 * Renvoie le nombre de croisements, ou -1 si c'est impossible.
 */
function crossings(board, answer, row, col, dir) {
  const side = dir === ACROSS ? DOWN : ACROSS;
  const before = key(row - dir.dr, col - dir.dc);
  const after = key(row + answer.length * dir.dr, col + answer.length * dir.dc);
  if (board.letters.has(before) || board.letters.has(after)) return -1;

  let count = 0;
  for (const { r, c, ch } of cellsOf(answer, row, col, dir)) {
    const existing = board.letters.get(key(r, c));
    if (existing) {
      if (existing !== ch || board.dirs.get(key(r, c)).has(dir)) return -1;
      count += 1;
    } else if (
      board.letters.has(key(r + side.dr, c + side.dc)) ||
      board.letters.has(key(r - side.dr, c - side.dc))
    ) {
      return -1;
    }
  }
  return count;
}

function boundsAfter(board, answer, row, col, dir) {
  const endR = row + (answer.length - 1) * dir.dr;
  const endC = col + (answer.length - 1) * dir.dc;
  const minR = Math.min(board.minR, row);
  const maxR = Math.max(board.maxR, endR);
  const minC = Math.min(board.minC, col);
  const maxC = Math.max(board.maxC, endC);
  return { minR, maxR, minC, maxC, rows: maxR - minR + 1, cols: maxC - minC + 1 };
}

function place(board, word, answer, row, col, dir) {
  for (const { r, c, ch } of cellsOf(answer, row, col, dir)) {
    board.letters.set(key(r, c), ch);
    if (!board.dirs.has(key(r, c))) board.dirs.set(key(r, c), new Set());
    board.dirs.get(key(r, c)).add(dir);
  }
  Object.assign(board, boundsAfter(board, answer, row, col, dir));
  board.placed.push({ word, answer, row, col, dir });
}

/** Meilleur emplacement pour un mot : il doit croiser la grille, et on garde la grille la plus compacte. */
function bestSpot(board, answer) {
  let best = null;
  for (const [cell, letter] of board.letters) {
    const dirs = board.dirs.get(cell);
    if (dirs.size > 1) continue; // case déjà au croisement de deux mots
    const dir = dirs.has(ACROSS) ? DOWN : ACROSS; // on croise perpendiculairement
    const [r, c] = cell.split(',').map(Number);
    [...answer].forEach((ch, i) => {
      if (ch !== letter) return;
      const row = r - i * dir.dr;
      const col = c - i * dir.dc;
      const cross = crossings(board, answer, row, col, dir);
      if (cross < 1) return;
      const b = boundsAfter(board, answer, row, col, dir);
      if (b.cols > MAX_COLS || b.rows > MAX_ROWS) return;
      const score = b.rows * b.cols - cross * 6; // compact, et bonus pour plusieurs croisements
      if (!best || score < best.score) best = { row, col, dir, score };
    });
  }
  return best;
}

function buildOnce(pool, count, random) {
  const board = createBoard();
  const words = shuffle(pool, random);
  // premier mot : un mot moyen/long, posé horizontalement
  const firstIndex = Math.max(0, words.findIndex((w) => w.german.length >= 6));
  const [first] = words.splice(firstIndex, 1);
  place(board, first, toAnswer(first.german), 0, 0, ACROSS);

  for (const word of words) {
    if (board.placed.length >= count) break;
    const answer = toAnswer(word.german);
    const spot = bestSpot(board, answer);
    if (spot) place(board, word, answer, spot.row, spot.col, spot.dir);
  }
  return board;
}

/**
 * Construit une grille de mots croisés de 10 mots (moins si le dictionnaire ne le permet pas).
 * Toutes les grilles de mots sont reliées : chaque mot en croise au moins un autre.
 * Renvoie { rows, cols, entries: [{ id, number, word, answer, row, col, direction, cells }] }.
 */
export function buildCrossword(words, count = CROSSWORD_WORDS, random = Math.random) {
  // tirage au hasard parmi tout le dictionnaire, puis 200 candidats suffisent pour remplir la grille
  const pool = shuffle(eligibleWords(words), random).slice(0, 200);
  if (pool.length === 0) return { rows: 0, cols: 0, entries: [] };

  let best = null;
  for (let i = 0; i < ATTEMPTS; i++) {
    const board = buildOnce(pool, count, random);
    const area = (board.maxR - board.minR + 1) * (board.maxC - board.minC + 1);
    if (!best || board.placed.length > best.placed.length || (board.placed.length === best.placed.length && area < best.area)) {
      best = Object.assign(board, { area });
    }
  }

  // coordonnées ramenées à 0, numérotation par ordre de lecture (comme un vrai mot croisé)
  const starts = [...new Set(best.placed.map((p) => key(p.row - best.minR, p.col - best.minC)))]
    .map((k) => k.split(',').map(Number))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const numberOf = new Map(starts.map(([r, c], i) => [key(r, c), i + 1]));

  const entries = best.placed
    .map((p, id) => {
      const row = p.row - best.minR;
      const col = p.col - best.minC;
      return {
        id,
        number: numberOf.get(key(row, col)),
        word: p.word,
        answer: p.answer,
        row,
        col,
        direction: p.dir === ACROSS ? 'across' : 'down',
        cells: cellsOf(p.answer, row, col, p.dir).map(({ r, c }) => key(r, c)),
      };
    })
    .sort((a, b) => a.number - b.number || (a.direction === 'across' ? -1 : 1));

  return { rows: best.maxR - best.minR + 1, cols: best.maxC - best.minC + 1, entries };
}

/** Réponse juste ? Mot allemand seul, mêmes tolérances que le quiz (majuscules, u/a/o pour ü/ä/ö). */
export function isCrosswordAnswer(input, entry) {
  return normalize(input) === normalize(entry.word.german);
}
