import { describe, it, expect } from 'vitest';
import { buildSelection, SELECTION_MIN } from '../src/domain/selection.js';

const words = (n, selectedCount) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, selected: i < selectedCount }));

describe('ma sélection', () => {
  it('tous les mots sélectionnés, même plus de 50', () => {
    const list = buildSelection(words(200, 73));
    expect(list).toHaveLength(73);
    expect(list.every((w) => w.selected)).toBe(true);
  });
  it('moins de 10 mots sélectionnés : complétée au hasard jusqu\'à 10', () => {
    const list = buildSelection(words(100, 3));
    expect(list).toHaveLength(SELECTION_MIN);
    expect(list.filter((w) => w.selected)).toHaveLength(3);
    expect(new Set(list.map((w) => w.id)).size).toBe(SELECTION_MIN); // pas de doublon
  });
  it('sélection vide : 10 mots au hasard', () => {
    expect(buildSelection(words(100, 0))).toHaveLength(10);
  });
  it('dictionnaire de moins de 10 mots : tout le dictionnaire', () => {
    expect(buildSelection(words(6, 2))).toHaveLength(6);
  });
});
