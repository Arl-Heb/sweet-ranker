import { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';

export default function SwipeScreen({ pair, matchCount, totalMatches, onSwipe, userName, theme }) {
  const [animating, setAnimating] = useState(false);
  const [pairKey,   setPairKey]   = useState(0);

  // pair[0] = front card (draggable). swipe right → pair[0] wins, swipe left → pair[1] wins.
  const [front, back] = pair;
  const progress = (matchCount / totalMatches) * 100;

  const x      = useMotionValue(0);
  const rotate = useTransform(x, [-240, 0, 240], [-22, 0, 22]);

  // Stamps fade in after 40px of drag
  const winOp  = useTransform(x, [40, 110],   [0, 1], { clamp: true });
  const nopeOp = useTransform(x, [-110, -40], [1, 0], { clamp: true });

  // Back card rises and scales up as front card moves away
  const backScale = useTransform(x, [-220, 0, 220], [1.0, 0.92, 1.0]);
  const backY     = useTransform(x, [-220, 0, 220], [5, 16, 5]);

  function commit(dir) {
    if (animating) return;
    setAnimating(true);
    animate(x, dir === 'right' ? 720 : -720, { duration: 0.38, ease: [0.25, 0.1, 0.9, 1] });
    setTimeout(() => {
      onSwipe(dir);
      x.set(0);
      setPairKey(k => k + 1);
      setAnimating(false);
    }, 410);
  }

  function handlePanEnd(_, info) {
    if (animating) return;
    const { offset, velocity } = info;
    if (Math.abs(offset.x) > 100 || Math.abs(velocity.x) > 450) {
      commit(offset.x > 0 || velocity.x > 200 ? 'right' : 'left');
    } else {
      animate(x, 0, { type: 'spring', stiffness: 380, damping: 32 });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', paddingTop: '4px' }}
    >
      {/* Progress header */}
      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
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
        <div style={{ fontSize: '11px', fontWeight: 700, color: theme.text, opacity: 0.35 }}>
          Round {matchCount + 1} of {totalMatches}
        </div>
      </div>

      {/* Card stack */}
      <div style={{ position: 'relative', width: 'clamp(260px, 76vw, 320px)', height: 'clamp(340px, 90vw, 400px)', marginBottom: '18px' }}>

        {/* Back card — peeks below front, rises as front moves */}
        <motion.div
          key={pairKey + 'b'}
          style={{
            position: 'absolute',
            inset: 0,
            scale: backScale,
            y: backY,
            zIndex: 1,
          }}
        >
          <ProductCard product={back} theme={theme} isBack />
        </motion.div>

        {/* Front card — draggable */}
        <AnimatePresence mode="wait">
          <motion.div
            key={pairKey + 'f'}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, transition: { duration: 0.2 } }}
            style={{
              position: 'absolute',
              inset: 0,
              x,
              rotate,
              zIndex: 2,
              touchAction: 'none',
              userSelect: 'none',
              cursor: animating ? 'default' : 'grab',
            }}
            onPanStart={() => { if (!animating) x.set(0); }}
            onPan={(_, info) => { if (!animating) x.set(info.offset.x); }}
            onPanEnd={handlePanEnd}
            whileTap={animating ? {} : { cursor: 'grabbing' }}
          >
            {/* WINNER stamp — appears when dragging right */}
            <motion.div style={{
              position: 'absolute', top: '20px', left: '18px', zIndex: 10,
              border: '3px solid rgba(20,190,85,0.92)',
              borderRadius: '10px',
              padding: '4px 14px',
              opacity: winOp,
              rotate: -14,
              pointerEvents: 'none',
            }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '21px', fontWeight: 900, color: 'rgba(10,165,70,1)', letterSpacing: '2px' }}>
                WINNER
              </span>
            </motion.div>

            {/* NOPE stamp — appears when dragging left */}
            <motion.div style={{
              position: 'absolute', top: '20px', right: '18px', zIndex: 10,
              border: '3px solid rgba(225,45,65,0.92)',
              borderRadius: '10px',
              padding: '4px 14px',
              opacity: nopeOp,
              rotate: 14,
              pointerEvents: 'none',
            }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '21px', fontWeight: 900, color: 'rgba(205,35,55,1)', letterSpacing: '2px' }}>
                NOPE
              </span>
            </motion.div>

            <ProductCard product={front} theme={theme} isBack={false} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* VS name hints */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
        <div style={{ textAlign: 'right', maxWidth: '130px' }}>
          <div style={{ fontSize: '9px', fontWeight: 800, color: '#e04060', opacity: 0.8, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '2px' }}>
            ← swipe left
          </div>
          <div style={{ fontSize: '13px', fontWeight: 800, color: theme.text, opacity: 0.72, lineHeight: 1.2 }}>
            {back.name}
          </div>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', color: theme.text, opacity: 0.18, flexShrink: 0 }}>vs</div>
        <div style={{ textAlign: 'left', maxWidth: '130px' }}>
          <div style={{ fontSize: '9px', fontWeight: 800, color: '#20b868', opacity: 0.8, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '2px' }}>
            swipe right →
          </div>
          <div style={{ fontSize: '13px', fontWeight: 800, color: theme.text, opacity: 0.72, lineHeight: 1.2 }}>
            {front.name}
          </div>
        </div>
      </div>

      {/* Pick buttons */}
      <div style={{ display: 'flex', gap: '20px' }}>
        <PickBtn label="← Nope" color="#e04060" onClick={() => commit('left')}  disabled={animating} />
        <PickBtn label="Pick →" color="#20b868" onClick={() => commit('right')} disabled={animating} />
      </div>
    </motion.div>
  );
}

/* ── Sub-components ─────────────────────────────────────────────────────────── */

function ProductCard({ product, theme, isBack }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      borderRadius: '26px',
      background: theme.card,
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: `2.5px solid ${isBack ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.75)'}`,
      boxShadow: isBack
        ? '0 2px 10px rgba(0,0,0,0.06)'
        : '0 10px 40px rgba(0,0,0,0.15)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '18px',
      padding: '28px 22px 22px',
      overflow: 'hidden',
      pointerEvents: isBack ? 'none' : 'auto',
    }}>
      <div className="lolly-img-frame" style={{
        width: 'clamp(150px, 46vw, 195px)',
        height: 'clamp(150px, 46vw, 195px)',
        borderColor: isBack ? theme.border + '88' : theme.border,
        flexShrink: 0,
      }}>
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImgError(true)}
            style={{ opacity: isBack ? 0.65 : 1 }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: theme.accent + '22', borderRadius: '15px' }} />
        )}
      </div>

      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(17px, 5.5vw, 23px)',
        color: theme.text,
        textAlign: 'center',
        lineHeight: 1.2,
        opacity: isBack ? 0.55 : 1,
      }}>
        {product.name}
      </div>
    </div>
  );
}

function PickBtn({ label, color, onClick, disabled }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.88 }}
      style={{
        padding: '13px 30px',
        borderRadius: '30px',
        background: `${color}1c`,
        border: `2.5px solid ${color}55`,
        color,
        fontSize: '14px',
        fontWeight: 900,
        letterSpacing: '0.5px',
        backdropFilter: 'blur(8px)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.42 : 1,
        fontFamily: 'var(--font-display)',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </motion.button>
  );
}
