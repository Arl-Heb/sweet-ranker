// Final ranking from every pick at once (a Bradley-Terry fit), so it doesn't
// depend on the order the picks were made in the way Elo does.
//
// Each lolly also gets one pretend win and one pretend loss against an average
// lolly. That keeps a lolly that won (or lost) every round from shooting off
// to infinity, and pulls lollies with few rounds towards the middle.

const ITERATIONS = 300;

export function fitScores(products, picks) {
  const ids = products.map(p => p.id);
  const index = new Map(ids.map((id, i) => [id, i]));
  const n = ids.length;
  const wins = new Array(n).fill(1);
  const games = Array.from({ length: n }, () => new Map());

  for (const { winner, loser } of picks) {
    const w = index.get(winner), l = index.get(loser);
    if (w === undefined || l === undefined) continue;
    wins[w]++;
    games[w].set(l, (games[w].get(l) || 0) + 1);
    games[l].set(w, (games[l].get(w) || 0) + 1);
  }

  let strength = new Array(n).fill(1);
  for (let it = 0; it < ITERATIONS; it++) {
    const next = strength.map((s, i) => {
      let denom = 2 / (s + 1);
      for (const [j, count] of games[i]) denom += count / (s + strength[j]);
      return wins[i] / denom;
    });
    const logMean = next.reduce((sum, s) => sum + Math.log(s), 0) / n;
    const scale = Math.exp(logMean);
    strength = next.map(s => s / scale);
  }

  // Shown on the same scale as Elo, where 1000 is average
  return Object.fromEntries(ids.map((id, i) => [id, Math.round(1000 + 400 * Math.log10(strength[i]))]));
}

export function rankProducts(products, picks) {
  const scores = fitScores(products, picks);
  const ranking = [...products].sort((a, b) => scores[b.id] - scores[a.id] || a.name.localeCompare(b.name));
  return { ranking, scores };
}

// Tiers by position: the top tenth is S, then A, B, C and D
const TIERS = [
  { label: 'S', share: 0.1 },
  { label: 'A', share: 0.2 },
  { label: 'B', share: 0.3 },
  { label: 'C', share: 0.25 },
  { label: 'D', share: 0.15 },
];

export function toTiers(ranking) {
  const tiers = [];
  let start = 0, cumulative = 0;
  TIERS.forEach((tier, i) => {
    cumulative += tier.share;
    const end = i === TIERS.length - 1 ? ranking.length : Math.max(start + (start < ranking.length ? 1 : 0), Math.round(ranking.length * cumulative));
    tiers.push({ label: tier.label, items: ranking.slice(start, end) });
    start = end;
  });
  return tiers.filter(t => t.items.length > 0);
}
