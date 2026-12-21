// Keeps a game in progress in localStorage so a refresh or a closed tab
// doesn't lose it

const KEY = 'lolly-ranker-game';

export function loadGame() {
  try {
    const game = JSON.parse(localStorage.getItem(KEY));
    if (!game || typeof game.userName !== 'string' || !Array.isArray(game.events) || !Array.isArray(game.pair)) return null;
    return game;
  } catch {
    return null;
  }
}

export function storeGame(game) {
  try {
    localStorage.setItem(KEY, JSON.stringify(game));
  } catch {
    // Private browsing or full storage: the game still works, it just won't resume
  }
}

export function clearGame() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear
  }
}
