import { useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

const FALLBACK_COLORS = ['#FFB3D9','#B3F0D9','#B3D4FF','#FFEE99','#E0B3FF','#FFD4B3'];

export default function SwipeCard({ product, opponent, onSwipe, theme }) {
  const [imgError, setImgError] = useState(false);
  const x        = useMotionValue(0);
  const rotate   = useTransform(x, [-220, 0, 220], [-22, 0, 22]);
  const winOp    = useTransform(x, [20,  100], [0, 1]);
  const nopeOp   = useTransform(x, [-100, -20], [1, 0]);

  async function handleDragEnd(_, info) {
    const { offset, velocity } = info;
    const power = Math.abs(offset.x) * Math.abs(velocity.x);

    if (power > 8000 || Math.abs(offset.x) > 110) {
      const dir = offset.x > 0 ? 'right' : 'left';
      await animate(x, dir === 'right' ? 650 : -650, {
        type: 'tween',
        duration: 0.32,
        ease: 'easeIn',
      });
      onSwipe(dir);
    } else {
      animate(x, 0, { type: 'spring', stiffness: 350, damping: 28 });
    }
  }

  const cardStyle = {
    position: 'absolute',
    width: '290px',
    borderRadius: '28px',
    background: theme.card,
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: `2.5px solid rgba(255,255,255,0.75)`,
    boxShadow: `0 20px 60px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.08)`,
    padding: '22px 22px 18px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
    cursor: 'grab',
    userSelect: 'none',
    touchAction: 'none',
  };


  return (
    <motion.div
      style={{ x, rotate, position: 'absolute', zIndex: 10 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileTap={{ cursor: 'grabbing' }}
    >
      <div style={cardStyle}>

        {/* WINNER stamp */}
        <motion.div
          className="stamp stamp-win"
          style={{ opacity: winOp }}
        >
          WINNER!
        </motion.div>

        {/* NOPE stamp */}
        <motion.div
          className="stamp stamp-nope"
          style={{ opacity: nopeOp }}
        >
          NOPE!
        </motion.div>

        {/* Product image with cute border */}
        <div
          className="lolly-img-frame"
          style={{
            width: '200px',
            height: '200px',
            borderColor: theme.border,
          }}
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImgError(true)}
            />
          ) : (
            <div style={{
              width: '100%',
              height: '100%',
              background: FALLBACK_COLORS[product.id % FALLBACK_COLORS.length],
              borderRadius: '17px',
            }} />
          )}
        </div>

        {/* Name */}
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          color: theme.text,
          textAlign: 'center',
          lineHeight: 1.2,
        }}>
          {product.name}
        </div>

        {/* vs chip */}
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: theme.text,
          opacity: 0.5,
          background: 'rgba(0,0,0,0.06)',
          borderRadius: '20px',
          padding: '5px 14px',
        }}>
          vs <strong style={{ opacity: 1 }}>{opponent?.name}</strong>
        </div>
      </div>
    </motion.div>
  );
}
