import { useState, useEffect, useRef } from 'react';
import { PRODUCTS, THEMES, TOTAL_MATCHES } from './data/products';
import { initElos, calcElo, getNextPair, getRanking } from './lib/elo';
import { saveResults, isConfigured } from './lib/supabase';
import { MusicPlayer } from './lib/music';
import StarField from './components/StarField';
import WelcomeScreen from './components/WelcomeScreen';
import SwipeScreen from './components/SwipeScreen';
import ResultsScreen from './components/ResultsScreen';

function randomStartPair() {
  // Arleia is excluded until halfway, so filter it from the initial pair too
  const eligible = PRODUCTS.filter(p => p.name !== 'Arleia' && !p.image.includes('Arleia'));
  const s = [...eligible].sort(() => Math.random() - 0.5);
  return [s[0], s[1]];
}

export default function App() {
  const [themeIdx, setThemeIdx] = useState(0);
  const [phase,    setPhase]    = useState('welcome'); // 'welcome' | 'swiping' | 'results'
  const [userName, setUserName] = useState('');
  const [elos,     setElos]     = useState(() => initElos(PRODUCTS));
  const [history,  setHistory]  = useState([]);
  const [matchCount, setMatchCount] = useState(0);
  const [pair,     setPair]     = useState(randomStartPair);
  const [musicOn,  setMusicOn]  = useState(false);
  const [saved,    setSaved]    = useState(null); // null | 'saving' | 'saved' | 'error'

  const musicRef = useRef(new MusicPlayer());
  const theme    = THEMES[themeIdx];

  // Sync CSS variables whenever theme changes
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--accent',       theme.accent);
    r.setProperty('--accent-light', theme.btnBg);
    r.setProperty('--border-col',   theme.border);
    r.setProperty('--text-dark',    theme.text);
  }, [theme]);

  // Start music on first user interaction (satisfies browser autoplay policy)
  useEffect(() => {
    function handleFirstInteraction() {
      if (!musicRef.current.playing) {
        musicRef.current.start();
        setMusicOn(true);
      }
    }
    document.addEventListener('click',      handleFirstInteraction, { once: true });
    document.addEventListener('touchstart', handleFirstInteraction, { once: true });
    document.addEventListener('keydown',    handleFirstInteraction, { once: true });
    return () => {
      document.removeEventListener('click',      handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
      document.removeEventListener('keydown',    handleFirstInteraction);
      musicRef.current.stop();
    };
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────────

  function handleSwipe(direction) {
    const [cardA, cardB] = pair;
    const [wId, lId]     = direction === 'right'
      ? [cardA.id, cardB.id]
      : [cardB.id, cardA.id];

    const newElos    = calcElo(elos, wId, lId);
    const key        = [cardA.id, cardB.id].sort().join('|');
    const newHistory = [...history, key];
    const newCount   = matchCount + 1;

    setElos(newElos);
    setHistory(newHistory);
    setMatchCount(newCount);

    if (newCount >= TOTAL_MATCHES) {
      setPhase('results');
      if (isConfigured) {
        setSaved('saving');
        const ranking = getRanking(PRODUCTS, newElos);
        saveResults(userName, ranking, newElos).then(({ error }) => {
          setSaved(error ? 'error' : 'saved');
        });
      }
    } else {
      setPair(getNextPair(PRODUCTS, newElos, newHistory, newCount, TOTAL_MATCHES));
    }
  }

  async function handleSave() {
    setSaved('saving');
    const ranking = getRanking(PRODUCTS, elos);
    const { error } = await saveResults(userName, ranking, elos);
    setSaved(error ? 'error' : 'saved');
  }

  function handleStart() {
    setPhase('swiping');
    if (!musicRef.current.playing) {
      musicRef.current.start();
      setMusicOn(true);
    }
  }

  function handleRestart() {
    setPhase('welcome');
    setElos(initElos(PRODUCTS));
    setHistory([]);
    setMatchCount(0);
    setPair(randomStartPair());
    setUserName('');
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
    <div style={{
      minHeight: '100vh',
      height: '100vh',
      background: theme.bg,
      transition: 'background 0.55s ease',
      fontFamily: 'var(--font-body)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Three.js animated background */}
      <StarField />

      {/* Floating control bar */}
      <div className="ctrl-bar">
        <button
          className="ctrl-btn"
          title={musicOn ? 'Mute music' : 'Play music'}
          onClick={toggleMusic}
          style={{ flexDirection: 'column', gap: '1px', fontSize: '13px', lineHeight: 1 }}
        >
          <span style={{ fontSize: '15px' }}>♫</span>
          <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.5px', opacity: 0.7 }}>
            {musicOn ? 'ON' : 'OFF'}
          </span>
        </button>
        <button
          className="ctrl-btn"
          title={`Theme: ${theme.name}`}
          onClick={toggleTheme}
        >
          <span style={{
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

      {/* Theme label (briefly shown on change) */}
      <div style={{
        position: 'fixed',
        top: 68,
        right: 14,
        fontSize: '11px',
        fontWeight: 700,
        color: theme.text,
        opacity: 0.5,
        zIndex: 200,
        pointerEvents: 'none',
      }}>
        {theme.name}
      </div>

      {/* Main content */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        paddingTop: '64px',
        paddingBottom: '24px',
        overflowY: 'auto',
      }}>
        {phase === 'welcome' && (
          <WelcomeScreen
            userName={userName}
            setUserName={setUserName}
            onStart={handleStart}
            theme={theme}
            productCount={PRODUCTS.length}
            totalMatches={TOTAL_MATCHES}
          />
        )}

        {phase === 'swiping' && (
          <SwipeScreen
            pair={pair}
            matchCount={matchCount}
            totalMatches={TOTAL_MATCHES}
            onSwipe={handleSwipe}
            userName={userName}
            theme={theme}
          />
        )}

        {phase === 'results' && (
          <ResultsScreen
            ranking={getRanking(PRODUCTS, elos)}
            elos={elos}
            userName={userName}
            theme={theme}
            saved={saved}
            onSave={handleSave}
            onRestart={handleRestart}
          />
        )}
      </div>
    </div>
  );
}
