import { describe, it, expect } from 'vitest';
import {
  letterCount, missingCount, eligibleWords, maskWord, buildCompletion, isCompleted, GAP,
} from '../src/domain/completion.js';

describe('longueur des mots', () => {
  it('compte les lettres seulement', () => {
    expect(letterCount('Schlüssel')).toBe(9);
    expect(letterCount('E-Mail')).toBe(5);
  });
  it('mots de moins de 7 lettres exclus', () => {
    const words = [{ german: 'Tisch' }, { german: 'Fenster' }, { german: 'Haftpflichtversicherung' }];
    expect(eligibleWords(words).map((w) => w.german)).toEqual(['Fenster', 'Haftpflichtversicherung']);
  });
});

describe('lettres manquantes', () => {
  it('5 lettres de 7 à 10 lettres', () => {
    expect(missingCount(7)).toBe(5);
    expect(missingCount(10)).toBe(5);
  });
  it('la moitié à partir de 11 lettres', () => {
    expect(missingCount(11)).toBe(6);
    expect(missingCount(23)).toBe(12);
  });
  it('le motif garde la première lettre et le bon nombre de trous', () => {
    for (let i = 0; i < 50; i++) {
      const p = maskWord('Schlüssel');
      expect(p[0]).toBe('S');
      expect([...p].filter((c) => c === GAP)).toHaveLength(5);
      expect(p).toHaveLength(9);
    }
  });
  it('ne cache ni espace ni tiret', () => {
    const p = maskWord('Jean-Pierre-Platz');
    expect(p.split('-')).toHaveLength(3);
  });
});

describe('série et réponse', () => {
  it('50 questions au plus', () => {
    const words = Array.from({ length: 80 }, (_, i) => ({ id: i, german: `Wörterbuch${i}`, article: 'das' }));
    expect(buildCompletion(words)).toHaveLength(50);
  });
  it('mot complet, avec ou sans article, tolérances du quiz', () => {
    const w = { german: 'Schlüssel', article: 'der' };
    expect(isCompleted('Schlüssel', w)).toBe(true);
    expect(isCompleted('schlussel', w)).toBe(true);
    expect(isCompleted('der Schlüssel', w)).toBe(true);
    expect(isCompleted('die Schlüssel', w)).toBe(false);
    expect(isCompleted('Schlüsel', w)).toBe(false);
  });
});
