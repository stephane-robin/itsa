import { describe, it, expect } from 'vitest';
import {
  quizGems, trainingGems, correctAnswerGems, clampAmount, totalGems, flameDays,
  mondayOf, weekDays, missedDays, completedWeeks, newLevels, highestLevel, addDays,
  REVISION_GEMS, MISSED_DAY_GEMS, WEEK_GEMS,
} from '../src/domain/gems.js';

describe('barème des activités', () => {
  it('Quiz : 1 gem par bonne réponse à partir de 30, sinon −20', () => {
    expect(quizGems(30)).toBe(30);
    expect(quizGems(47)).toBe(47);
    expect(quizGems(29)).toBe(-20);
    expect(quizGems(0)).toBe(-20);
  });
  it('Relier : 5 par tour moins les erreurs, peut être négatif', () => {
    expect(trainingGems(5, 0)).toBe(25);
    expect(trainingGems(5, 7)).toBe(18);
    expect(trainingGems(5, 30)).toBe(-5);
  });
  it('Genres et Compléter : 1 par bonne réponse', () => expect(correctAnswerGems(42)).toBe(42));
  it('Réviser, semaine, jour sans flamme', () => {
    expect(REVISION_GEMS).toBe(5);
    expect(WEEK_GEMS).toBe(100);
    expect(MISSED_DAY_GEMS).toBe(-10);
  });
});

describe('plancher à 0', () => {
  it('ne retire jamais plus que le total', () => {
    expect(clampAmount(3, -20)).toBe(-3);
    expect(clampAmount(40, -10)).toBe(-10);
    expect(clampAmount(0, 25)).toBe(25);
  });
  it('total', () => expect(totalGems([{ amount: 10 }, { amount: -5 }, { amount: 82 }])).toBe(87));
});

describe('flammes', () => {
  it('une flamme par jour, quel que soit le nombre d activités', () => {
    const ev = [
      { kind: 'flame', day: '2026-12-28' },
      { kind: 'quiz', day: '2026-12-28' },
      { kind: 'genres', day: '2026-12-28' },
      { kind: 'revision', day: '2026-12-21' }, // ancien barème : compte comme flamme
    ];
    expect(flameDays(ev).sort()).toEqual(['2026-12-21', '2026-12-28']);
  });
});

describe('dates et semaines', () => {
  it('lundi de la semaine', () => {
    expect(mondayOf('2026-12-27')).toBe('2026-12-21');
    expect(mondayOf('2027-01-01')).toBe('2026-12-28');
  });
  it('passage de mois', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
  it("jours sans flamme jusqu'à hier", () => {
    expect(missedDays('2026-12-21', '2026-12-24', ['2026-12-22'])).toEqual(['2026-12-21', '2026-12-23']);
  });
  it('7 flammes -> semaine complète', () => {
    const full = weekDays('2026-12-21');
    expect(completedWeeks(full)).toEqual(['2026-12-21']);
    expect(completedWeeks(full.slice(0, 6))).toEqual([]);
  });
});

describe('niveaux', () => {
  it('seuil de gems ET moyenne strictement supérieure', () => {
    expect(newLevels(1000, 60.5, []).map((l) => l.id)).toEqual(['bronze']);
    expect(newLevels(1000, 60, [])).toEqual([]);
  });
  it('plus haut niveau', () => expect(highestLevel(['bronze', 'gold'])?.id).toBe('gold'));
});
