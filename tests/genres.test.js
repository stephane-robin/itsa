import { describe, it, expect } from 'vitest';
import { nounsOnly, pickNouns, isRightArticle } from '../src/domain/genres.js';

const words = [
  { id: 1, german: 'Tisch', article: 'der' },
  { id: 2, german: 'Lampe', article: 'die' },
  { id: 3, german: 'Haus', article: 'das' },
  { id: 4, german: 'schnell', article: null }, // adjectif : exclu
  { id: 5, german: 'gehen', article: null }, // verbe : exclu
];

describe('genres', () => {
  it('ne garde que les noms', () => expect(nounsOnly(words).map((w) => w.id)).toEqual([1, 2, 3]));
  it('50 noms au plus, sans doublon', () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ id: i, german: `W${i}`, article: 'das' }));
    const picked = pickNouns(many);
    expect(picked).toHaveLength(50);
    expect(new Set(picked.map((w) => w.id)).size).toBe(50);
  });
  it('moins de noms : on les prend tous', () => expect(pickNouns(words)).toHaveLength(3));
  it('bon article', () => {
    expect(isRightArticle(words[0], 'der')).toBe(true);
    expect(isRightArticle(words[0], 'das')).toBe(false);
  });
});
