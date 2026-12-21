import { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import { burst, SPRINKLES } from '../lib/burst';
import { minutesFor } from '../data/products';
import { useMediaQuery, PHONE } from '../lib/useMediaQuery';

// Little cheers on the way through, keyed by how far along the game is
const MILESTONES = [
  [0.25, 'A quarter done'],
  [0.5, 'Halfway there!'],
  [0.75, 'Nearly done!'],
];

function milestoneFor(round, total) {
  if (total - round === 5) return 'Just 5 to go!';
  const hit = MILESTONES.find(([at]) => round === Math.ceil(total * at));
  return hit ? hit[1] : null;
}

export default function SwipeScreen({
  pair, round, totalRounds, canUndo, canSkip, canFinishEarly, skippedCount,
  onPick, onNeverTried, onUndo, onFinishEarly, userName, theme,
  desktop, standings = [], recent = [],
}) {
  const [chosen,    setChosen]    = useState(null); // null | 'left' | 'right'
  const [animating, setAnimating] = useState(false);
  const [pairKey,   setPairKey]   = useState(0);
  const [cheer,     setCheer]     = useState(null);
  const stacked = useMediaQuery(PHONE) && !desktop;

  const left_ = totalRounds - round;
  const timeLeft = left_ <= 15 ? `${left_} to go` : `about ${minutesFor(left_)} min left`;

  // Show a cheer when a milestone is reached (not when undoing back to one)
  const lastRound = useRef(round);
  useEffect(() => {
    const forward = round > lastRound.current;
    lastRound.current = round;
    const text = forward ? milestoneFor(round, totalRounds) : null;
    if (!text) return;
    setCheer(text);
    const id = setTimeout(() => setCheer(null), 1700);
    return () => clearTimeout(id);
  }, [round, totalRounds]);

  const [left, right] = pair;
  const progress = Math.min(100, (round / totalRounds) * 100);

  const panX = useMotionValue(0);

  // Cards scale toward the dragged side
  const leftScale  = useTransform(panX, [-200, 0, 200], [1.12, 1, 0.88]);
  const rightScale = useTransform(panX, [-200, 0, 200], [0.88, 1, 1.12]);

  // Opacity dims the losing side during drag
  const leftFade  = useTransform(panX, [-200, -55, 0], [0.32, 0.72, 1]);
  const rightFade = useTransform(panX, [0, 55, 200],   [1, 0.72, 0.32]);

  // Green overlay on winner side during drag
  const leftWinOp  = useTransform(panX, [-200, -55, 0], [1, 0.2, 0]);
  const rightWinOp = useTransform(panX, [0, 55, 200],   [0, 0.2, 1]);

  // Chevron arrows brighten toward the dragged side
  const leftArrowOp  = useTransform(panX, [-200, -40, 0, 40], [1.0, 0.6, 0.22, 0.08]);
  const rightArrowOp = useTransform(panX, [-40, 0, 40, 200],  [0.08, 0.22, 0.6, 1.0]);

  const cardsRef = useRef(null);

  function handlePick(side) {
    if (animating) return;
    setAnimating(true);
    setChosen(side);
    const card = cardsRef.current?.querySelectorAll('.product-card')[side === 'left' ? 0 : 1];
    if (card) {
      const r = card.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.4, [theme.accent, ...SPRINKLES], { count: desktop ? 54 : 36 });
    }
    window.dispatchEvent(new CustomEvent('lolly:pick', { detail: { side: side === 'left' ? -1 : 1, color: theme.accent } }));
    animate(panX, 0, { duration: 0.18 });
    setTimeout(() => {
      onPick(side === 'left' ? left.id : right.id);
      setPairKey(k => k + 1);
      setChosen(null);
      setAnimating(false);
    }, 480);
  }

  function handleNeverTried(product) {
    if (animating || !canSkip) return;
    onNeverTried(product.id);
    setPairKey(k => k + 1);
  }

  function handleUndo() {
    if (animating || !canUndo) return;
    onUndo();
    setPairKey(k => k + 1);
  }

  // Arrow keys pick, Backspace or Z undoes. A ref keeps the listener current
  // without re-adding it every render.
  const keyHandler = useRef(null);
  keyHandler.current = (e) => {
    if (e.target.closest?.('input, textarea')) return;
    if (e.key === 'ArrowLeft' && e.shiftKey)  { e.preventDefault(); handleNeverTried(left); return; }
    if (e.key === 'ArrowRight' && e.shiftKey) { e.preventDefault(); handleNeverTried(right); return; }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); handlePick('left'); }
    if (e.key === 'ArrowRight') { e.preventDefault(); handlePick('right'); }
    if (e.key === 'Backspace' || e.key.toLowerCase() === 'z') { e.preventDefault(); handleUndo(); }
  };
  useEffect(() => {
    const listener = (e) => keyHandler.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  function handlePanEnd(_, info) {
    if (animating) return;
    if (Math.abs(info.offset.x) > 85 || Math.abs(info.velocity.x) > 400) {
      handlePick(info.offset.x < 0 || info.velocity.x < -200 ? 'left' : 'right');
    } else {
      animate(panX, 0, { type: 'spring', stiffness: 380, damping: 30 });
    }
  }

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={stacked ? 'swipe-layout is-stacked' : 'swipe-layout'}
    >
      {/* Frosted glass content panel */}
      <div className="swipe-panel" style={{
        background: 'rgba(255,255,255,0.22)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderRadius: '28px',
        padding: '20px 20px 18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
      }}>

      {/* Header */}
      <div className="swipe-head" style={{ color: theme.text }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '15px', color: theme.text, opacity: 0.9, marginBottom: '8px', textShadow: '0 1px 6px rgba(0,0,0,0.45)' }}>
          {userName}'s Rankings
        </div>
        <div className="round-count" style={{ color: theme.text }} aria-live="polite">
          <span>{Math.min(round + 1, totalRounds)} of {totalRounds}</span>
          <span className="time-left">{timeLeft}</span>
        </div>
        <div className="progress-track">
          <m.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{ height: '100%', background: `linear-gradient(90deg, ${theme.accent}, ${theme.border})`, borderRadius: '6px' }}
          />
        </div>
      </div>

      {/* Hint, swapped for a cheer at milestones */}
      <div className="swipe-hint" style={{ color: theme.text }} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {cheer ? (
            <m.span
              key={cheer}
              className="cheer"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              style={{ background: theme.accent }}
            >
              {cheer}
            </m.span>
          ) : (
            <m.span key="hint" className="hint-text" initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} exit={{ opacity: 0 }}>
              {desktop ? 'Click the one you\'d rather eat' : stacked ? 'Tap the one you\'d rather eat' : 'Swipe, tap or use the arrow keys'}
            </m.span>
          )}
        </AnimatePresence>
      </div>

      {/* Side-by-side cards with pan gesture */}
      <div ref={cardsRef} className={stacked ? 'cards cards-stacked' : 'cards'}>
        <AnimatePresence mode="wait">
          <m.div
            key={pairKey}
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="card-row"
            onPanStart={stacked ? undefined : () => { if (!animating) panX.set(0); }}
            onPan={stacked ? undefined : (_, info) => { if (!animating) panX.set(info.offset.x); }}
            onPanEnd={stacked ? undefined : handlePanEnd}
            style={{
              touchAction: stacked ? 'manipulation' : 'none',
              cursor: animating || stacked ? 'default' : 'grab',
            }}
            whileTap={animating || stacked ? {} : { cursor: 'grabbing' }}
          >
            {/* Left card */}
            <m.div style={{
              scale:   chosen ? (chosen === 'left'  ? 1.08 : 0.89) : leftScale,
              opacity: chosen ? (chosen === 'left'  ? 1    : 0.30) : leftFade,
            }}>
              <ProductCard
                product={left}
                isWinner={chosen === 'left'}
                isLoser={chosen === 'right'}
                winOp={chosen ? undefined : leftWinOp}
                onClick={() => handlePick('left')}
                onSkip={stacked && canSkip && !animating ? () => handleNeverTried(left) : null}
                theme={theme}
              />
            </m.div>

            {/* VS divider */}
            <div className="vs-divider">
              <m.div style={{ opacity: leftArrowOp }}>
                <Chevron dir="left" color={theme.accent} size={11} />
              </m.div>
              <div className="vs-badge" style={{ color: theme.text }}>
                VS
              </div>
              <m.div style={{ opacity: rightArrowOp }}>
                <Chevron dir="right" color={theme.accent} size={11} />
              </m.div>
            </div>

            {/* Right card */}
            <m.div style={{
              scale:   chosen ? (chosen === 'right' ? 1.08 : 0.89) : rightScale,
              opacity: chosen ? (chosen === 'right' ? 1    : 0.30) : rightFade,
            }}>
              <ProductCard
                product={right}
                isWinner={chosen === 'right'}
                isLoser={chosen === 'left'}
                winOp={chosen ? undefined : rightWinOp}
                onClick={() => handlePick('right')}
                onSkip={stacked && canSkip && !animating ? () => handleNeverTried(right) : null}
                theme={theme}
              />
            </m.div>
          </m.div>
        </AnimatePresence>
      </div>

      {/* Pick buttons (on desktop the cards themselves are the buttons) */}
      <div className="pick-buttons">
        <PickBtn label="← This one" color={theme.accent} onClick={() => handlePick('left')}  disabled={animating} />
        <PickBtn label="This one →" color={theme.accent} onClick={() => handlePick('right')} disabled={animating} />
      </div>

      {/* Never tried: takes a lolly out of the game instead of guessing.
          On phones this is a button on each card instead. */}
      <div className="never-tried-row">
        <button className="text-btn" style={{ color: theme.text }} onClick={() => handleNeverTried(left)} disabled={animating || !canSkip}>
          Never tried {left.name}
        </button>
        <button className="text-btn" style={{ color: theme.text }} onClick={() => handleNeverTried(right)} disabled={animating || !canSkip}>
          Never tried {right.name}
        </button>
      </div>

      <div className="swipe-footer">
        <button className="chip-btn" style={{ color: theme.text }} onClick={handleUndo} disabled={animating || !canUndo}>
          ↶ Undo
        </button>
        {canFinishEarly && (
          <button className="chip-btn" style={{ color: theme.text }} onClick={onFinishEarly} disabled={animating}>
            See results now
          </button>
        )}
      </div>
      {skippedCount > 0 && (
        <div className="skipped-note" style={{ color: theme.text }}>
          {skippedCount} {skippedCount === 1 ? 'lolly' : 'lollies'} set aside as never tried
        </div>
      )}

      {desktop && (
        <div className="key-legend" style={{ color: theme.text }}>
          <span><kbd>←</kbd><kbd>→</kbd> pick</span>
          <span><kbd>Shift</kbd>+<kbd>←</kbd><kbd>→</kbd> never tried</span>
          <span><kbd>Z</kbd> undo</span>
        </div>
      )}

      </div>{/* end frosted panel */}

      {desktop && (
        <aside className="swipe-aside" style={{ color: theme.text }}>
          <section>
            <h2>Your top {standings.length || 8} so far</h2>
            {standings.length === 0 ? (
              <p className="aside-empty">Make a few picks and your favourites show up here.</p>
            ) : (
              <ol className="standings">
                {standings.map((p, i) => (
                  <m.li key={p.id} layout transition={{ type: 'spring', stiffness: 500, damping: 40 }}>
                    <span className="standings-num" style={{ color: theme.accent }}>{i + 1}</span>
                    <img src={p.thumb} alt="" decoding="async" />
                    <span className="standings-name">{p.name}</span>
                  </m.li>
                ))}
              </ol>
            )}
          </section>
          {recent.length > 0 && (
            <section>
              <h2>Last picks</h2>
              <ul className="recent">
                {recent.map(({ winner, loser, key }) => (
                  <li key={key}>
                    <strong>{winner.name}</strong>
                    <span> over {loser.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      )}
    </m.div>
  );
}

/* ── Sub-components ─────────────────────────────────────────────────────────── */

function ProductCard({ product, isWinner, isLoser, winOp, onClick, onSkip, theme }) {
  const [imgError, setImgError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const open = !isWinner && !isLoser;

  // With a mouse, the card leans towards the pointer and catches the light
  function handleTilt(e) {
    if (e.pointerType !== 'mouse' || !open) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
  }
  function resetTilt(e) {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  return (
    <m.div
      onClick={onClick}
      onPointerMove={handleTilt}
      onPointerLeave={resetTilt}
      transition={{ duration: 0.22 }}
      className={`product-card${open ? ' is-open' : ''}`}
      style={{
        '--card-glow': `${theme.accent}55`,
        borderRadius: '22px',
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: `2.5px solid ${
          isWinner ? 'rgba(20,190,85,0.9)' :
          isLoser  ? 'rgba(200,60,60,0.2)' :
          'rgba(255,255,255,0.72)'
        }`,
        boxShadow: isWinner
          ? '0 0 32px rgba(20,190,85,0.4), 0 8px 24px rgba(0,0,0,0.12)'
          : '0 4px 18px rgba(0,0,0,0.09)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '11px',
        cursor: (!isWinner && !isLoser) ? 'pointer' : 'default',
        userSelect: 'none',
        position: 'relative',
        overflow: 'hidden',
        justifyContent: 'center',
      }}
    >
      {/* Green wash while dragging toward this card */}
      {winOp && (
        <m.div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(20,190,85,0.16)',
          borderRadius: '20px',
          opacity: winOp,
          pointerEvents: 'none',
        }} />
      )}

      {/* WINNER stamp on commit */}
      {isWinner && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center', paddingTop: '14px', zIndex: 10, pointerEvents: 'none' }}>
          <m.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            style={{
              border: '2.5px solid rgba(20,190,85,0.9)',
              borderRadius: '8px',
              padding: '3px 12px',
              rotate: -11,
            }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 900, color: 'rgba(10,165,70,1)', letterSpacing: '2px' }}>
              WINNER
            </span>
          </m.div>
        </div>
      )}

      {/* NOPE stamp on commit */}
      {isLoser && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center', paddingTop: '14px', zIndex: 10, pointerEvents: 'none' }}>
          <m.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            style={{
              border: '2.5px solid rgba(210,50,50,0.7)',
              borderRadius: '8px',
              padding: '3px 12px',
              rotate: 11,
            }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 900, color: 'rgba(195,40,40,0.9)', letterSpacing: '2px' }}>
              NOPE
            </span>
          </m.div>
        </div>
      )}

      <div className="card-glare" aria-hidden="true" />

      {onSkip && open && (
        <button
          className="card-skip"
          style={{ color: theme.text }}
          onClick={e => { e.stopPropagation(); onSkip(); }}
          aria-label={`Never tried ${product.name}`}
        >
          Never tried
        </button>
      )}

      <div className={`lolly-img-frame card-img${loaded ? '' : ' is-loading'}`} style={{ borderColor: theme.border }}>
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            decoding="async"
            className={loaded ? 'is-loaded' : undefined}
            ref={img => { if (img?.complete && img.naturalWidth && !loaded) setLoaded(true); }}
            onLoad={() => setLoaded(true)}
            onError={() => setImgError(true)}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: theme.accent + '22', borderRadius: '15px' }} />
        )}
      </div>

      <div className="card-name" style={{
        fontFamily: 'var(--font-display)',
        color: theme.text,
        textAlign: 'center',
        lineHeight: 1.25,
        minHeight: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textShadow: '0 1px 3px rgba(0,0,0,0.18)',
      }}>
        {product.name}
      </div>
    </m.div>
  );
}

function PickBtn({ label, color, onClick, disabled }) {
  return (
    <m.button
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.88 }}
      style={{
        padding: '11px 18px',
        borderRadius: '24px',
        background: color,
        border: `2px solid ${color}`,
        color: 'white',
        fontSize: 'clamp(11px, 3vw, 13px)',
        fontWeight: 900,
        letterSpacing: '0.4px',
        boxShadow: `0 2px 12px rgba(0,0,0,0.35)`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.42 : 1,
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-display)',
        textShadow: '0 1px 3px rgba(0,0,0,0.25)',
      }}
    >
      {label}
    </m.button>
  );
}

function Chevron({ dir, color, size = 13 }) {
  const h = size * 1.7;
  const mid = h / 2;
  const d = dir === 'left'
    ? `M${size * 0.8} ${size * 0.3} L${size * 0.2} ${mid} L${size * 0.8} ${h - size * 0.3}`
    : `M${size * 0.2} ${size * 0.3} L${size * 0.8} ${mid} L${size * 0.2} ${h - size * 0.3}`;
  return (
    <svg width={size} height={h} viewBox={`0 0 ${size} ${h}`} fill="none">
      <path d={d} stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
