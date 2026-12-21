import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { LazyMotion } from 'framer-motion';
import { PRODUCTS, THEMES, LENGTHS, GAMES, roundsFor, lolliesFor } from './data/products';
import { replayElos, getNextPair, pairKey, liveStandings } from './lib/elo';
import { rankProducts } from './lib/ranking';
import { saveResults, isConfigured } from './lib/supabase';
import { loadGame, storeGame, clearGame } from './lib/savedGame';
import { MusicPlayer } from './lib/music';
import { useMediaQuery, DESKTOP } from './lib/useMediaQuery';
import WelcomeScreen from './components/WelcomeScreen';
import SwipeScreen from './components/SwipeScreen';
import ResultsScreen from './components/ResultsScreen';

// Three.js is most of the bundle, so the background loads after the app is on screen
const StarField = lazy(() => import('./components/StarField'));
const motionFeatures = () => import('./lib/motionFeatures').then(r => r.default);

const MIN_LOLLIES = 4;
const byId = new Map(PRODUCTS.map(p => [p.id, p]));

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function randomStartPair(active) {
  const s = shuffle(active);
  return [s[0], s[1]];
}

// A game is a list of events: picks and "never tried" skips. Undo drops the
// last one, and everything else is worked out from the list.
function summarise(events, gameKey) {
  const picks = events.filter(e => e.type === 'pick');
  const skipped = new Set(events.filter(e => e.type === 'skip').map(e => e.id));
  const active = lolliesFor(gameKey).filter(p => !skipped.has(p.id));
  return { picks, skipped, active };
}

function nextPair(active, picks) {
  const elos = replayElos(PRODUCTS, picks);
  const history = picks.map(p => pairKey(p.winner, p.loser));
  return getNextPair(active, elos, history);
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export default function App() {
  const [themeIdx,  setThemeIdx]  = useState(0);
  const [phase,     setPhase]     = useState('welcome'); // 'welcome' | 'swiping' | 'results'
  const [userName,  setUserName]  = useState('');
  const [gameKey,   setGameKey]   = useState('all');
  const [lengthKey, setLengthKey] = useState('quick');
  const [events,    setEvents]    = useState([]);
  const [pair,      setPair]      = useState(() => randomStartPair(PRODUCTS));
  const [result,    setResult]    = useState(null);
  const [musicOn,   setMusicOn]   = useState(false);
  const [saved,     setSaved]     = useState(null); // null | 'saving' | 'saved' | 'error'
  const [savedGame, setSavedGame] = useState(loadGame);
  const [calm]                    = useState(prefersReducedMotion);

  const musicRef = useRef(new MusicPlayer());
  const theme    = THEMES[themeIdx];

  const { picks, skipped, active } = useMemo(() => summarise(events, gameKey), [events, gameKey]);
  const total = roundsFor(lengthKey, active.length);
  const desktop = useMediaQuery(DESKTOP);
  // The music and theme buttons float over the page, so they fade out once
  // the page is scrolled and can't sit on top of any writing
  const [scrolled, setScrolled] = useState(false);
  const mainRef = useRef(null);
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
    setScrolled(false);
  }, [phase]);

  // Side panel on desktop: who's leading, and the last few picks
  const standings = useMemo(
    () => (desktop ? liveStandings(active, picks) : []),
    [desktop, active, picks],
  );
  const recent = useMemo(
    () => picks.slice(-5).reverse().map((p, i) => ({
      key: picks.length - i,
      winner: byId.get(p.winner),
      loser: byId.get(p.loser),
    })),
    [picks],
  );

  // Sync CSS variables whenever theme changes
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--accent',       theme.accent);
    r.setProperty('--accent-light', theme.btnBg);
    r.setProperty('--border-col',   theme.border);
    r.setProperty('--text-dark',    theme.text);
  }, [theme]);

  // Once the first pair is up, fetch the other photos a few at a time while the
  // browser is idle, so later cards appear instantly without slowing the first one
  useEffect(() => {
    if (phase !== 'swiping') return;
    const queue = PRODUCTS.map(p => p.image);
    const idle = window.requestIdleCallback ?? (fn => setTimeout(fn, 200));
    let cancelled = false;
    const next = () => {
      if (cancelled || !queue.length) return;
      Promise.all(queue.splice(0, 6).map(src => {
        const img = new window.Image();
        img.src = src;
        return img.decode().catch(() => {});
      })).then(() => idle(next));
    };
    const start = setTimeout(() => idle(next), 600);
    return () => { cancelled = true; clearTimeout(start); };
  }, [phase]);

  // Keep the game in progress so a refresh can pick it up again
  useEffect(() => {
    if (phase !== 'swiping') return;
    storeGame({ userName, gameKey, lengthKey, themeIdx, events, pair: pair.map(p => p.id) });
  }, [phase, userName, gameKey, lengthKey, themeIdx, events, pair]);

  // Clean up music on unmount
  useEffect(() => {
    const player = musicRef.current;
    return () => player.stop();
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────────

  function finish(finalEvents) {
    const { picks: finalPicks, active: finalActive } = summarise(finalEvents, gameKey);
    const ranked = rankProducts(finalActive, finalPicks);
    setResult(ranked);
    setPhase('results');
    clearGame();
    setSavedGame(null);
    if (isConfigured) {
      setSaved('saving');
      saveResults(userName, ranked.ranking, ranked.scores).then(({ error }) => {
        setSaved(error ? 'error' : 'saved');
      });
    }
  }

  function advance(newEvents) {
    const s = summarise(newEvents, gameKey);
    const newTotal = roundsFor(lengthKey, s.active.length);
    setEvents(newEvents);
    if (s.picks.length >= newTotal) {
      finish(newEvents);
    } else {
      setPair(nextPair(s.active, s.picks));
    }
  }

  function handlePick(winnerId) {
    const [a, b] = pair;
    const loserId = winnerId === a.id ? b.id : a.id;
    advance([...events, { type: 'pick', winner: winnerId, loser: loserId, pair: [a.id, b.id] }]);
  }

  function handleNeverTried(id) {
    if (active.length <= MIN_LOLLIES) return;
    advance([...events, { type: 'skip', id, pair: pair.map(p => p.id) }]);
  }

  function handleUndo() {
    if (events.length === 0) return;
    const last = events[events.length - 1];
    setEvents(events.slice(0, -1));
    setPair(last.pair.map(id => byId.get(id)));
  }

  function handleFinishEarly() {
    finish(events);
  }

  async function handleSave() {
    if (!result) return;
    setSaved('saving');
    const { error } = await saveResults(userName, result.ranking, result.scores);
    setSaved(error ? 'error' : 'saved');
  }

  function handleStart() {
    clearGame();
    setSavedGame(null);
    setEvents([]);
    setPair(randomStartPair(lolliesFor(gameKey)));
    setPhase('swiping');
  }

  function handleResume() {
    const game = savedGame;
    const restoredPair = game.pair.map(id => byId.get(id));
    if (restoredPair.length !== 2 || restoredPair.some(p => !p)) {
      clearGame();
      setSavedGame(null);
      return;
    }
    setUserName(game.userName);
    if (LENGTHS.some(l => l.key === game.lengthKey)) setLengthKey(game.lengthKey);
    // Games saved before there were game types used every lolly
    setGameKey(GAMES.some(g => g.key === game.gameKey) ? game.gameKey : 'all');
    if (THEMES[game.themeIdx]) setThemeIdx(game.themeIdx);
    // Drop anything that mentions a lolly that has since been removed
    const known = e => [e.id, e.winner, e.loser, ...(e.pair ?? [])]
      .every(id => id === undefined || byId.has(id));
    setEvents(game.events.filter(known));
    setPair(restoredPair);
    setPhase('swiping');
  }

  function handleRestart() {
    setPhase('welcome');
    setEvents([]);
    setResult(null);
    setPair(randomStartPair(PRODUCTS));
    setSaved(null);
  }

  function toggleTheme() {
    setThemeIdx(i => (i + 1) % THEMES.length);
  }

  function toggleMusic() {
    if (musicOn) {
      musicRef.current.stop();
      setMusicOn(false);
    } else {
      musicRef.current.start();
      setMusicOn(true);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <LazyMotion features={motionFeatures} strict>
      <div className="app-shell" style={{ background: theme.bg }}>
        {/* Three.js animated background, left out for people who turn motion off */}
        {!calm && (
          <Suspense fallback={null}>
            <StarField tint={theme.border} />
          </Suspense>
        )}

        {/* Subtle dark veil to push Three.js into the background */}
        <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'rgba(0,0,0,0.22)', pointerEvents: 'none' }} />

        {/* Floating control bar */}
        <div className={scrolled ? 'ctrl-bar is-hidden' : 'ctrl-bar'}>
          <button
            className="ctrl-btn"
            aria-label={musicOn ? 'Turn music off' : 'Turn music on'}
            aria-pressed={musicOn}
            title={musicOn ? 'Mute music' : 'Play music'}
            onClick={toggleMusic}
            style={{ flexDirection: 'column', gap: '3px', fontSize: '13px', lineHeight: 1 }}
          >
            <span aria-hidden="true" style={{ fontSize: '15px' }}>♫</span>
            <span aria-hidden="true" style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.5px', opacity: 0.7 }}>
              {musicOn ? 'ON' : 'OFF'}
            </span>
          </button>
          <button
            className="ctrl-btn"
            aria-label={`Change colour theme (now ${theme.name})`}
            title={`Theme: ${theme.name}`}
            onClick={toggleTheme}
          >
            <span aria-hidden="true" style={{
              display: 'inline-block',
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: theme.accent,
              border: '2px solid rgba(255,255,255,0.8)',
              boxShadow: `0 0 8px ${theme.accent}66`,
            }} />
          </button>
        </div>

        <div className="theme-label" style={{ color: theme.text }}>
          {theme.name}
        </div>

        <main ref={mainRef} className="app-main" onScroll={e => setScrolled(e.currentTarget.scrollTop > 24)}>
          {phase === 'welcome' && (
            <WelcomeScreen
              userName={userName}
              setUserName={setUserName}
              lengthKey={lengthKey}
              setLengthKey={setLengthKey}
              onStart={handleStart}
              savedGame={savedGame}
              onResume={handleResume}
              theme={theme}
              gameKey={gameKey}
              setGameKey={setGameKey}
              products={PRODUCTS}
              desktop={desktop}
            />
          )}

          {phase === 'swiping' && (
            <SwipeScreen
              pair={pair}
              round={picks.length}
              totalRounds={total}
              canUndo={events.length > 0}
              canSkip={active.length > MIN_LOLLIES}
              canFinishEarly={picks.length >= Math.ceil(active.length / 2)}
              skippedCount={skipped.size}
              onPick={handlePick}
              onNeverTried={handleNeverTried}
              onUndo={handleUndo}
              onFinishEarly={handleFinishEarly}
              userName={userName}
              theme={theme}
              desktop={desktop}
              standings={standings}
              recent={recent}
            />
          )}

          {phase === 'results' && result && (
            <ResultsScreen
              ranking={result.ranking}
              scores={result.scores}
              neverTried={PRODUCTS.filter(p => skipped.has(p.id))}
              rounds={picks.length}
              gameLabel={GAMES.find(g => g.key === gameKey)?.label}
              userName={userName}
              theme={theme}
              saved={saved}
              onSave={handleSave}
              onRestart={handleRestart}
              desktop={desktop}
            />
          )}
        </main>
      </div>
    </LazyMotion>
  );
}
