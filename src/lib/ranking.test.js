import { describe, it, expect } from 'vitest';
import { fitScores, rankProducts, toTiers } from './ranking.js';
import { replayElos, getNextPair, pairKey } from './elo.js';

const lollies = ['A', 'B', 'C', 'D', 'E', 'F'].map((name, i) => ({ id: i + 1, name, image: `/${name}.png` }));
const pick = (winner, loser) => ({ winner, loser });

describe('rankProducts', () => {
  it('puts a lolly that beats everything first', () => {
    const picks = [pick(1, 2), pick(1, 3), pick(1, 4), pick(2, 3), pick(3, 4), pick(2, 4)];
    const { ranking } = rankProducts(lollies.slice(0, 4), picks);
    expect(ranking.map(p => p.id)).toEqual([1, 2, 3, 4]);
  });

  it('gives the same result whatever order the picks came in', () => {
    const picks = [pick(1, 2), pick(2, 3), pick(3, 1), pick(1, 4), pick(4, 2), pick(1, 3)];
    const forwards = fitScores(lollies.slice(0, 4), picks);
    const backwards = fitScores(lollies.slice(0, 4), [...picks].reverse());
    expect(backwards).toEqual(forwards);
  });

  it('keeps scores finite when a lolly never loses', () => {
    const scores = fitScores(lollies.slice(0, 2), [pick(1, 2), pick(1, 2), pick(1, 2)]);
    expect(Number.isFinite(scores[1])).toBe(true);
    expect(scores[1]).toBeGreaterThan(scores[2]);
  });

  it('ignores picks for lollies that were set aside', () => {
    const { ranking } = rankProducts(lollies.slice(0, 3), [pick(1, 2), pick(6, 1)]);
    expect(ranking).toHaveLength(3);
    expect(ranking[0].id).toBe(1);
  });
});

describe('toTiers', () => {
  it('uses every lolly exactly once, best first', () => {
    const ranking = Array.from({ length: 63 }, (_, i) => ({ id: i }));
    const tiers = toTiers(ranking);
    expect(tiers[0].label).toBe('S');
    expect(tiers.flatMap(t => t.items)).toEqual(ranking);
  });

  it('still works with very few lollies', () => {
    const tiers = toTiers(lollies.slice(0, 4));
    expect(tiers.flatMap(t => t.items)).toHaveLength(4);
    expect(tiers[0].label).toBe('S');
  });
});

describe('replayElos', () => {
  it('matches the ratings after undoing a pick', () => {
    const picks = [pick(1, 2), pick(3, 4)];
    expect(replayElos(lollies, picks.slice(0, 1))).toEqual(replayElos(lollies, [pick(1, 2)]));
    expect(replayElos(lollies, picks)[3]).toBeGreaterThan(1000);
  });
});

describe('getNextPair', () => {
  it('only picks from the lollies still in the game', () => {
    const active = lollies.slice(0, 4);
    for (let i = 0; i < 20; i++) {
      const [a, b] = getNextPair(active, replayElos(lollies, []), [], 0, 10);
      expect(active).toContain(a);
      expect(active).toContain(b);
      expect(a).not.toBe(b);
    }
  });

  it('never shows a pair more than twice while others are left', () => {
    const active = lollies.slice(0, 4);
    const history = [];
    for (let i = 0; i < 12; i++) {
      const [a, b] = getNextPair(active, replayElos(lollies, []), history, i, 12);
      history.push(pairKey(a.id, b.id));
    }
    const counts = {};
    history.forEach(k => { counts[k] = (counts[k] || 0) + 1; });
    expect(Math.max(...Object.values(counts))).toBeLessThanOrEqual(2);
  });
});
