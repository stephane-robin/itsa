import { describe, it, expect } from 'vitest';
import { parseGerman, formatGerman } from '../src/domain/gender.js';
import { normalize, isCorrect } from '../src/domain/answer.js';
import { pickRandom, percentage } from '../src/domain/quiz.js';
import { globalPercentage, formatPercent } from '../src/domain/stats.js';
import { formatGermanDate, phraseIdForDate } from '../src/domain/dates.js';

describe('parseGerman', () => {
  it('reconnaît der / die / das en minuscules', () => {
    expect(parseGerman('der Tisch')).toEqual({ word: 'Tisch', article: 'der', gender: 'm', color: 'red' });
    expect(parseGerman('die Lampe')).toMatchObject({ gender: 'f', color: 'yellow' });
    expect(parseGerman('das Haus')).toMatchObject({ gender: 'n', color: 'black' });
  });
  it('nettoie les espaces', () => {
    expect(parseGerman('  der   Tisch ')).toMatchObject({ word: 'Tisch', article: 'der' });
  });
  it('classe en gris les mots sans article', () => {
    expect(parseGerman('schnell')).toEqual({ word: 'schnell', article: null, gender: 'none', color: 'grey' });
    expect(parseGerman('gehen')).toMatchObject({ gender: 'none' });
  });
  it("n'accepte pas l'article en majuscule", () => {
    expect(parseGerman('Der Tisch')).toMatchObject({ gender: 'none', word: 'Der Tisch' });
  });
  it("ne confond pas un mot qui commence par der/die/das", () => {
    expect(parseGerman('dieser')).toMatchObject({ gender: 'none' });
    expect(parseGerman('dass')).toMatchObject({ gender: 'none' });
  });
});

describe('isCorrect', () => {
  const madchen = { german: 'Mädchen', article: 'das' };
  it("exige l'article pour un nom", () => {
    expect(isCorrect('das Mädchen', madchen)).toBe(true);
    expect(isCorrect('Mädchen', madchen)).toBe(false);
    expect(isCorrect('die Mädchen', madchen)).toBe(false);
  });
  it('accepte u/a/o à la place de ü/ä/ö et ignore la casse', () => {
    expect(isCorrect('das madchen', madchen)).toBe(true);
    expect(isCorrect('DAS  MADCHEN ', madchen)).toBe(true);
    expect(isCorrect('der Schlussel', { german: 'Schlüssel', article: 'der' })).toBe(true);
    expect(isCorrect('schon', { german: 'schön', article: null })).toBe(true);
    expect(isCorrect('die Strasse', { german: 'Straße', article: 'die' })).toBe(true);
  });
  it('mot sans genre : le mot seul', () => {
    expect(isCorrect('gehen', { german: 'gehen', article: null })).toBe(true);
  });
  it('normalize', () => {
    expect(normalize(' Ärger ')).toBe('arger');
  });
  it('formatGerman', () => {
    expect(formatGerman({ german: 'Tisch', article: 'der' })).toBe('der Tisch');
    expect(formatGerman({ german: 'gehen', article: null })).toBe('gehen');
  });
});

describe('quiz et statistiques', () => {
  const words = Array.from({ length: 40 }, (_, i) => ({ id: i }));
  it('tire 30 mots distincts', () => {
    const picked = pickRandom(words, 30);
    expect(picked).toHaveLength(30);
    expect(new Set(picked.map((w) => w.id)).size).toBe(30);
  });
  it('prend tous les mots s’il y en a moins', () => {
    expect(pickRandom(words.slice(0, 5), 30)).toHaveLength(5);
  });
  it('pourcentage', () => {
    expect(percentage(25, 30)).toBe(83.33);
    expect(percentage(0, 0)).toBe(0);
  });
  it('pourcentage global pondéré par le nombre de questions', () => {
    expect(globalPercentage([{ correct: 30, total: 30 }, { correct: 0, total: 10 }])).toBe(75);
    expect(globalPercentage([])).toBeNull();
    expect(formatPercent(83.33)).toMatch(/^83,3\s%$/);
  });
});

describe('dates', () => {
  it('date en allemand', () => {
    expect(formatGermanDate(new Date(2026, 11, 18))).toBe('Freitag, 18. Dezember 2026');
  });
  it('phrase du jour stable et dans 1..100', () => {
    const a = phraseIdForDate(new Date(2026, 11, 18, 8));
    const b = phraseIdForDate(new Date(2026, 11, 18, 23));
    const next = phraseIdForDate(new Date(2026, 11, 19));
    expect(a).toBe(b);
    expect(next).toBe((a % 100) + 1);
    expect(a).toBeGreaterThanOrEqual(1);
    expect(a).toBeLessThanOrEqual(100);
  });
  it('pas de saut au changement d’année', () => {
    const dec31 = phraseIdForDate(new Date(2026, 11, 31));
    const jan1 = phraseIdForDate(new Date(2027, 0, 1));
    expect(jan1).toBe((dec31 % 100) + 1);
  });
});
