import { useState, useEffect } from 'react';
import { m } from 'framer-motion';
import { LENGTHS, GAMES, roundsFor, minutesFor, lolliesFor } from '../data/products';

export default function WelcomeScreen({
  userName, setUserName, lengthKey, setLengthKey, gameKey, setGameKey, onStart, savedGame, onResume, theme,
  products = [], desktop,
}) {
  const resumeRound = savedGame ? savedGame.events.filter(e => e.type === 'pick').length : 0;
  const lollyCount = lolliesFor(gameKey).length;
  const byId = new Map(products.map(p => [p.id, p]));

  const inputStyle = {
    width: '100%',
    padding: '18px 24px',
    fontSize: '19px',
    fontWeight: 700,
    background: theme.card,
    backdropFilter: 'blur(14px)',
    border: `2px solid ${theme.border}`,
    borderRadius: '18px',
    color: theme.text,
    outline: 'none',
    textAlign: 'center',
    marginBottom: '14px',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  };

  const btnStyle = {
    width: '100%',
    padding: '20px',
    fontSize: '21px',
    fontWeight: 900,
    fontFamily: 'var(--font-display)',
    borderRadius: '18px',
    background: userName.trim()
      ? `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)`
      : 'rgba(0,0,0,0.08)',
    color: userName.trim() ? 'white' : 'rgba(0,0,0,0.3)',
    boxShadow: userName.trim() ? `0 6px 24px ${theme.accent}55` : 'none',
    transition: 'all 0.2s ease',
    cursor: userName.trim() ? 'pointer' : 'not-allowed',
    letterSpacing: '0.5px',
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={desktop ? 'welcome welcome-desktop' : 'welcome'}
    >
      <div className="welcome-form">
      {/* Logo + title block — frosted so candy shapes don't bleed through */}
      <div className="welcome-logo">
        <m.div
          className="welcome-mark"
          animate={{ rotate: [0, -8, 8, -5, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.5 }}
        >
          <svg viewBox="0 0 60 80" fill="none">
            <circle cx="30" cy="27" r="24" fill={theme.accent} opacity="0.9" />
            <circle cx="21" cy="19" r="9"  fill="white"       opacity="0.18" />
            <circle cx="37" cy="34" r="5"  fill="white"       opacity="0.11" />
            <rect   x="27"  y="49" width="6" height="28" rx="3" fill={theme.border} opacity="0.9" />
          </svg>
        </m.div>

        <h1 className="welcome-title" style={{ color: theme.accent, textShadow: `0 2px 12px ${theme.accent}55` }}>
          Lolly Ranker
        </h1>

        <p style={{
          fontSize: '15px',
          color: theme.text,
          opacity: 0.75,
          marginBottom: '0',
          fontWeight: 600,
        }}>
          Rank your favourite lollies!
        </p>
      </div>

      {savedGame && (
        <m.button
          className="resume-btn"
          onClick={onResume}
          whileTap={{ scale: 0.97 }}
          style={{ color: theme.text, borderColor: theme.accent }}
        >
          Carry on {savedGame.userName}'s game
          <span>{resumeRound} rounds in</span>
        </m.button>
      )}

      {/* Name input */}
      <input
        type="text"
        aria-label="Your name"
        placeholder="Enter your name..."
        value={userName}
        maxLength={30}
        onChange={e => setUserName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && userName.trim() && onStart()}
        style={inputStyle}
        onFocus={e => {
          e.target.style.borderColor = theme.accent;
          e.target.style.boxShadow   = `0 0 0 3px ${theme.accent}33`;
        }}
        onBlur={e => {
          e.target.style.borderColor = theme.border;
          e.target.style.boxShadow   = 'none';
        }}
      />

      {/* Which lollies */}
      <div className="game-picker" role="radiogroup" aria-label="Which lollies">
        {GAMES.map(g => {
          const on = g.key === gameKey;
          const cover = byId.get(g.cover);
          return (
            <button
              key={g.key}
              role="radio"
              aria-checked={on}
              onClick={() => setGameKey(g.key)}
              className={on ? 'is-on' : undefined}
              style={{
                color: on ? 'white' : theme.text,
                background: on ? theme.accent : theme.card,
                borderColor: on ? theme.accent : 'rgba(255,255,255,0.6)',
              }}
            >
              {cover && <img src={cover.thumb} alt="" decoding="async" />}
              <span className="game-name">{g.label}</span>
              <span className="game-count">{lolliesFor(g.key).length} lollies</span>
            </button>
          );
        })}
      </div>

      {/* Game length */}
      <div className="length-picker" role="radiogroup" aria-label="Game length">
        {LENGTHS.map(l => {
          const on = l.key === lengthKey;
          return (
            <button
              key={l.key}
              role="radio"
              aria-checked={on}
              onClick={() => setLengthKey(l.key)}
              style={{
                background: on ? theme.accent : theme.card,
                color: on ? 'white' : theme.text,
                borderColor: on ? theme.accent : 'rgba(255,255,255,0.6)',
              }}
            >
              {l.label}
              <span>about {minutesFor(roundsFor(l.key, lollyCount))} min</span>
            </button>
          );
        })}
      </div>

      {/* Start button */}
      <m.button
        onClick={() => userName.trim() && onStart()}
        disabled={!userName.trim()}
        style={btnStyle}
        whileTap={userName.trim() ? { scale: 0.96 } : {}}
      >
        Let's Go!
      </m.button>

      {/* Info */}
      <p style={{
        marginTop: '20px',
        fontSize: '13px',
        lineHeight: 1.5,
        color: theme.text,
        opacity: 0.75,
        fontWeight: 600,
      }}>
        {roundsFor(lengthKey, lollyCount)} quick picks between two lollies. Haven't tried one? Set it aside and the game gets shorter.
      </p>

      <p style={{ marginTop: '10px', fontSize: '11px', color: theme.text, opacity: 0.6 }}>
        Many lolly photos are from{' '}
        <a href="https://github.com/Arl-Heb/sweet-ranker/blob/main/public/lollies/CREDITS.md" target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
          Open Food Facts (CC BY-SA)
        </a>
      </p>
      </div>

      {desktop && <LollyWall products={products} theme={theme} />}
    </m.div>
  );
}

// A grid of the real lolly photos beside the start form on wide screens.
// Every few seconds one tile flips over to a different lolly.
function LollyWall({ products, theme }) {
  const [picks, setPicks] = useState(
    () => [...products].sort(() => Math.random() - 0.5).slice(0, 16),
  );
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setPicks(current => {
        const shown = new Set(current.map(p => p.id));
        const spare = products.filter(p => !shown.has(p.id));
        if (!spare.length) return current;
        const next = [...current];
        next[Math.floor(Math.random() * next.length)] = spare[Math.floor(Math.random() * spare.length)];
        return next;
      });
      setSwapped(true);
    }, 2600);
    return () => clearInterval(id);
  }, [products]);

  return (
    <div className="lolly-wall" aria-hidden="true">
      {picks.map((p, i) => (
        <m.div
          key={p.id}
          className="lolly-wall-item"
          initial={swapped ? { opacity: 0, rotateY: 90 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, rotateY: 0, rotate: (i % 5) - 2 }}
          whileHover={{ rotate: 0, scale: 1.06 }}
          transition={swapped ? { duration: 0.45, ease: 'easeOut' } : { delay: 0.2 + i * 0.04, duration: 0.4 }}
          style={{ borderColor: theme.border }}
        >
          <img src={p.thumb} alt="" decoding="async" />
          <span style={{ color: theme.text }}>{p.name}</span>
        </m.div>
      ))}
    </div>
  );
}
