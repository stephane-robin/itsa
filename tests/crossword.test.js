import { describe, it, expect } from 'vitest';
import { buildCrossword, eligibleWords, isCrosswordAnswer, toAnswer, MAX_COLS } from '../src/domain/crossword.js';

const GERMAN = [
  'Tisch', 'Lampe', 'Fenster', 'Schlüssel', 'Garten', 'Stadt', 'Arbeit', 'Straße', 'Kuchen', 'Brot',
  'Apfel', 'Hund', 'Katze', 'Wasser', 'Zimmer', 'Freund', 'Schule', 'Bahnhof', 'Wetter', 'Sonne',
  'Regen', 'Winter', 'Sommer', 'Himmel', 'Strand', 'Kirche', 'Brücke', 'Flasche', 'Teller', 'Messer',
];
const words = GERMAN.map((german, id) => ({ id, german, french: `mot ${id}`, article: 'der' }));

/** Vérifie qu'une grille respecte toutes les règles. */
function check(grid) {
  const letters = new Map();
  for (const e of grid.entries) {
    [...e.answer].forEach((ch, i) => {
      const k = e.cells[i];
      if (letters.has(k)) expect(letters.get(k)).toBe(ch); // même lettre au croisement
      letters.set(k, ch);
    });
  }
  // chaque mot en croise au moins un autre
  for (const e of grid.entries) {
    const others = grid.entries.filter((o) => o !== e).flatMap((o) => o.cells);
    expect(e.cells.some((k) => others.includes(k))).toBe(true);
  }
  // pas de lettre isolée collée à un mot : toute case occupée appartient à un mot de chaque sens où elle touche une voisine
  const has = (r, c) => letters.has(`${r},${c}`);
  for (const k of letters.keys()) {
    const [r, c] = k.split(',').map(Number);
    const inAcross = grid.entries.some((e) => e.direction === 'across' && e.cells.includes(k));
    const inDown = grid.entries.some((e) => e.direction === 'down' && e.cells.includes(k));
    if (has(r, c - 1) || has(r, c + 1)) expect(inAcross).toBe(true);
    if (has(r - 1, c) || has(r + 1, c)) expect(inDown).toBe(true);
  }
  expect(grid.cols).toBeLessThanOrEqual(MAX_COLS);
}

describe('mots croisés', () => {
  it('mots utilisables : un seul mot de 4 à 10 lettres', () => {
    const list = [{ german: 'Tisch' }, { german: 'Ei' }, { german: 'E-Mail' }, { german: 'Haftpflichtversicherung' }, { german: 'tisch' }];
    expect(eligibleWords(list).map((w) => w.german)).toEqual(['Tisch']);
  });
  it('majuscules, ß conservé', () => {
    expect(toAnswer('Straße')).toBe('STRAßE');
    expect(toAnswer('Brücke')).toBe('BRÜCKE');
  });
  it('10 mots, grille valide (20 grilles testées)', () => {
    for (let i = 0; i < 20; i++) {
      const grid = buildCrossword(words);
      expect(grid.entries).toHaveLength(10);
      check(grid);
    }
  });
  it('numérotation par ordre de lecture', () => {
    const grid = buildCrossword(words);
    const numbers = grid.entries.map((e) => e.number);
    expect(Math.min(...numbers)).toBe(1);
    const first = grid.entries.find((e) => e.number === 1);
    for (const e of grid.entries) {
      expect(e.row > first.row || (e.row === first.row && e.col >= first.col)).toBe(true);
    }
  });
  it('réponse : mot seul, tolérances du quiz', () => {
    const entry = { word: { german: 'Schlüssel' } };
    expect(isCrosswordAnswer('schlussel', entry)).toBe(true);
    expect(isCrosswordAnswer('SCHLÜSSEL', entry)).toBe(true);
    expect(isCrosswordAnswer('Schlüsel', entry)).toBe(false);
  });
});
