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

const isArleia = p => p.name === 'Arleia' || p.image.includes('Arleia');

export function pairKey(idA, idB) {
  return idA < idB ? `${idA}|${idB}` : `${idB}|${idA}`;
}

// Rebuilds the ratings from the list of picks, so undoing a pick is just
// dropping it from the list
export function replayElos(products, picks) {
  let elos = initElos(products);
  for (const { winner, loser } of picks) {
    if (elos[winner] !== undefined && elos[loser] !== undefined) {
      elos = calcElo(elos, winner, loser);
    }
  }
  return elos;
}

// Returns the next pair to compare.
// Guarantees every product reaches the minimum appearance count before any
// product gets extra appearances. Arleia is excluded until halfway through.
export function getNextPair(products, elos, history, matchCount, totalMatches) {
  // Exclude Arleia until 50 % of rounds are done
  const withoutArleia = products.filter(p => !isArleia(p));
  const eligible = matchCount < totalMatches * 0.5 && withoutArleia.length >= 2
    ? withoutArleia
    : products;

  // Count individual product appearances across all history entries
  const appearances = {};
  eligible.forEach(p => { appearances[p.id] = 0; });
  history.forEach(key => {
    const [idA, idB] = key.split('|').map(Number);
    if (appearances[idA] !== undefined) appearances[idA]++;
    if (appearances[idB] !== undefined) appearances[idB]++;
  });

  const minCount = Math.min(...Object.values(appearances));
  const underrep = new Set(
    eligible.filter(p => appearances[p.id] === minCount).map(p => p.id)
  );

  // Precompute how many times each pair has played to avoid O(n²·history) scans
  const playCounts = {};
  history.forEach(key => { playCounts[key] = (playCounts[key] || 0) + 1; });

  function notOverplayed(a, b) {
    const key = pairKey(a.id, b.id);
    return (playCounts[key] || 0) < 2;
  }

  // Sort eligible products by ELO so close-ELO pairs are found with small gaps
  const sorted = [...eligible].sort((a, b) => elos[a.id] - elos[b.id]);

  function pick(a, b) { return Math.random() < 0.5 ? [a, b] : [b, a]; }

  // Pass 1: both underrepresented + close ELO + not over-played
  for (let gap = 1; gap < sorted.length; gap++) {
    for (let i = 0; i + gap < sorted.length; i++) {
      const a = sorted[i], b = sorted[i + gap];
      if (underrep.has(a.id) && underrep.has(b.id) && notOverplayed(a, b)) {
        return pick(a, b);
      }
    }
  }

  // Pass 2: at least one underrepresented + close ELO + not over-played
  for (let gap = 1; gap < sorted.length; gap++) {
    for (let i = 0; i + gap < sorted.length; i++) {
      const a = sorted[i], b = sorted[i + gap];
      if ((underrep.has(a.id) || underrep.has(b.id)) && notOverplayed(a, b)) {
        return pick(a, b);
      }
    }
  }

  // Pass 3: any eligible pair not yet over-played (regular ELO proximity)
  for (let gap = 1; gap < sorted.length; gap++) {
    for (let i = 0; i + gap < sorted.length; i++) {
      const a = sorted[i], b = sorted[i + gap];
      if (notOverplayed(a, b)) return pick(a, b);
    }
  }

  // Fallback: random adjacent eligible pair
  const i = Math.floor(Math.random() * (sorted.length - 1));
  return [sorted[i], sorted[i + 1]];
}

export function getRanking(products, elos) {
  return [...products].sort((a, b) => elos[b.id] - elos[a.id]);
}

// The current leaders, for the side panel during a game. Only lollies that
// have won at least once are listed, best rating first.
export function liveStandings(products, picks, count = 8) {
  const elos = replayElos(products, picks);
  const winners = new Set(picks.map(p => p.winner));
  return products
    .filter(p => winners.has(p.id))
    .sort((a, b) => elos[b.id] - elos[a.id])
    .slice(0, count);
}
