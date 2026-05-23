import { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';

export default function SwipeScreen({ pair, matchCount, totalMatches, onSwipe, userName, theme }) {
  const [chosen,    setChosen]    = useState(null); // null | 'left' | 'right'
  const [animating, setAnimating] = useState(false);
  const [pairKey,   setPairKey]   = useState(0);

  const [left, right] = pair;
  const progress = (matchCount / totalMatches) * 100;

  // Tracks the horizontal pan offset
  const panX = useMotionValue(0);

  // Arrow visibility — brighter as you drag toward that side
  const leftArrowOp  = useTransform(panX, [-200, -40, 0,  40], [1.0, 0.6, 0.25, 0.1]);
  const rightArrowOp = useTransform(panX, [-40,    0, 40, 200], [0.1, 0.25, 0.6, 1.0]);

  // Card scale during drag — the "chosen" side grows, other shrinks
  const leftScale  = useTransform(panX, [-200, 0, 200], [1.1, 1, 0.88]);
  const rightScale = useTransform(panX, [-200, 0, 200], [0.88, 1, 1.1]);

  // "Winner" label fade in during drag (after threshold)
  const leftWinOp  = useTransform(panX, [-200, -70, 0], [1, 0.2, 0]);
  const rightWinOp = useTransform(panX, [0, 70, 200],   [0, 0.2, 1]);

  function handlePick(side) {
    if (animating) return;
    setAnimating(true);
    setChosen(side);
    animate(panX, 0, { duration: 0.18 });
    setTimeout(() => {
      onSwipe(side === 'left' ? 'right' : 'left');
      setPairKey(k => k + 1);
      setChosen(null);
      setAnimating(false);
    }, 450);
  }

  function handlePanEnd(_, info) {
    if (animating) return;
    if (Math.abs(info.offset.x) > 85) {
      handlePick(info.offset.x < 0 ? 'left' : 'right');
    } else {
      animate(panX, 0, { type: 'spring', stiffness: 380, damping: 30 });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', paddingTop: '4px' }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '15px', color: theme.text, opacity: 0.55, marginBottom: '8px' }}>
          {userName}'s Rankings
        </div>
        <div style={{ width: '220px', height: '5px', background: 'rgba(0,0,0,0.08)', borderRadius: '6px', overflow: 'hidden', margin: '0 auto 7px' }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{ height: '100%', background: `linear-gradient(90deg, ${theme.accent}, ${theme.border})`, borderRadius: '6px' }}
          />
        </div>
        <div style={{ fontSize: '12px', fontWeight: 700, color: theme.text, opacity: 0.4 }}>
          Round {matchCount + 1}
        </div>
      </div>

      {/* Swipe hint */}
      <div style={{ fontSize: '11px', fontWeight: 700, color: theme.text, opacity: 0.38, marginBottom: '16px', letterSpacing: '0.9px', textTransform: 'uppercase' }}>
        Swipe or tap to pick
      </div>

      {/* Pan-gesture container */}
      <div style={{ marginBottom: '20px' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={pairKey}
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.2 }}
            onPanStart={() => { if (!animating) panX.set(0); }}
            onPan={(_, info) => { if (!animating) panX.set(info.offset.x); }}
            onPanEnd={handlePanEnd}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', touchAction: 'none', userSelect: 'none', cursor: animating ? 'default' : 'grab' }}
            whileTap={animating ? {} : { cursor: 'grabbing' }}
          >
            {/* Left product card */}
            <motion.div style={{ scale: chosen ? (chosen === 'left' ? 1.06 : 0.92) : leftScale }}>
              <ProductCard
                product={left}
                state={chosen === null ? 'idle' : chosen === 'left' ? 'winner' : 'loser'}
                dragWinnerOp={chosen ? undefined : leftWinOp}
                onClick={() => handlePick('left')}
                theme={theme}
              />
            </motion.div>

            {/* VS divider — arrows hint at swipe direction */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flexShrink: 0, width: '32px' }}>
              <motion.div style={{ opacity: leftArrowOp }}>
                <Chevron dir="left" color={theme.accent} size={11} />
              </motion.div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 900, color: theme.text, opacity: 0.22, lineHeight: 1 }}>
                VS
              </div>
              <motion.div style={{ opacity: rightArrowOp }}>
                <Chevron dir="right" color={theme.accent} size={11} />
              </motion.div>
            </div>

            {/* Right product card */}
            <motion.div style={{ scale: chosen ? (chosen === 'right' ? 1.06 : 0.92) : rightScale }}>
              <ProductCard
                product={right}
                state={chosen === null ? 'idle' : chosen === 'right' ? 'winner' : 'loser'}
                dragWinnerOp={chosen ? undefined : rightWinOp}
                onClick={() => handlePick('right')}
                theme={theme}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pick buttons */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <PickBtn label="← This one" color={theme.accent} onClick={() => handlePick('left')}  disabled={animating} />
        <PickBtn label="This one →" color={theme.accent} onClick={() => handlePick('right')} disabled={animating} />
      </div>
    </motion.div>
  );
}

/* ── Sub-components ─────────────────────────────────────────────────────────── */

function ProductCard({ product, state, dragWinnerOp, onClick, theme }) {
  const [imgError, setImgError] = useState(false);
  const isWinner = state === 'winner';
  const isLoser  = state === 'loser';

  return (
    <motion.div
      onClick={onClick}
      animate={{
        opacity: isLoser ? 0.38 : 1,
      }}
      transition={{ duration: 0.22 }}
      style={{
        width:         'clamp(130px, 37vw, 158px)',
        borderRadius:  '20px',
        background:    theme.card,
        backdropFilter:'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: `2.5px solid ${
          isWinner ? 'rgba(50,205,120,0.9)' :
          isLoser  ? 'rgba(200,80,80,0.2)'  :
          'rgba(255,255,255,0.72)'
        }`,
        boxShadow: isWinner
          ? '0 0 28px rgba(50,205,120,0.38), 0 6px 20px rgba(0,0,0,0.1)'
          : '0 4px 18px rgba(0,0,0,0.09)',
        padding:      '14px 10px 12px',
        display:      'flex',
        flexDirection:'column',
        alignItems:   'center',
        gap:          '9px',
        cursor:       state === 'idle' ? 'pointer' : 'default',
        userSelect:   'none',
        position:     'relative',
        overflow:     'hidden',
        minHeight:    '190px',
        justifyContent: 'center',
        transition:   'border-color 0.22s, box-shadow 0.22s',
      }}
    >
      {/* Drag-winner flash (shows during swipe before committing) */}
      {dragWinnerOp && (
        <motion.div
          style={{
            position: 'absolute', inset: 0,
            background: 'rgba(50,205,120,0.18)',
            borderRadius: '18px',
            opacity: dragWinnerOp,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Winner label */}
      {isWinner && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700, color: 'rgba(20,160,90,1)', letterSpacing: '1.5px', textTransform: 'uppercase' }}
        >
          Winner
        </motion.div>
      )}

      <div className="lolly-img-frame" style={{ width: 'clamp(100px, 27vw, 120px)', height: 'clamp(100px, 27vw, 120px)', borderColor: theme.border, flexShrink: 0 }}>
        {!imgError ? (
          <img src={product.image} alt={product.name} onError={() => setImgError(true)} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: theme.accent + '22', borderRadius: '15px' }} />
        )}
      </div>

      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize:   'clamp(12px, 3.5vw, 15px)',
        color:      theme.text,
        textAlign:  'center',
        lineHeight: 1.25,
        minHeight:  '32px',
        display:    'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {product.name}
      </div>
    </motion.div>
  );
}

function PickBtn({ label, color, onClick, disabled }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.88 }}
      style={{
        padding:      '10px 16px',
        borderRadius: '22px',
        background:   `${color}1a`,
        border:       `2px solid ${color}44`,
        color,
        fontSize:     'clamp(11px, 3vw, 13px)',
        fontWeight:   800,
        letterSpacing:'0.4px',
        backdropFilter:'blur(8px)',
        cursor:       disabled ? 'not-allowed' : 'pointer',
        opacity:      disabled ? 0.45 : 1,
        whiteSpace:   'nowrap',
      }}
    >
      {label}
    </motion.button>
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
