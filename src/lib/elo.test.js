import { describe, it, expect } from 'vitest';
import { liveStandings } from './elo.js';

const products = [1, 2, 3, 4].map(id => ({ id, name: `L${id}`, image: '' }));

describe('liveStandings', () => {
  it('is empty before any picks', () => {
    expect(liveStandings(products, [])).toEqual([]);
  });

  it('lists only lollies that have won, best first', () => {
    const picks = [
      { winner: 3, loser: 1 },
      { winner: 3, loser: 2 },
      { winner: 2, loser: 4 },
    ];
    expect(liveStandings(products, picks).map(p => p.id)).toEqual([3, 2]);
  });

  it('stops at the count asked for', () => {
    const picks = [{ winner: 1, loser: 2 }, { winner: 3, loser: 4 }];
    expect(liveStandings(products, picks, 1)).toHaveLength(1);
  });
});
