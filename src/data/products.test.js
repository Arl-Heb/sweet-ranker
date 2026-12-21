import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PRODUCTS, GAMES, lolliesFor, minutesFor } from './products.js';

const publicDir = fileURLToPath(new URL('../../public', import.meta.url));

describe('PRODUCTS', () => {
  it('has unique ids and names', () => {
    expect(new Set(PRODUCTS.map(p => p.id)).size).toBe(PRODUCTS.length);
    expect(new Set(PRODUCTS.map(p => p.name)).size).toBe(PRODUCTS.length);
  });

  it('has a photo for every lolly', () => {
    const missing = PRODUCTS.filter(p => !existsSync(publicDir + p.image) || !existsSync(publicDir + p.thumb));
    expect(missing).toEqual([]);
  });

  it('uses photos, not drawings', () => {
    expect(PRODUCTS.filter(p => p.image.endsWith('.svg'))).toEqual([]);
  });
});

describe('GAMES', () => {
  it('only names lollies that exist, and each game has enough to play', () => {
    for (const game of GAMES) {
      const lollies = lolliesFor(game.key);
      expect(lollies.length, game.key).toBeGreaterThanOrEqual(12);
      expect(PRODUCTS.some(p => p.id === game.cover), game.key).toBe(true);
      expect(lollies.some(p => p.id === game.cover), game.key).toBe(true);
    }
  });

  it('keeps chocolate out of the bagged lollies, and licorice in the dairy lollies', () => {
    expect(lolliesFor('bagged').filter(p => p.chocolate)).toEqual([]);
    expect(lolliesFor('dairy').map(p => p.name)).toContain('Licorice');
  });

  it('gives a time estimate of at least a minute', () => {
    expect(minutesFor(5)).toBe(1);
    expect(minutesFor(90)).toBe(3);
  });
});
