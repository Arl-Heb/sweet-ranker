const K = 32;

export function initElos(products) {
  return Object.fromEntries(products.map(p => [p.id, 1000]));
}

export function calcElo(elos, winnerId, loserId) {
  const rW = elos[winnerId];
  const rL = elos[loserId];
  const expected = 1 / (1 + Math.pow(10, (rL - rW) / 400));
  return {
    ...elos,
    [winnerId]: Math.round(rW + K * (1 - expected)),
    [loserId]:  Math.round(rL + K * (0 - (1 - expected))),
  };
}

// Returns the next pair to compare, favouring similar ELO products
// and avoiding recently repeated match-ups
export function getNextPair(products, elos, history) {
  const sorted = [...products].sort((a, b) => elos[a.id] - elos[b.id]);

  for (let gap = 1; gap < sorted.length; gap++) {
    for (let i = 0; i <= sorted.length - 1 - gap; i++) {
      const a = sorted[i], b = sorted[i + gap];
      const key = [a.id, b.id].sort().join('|');
      const timesPlayed = history.filter(h => h === key).length;
      if (timesPlayed < 2) {
        return Math.random() < 0.5 ? [a, b] : [b, a];
      }
    }
  }

  // Fallback: random adjacent pair
  const i = Math.floor(Math.random() * (sorted.length - 1));
  return [sorted[i], sorted[i + 1]];
}

export function getRanking(products, elos) {
  return [...products].sort((a, b) => elos[b.id] - elos[a.id]);
}
