import { useState } from 'react';
import { motion } from 'framer-motion';
import { isConfigured } from '../lib/supabase';

const MEDAL_COLORS  = ['#E8A800', '#9AAABB', '#C07840'];
const MEDAL_LABELS  = ['#1', '#2', '#3'];

export default function ResultsScreen({
  ranking, elos, userName, theme, saved, onSave, onRestart,
}) {
  const [copied, setCopied] = useState(false);

  function copyResults() {
    const text =
      `${userName}'s Lolly Rankings\n\n` +
      ranking.map((p, i) => `${i + 1}. ${p.name} (${elos[p.id]} pts)`).join('\n') +
      '\n\n— Sweet Ranker';
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });
  }

  const cardStyle = (i) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 14px',
    borderRadius: '16px',
    background: i === 0
      ? `linear-gradient(135deg, ${theme.accent}22, ${theme.border}33)`
      : theme.card,
    backdropFilter: 'blur(10px)',
    border: i === 0
      ? `1.5px solid ${theme.accent}55`
      : '1.5px solid rgba(255,255,255,0.55)',
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      style={{ width: '100%', maxWidth: '350px' }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '22px' }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2 }}
          style={{ marginBottom: '8px', display: 'inline-block' }}
        >
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <path d="M24 4l5.5 11.2 12.3 1.8-8.9 8.7 2.1 12.2L24 32.1l-11 5.8 2.1-12.2-8.9-8.7 12.3-1.8z"
              fill={theme.accent} opacity="0.88"/>
            <path d="M24 4l5.5 11.2 12.3 1.8-8.9 8.7 2.1 12.2L24 32.1l-11 5.8 2.1-12.2-8.9-8.7 12.3-1.8z"
              fill="white" opacity="0.15"/>
          </svg>
        </motion.div>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '28px',
          color: theme.accent,
          marginBottom: '2px',
          textShadow: `0 2px 10px ${theme.accent}44`,
        }}>
          {userName}'s Results!
        </h2>
        <p style={{ fontSize: '13px', color: theme.text, opacity: 0.5, fontWeight: 600 }}>
          Definitive lolly ranking
        </p>
      </div>

      {/* Ranking list */}
      <div
        className="rank-list"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          marginBottom: '20px',
          maxHeight: '340px',
          paddingRight: '2px',
        }}
      >
        {ranking.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
            style={cardStyle(i)}
          >
            {/* Medal / number */}
            {i < 3 ? (
              <span style={{
                fontSize: '13px',
                fontWeight: 900,
                color: MEDAL_COLORS[i],
                minWidth: '32px',
                textAlign: 'center',
                textShadow: `0 1px 4px ${MEDAL_COLORS[i]}88`,
                fontFamily: 'var(--font-display)',
              }}>
                {MEDAL_LABELS[i]}
              </span>
            ) : (
              <span style={{
                fontSize: '14px',
                fontWeight: 800,
                color: theme.text,
                opacity: 0.4,
                minWidth: '32px',
                textAlign: 'center',
              }}>
                {i + 1}
              </span>
            )}

            {/* Thumbnail */}
            <div
              className="lolly-img-frame"
              style={{ width: '44px', height: '44px', borderColor: theme.border, flexShrink: 0 }}
            >
              <img
                src={product.image}
                alt={product.name}
                style={{ padding: '4px' }}
                onError={e => { e.target.style.display = 'none'; }}
              />
            </div>

            {/* Name */}
            <div style={{ flex: 1, fontWeight: 800, fontSize: '14px', color: theme.text }}>
              {product.name}
            </div>

            {/* Score badge */}
            <div style={{
              fontSize: '11px',
              fontWeight: 700,
              color: theme.accent,
              background: `${theme.accent}18`,
              padding: '3px 9px',
              borderRadius: '10px',
              flexShrink: 0,
            }}>
              {elos[product.id]}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '10px' }}>
        {isConfigured && (
          <motion.button
            onClick={onSave}
            disabled={saved === 'saving' || saved === 'saved'}
            whileTap={{ scale: 0.96 }}
            style={{
              flex: 1,
              padding: '14px 0',
              borderRadius: '16px',
              fontWeight: 800,
              fontSize: '14px',
              background: saved === 'saved'
                ? 'rgba(60,210,140,0.2)'
                : `linear-gradient(135deg, ${theme.accent}, ${theme.accent}bb)`,
              color: saved === 'saved' ? '#20c070' : 'white',
              boxShadow: saved === 'saved' ? 'none' : `0 5px 20px ${theme.accent}44`,
              border: saved === 'saved' ? '1.5px solid rgba(60,210,140,0.4)' : 'none',
              cursor: saved === 'saving' || saved === 'saved' ? 'default' : 'pointer',
            }}
          >
            {saved === 'saving' ? 'Saving...'
              : saved === 'saved' ? 'Saved!'
              : saved === 'error' ? 'Error — retry?'
              : 'Save Results'}
          </motion.button>
        )}

        <motion.button
          onClick={copyResults}
          whileTap={{ scale: 0.96 }}
          style={{
            flex: isConfigured ? 0 : 1,
            padding: '14px 18px',
            borderRadius: '16px',
            fontWeight: 800,
            fontSize: '14px',
            background: copied ? 'rgba(60,210,140,0.15)' : theme.btnBg,
            color: copied ? '#20c070' : theme.text,
            border: `1.5px solid ${copied ? 'rgba(60,210,140,0.4)' : 'rgba(255,255,255,0.55)'}`,
            backdropFilter: 'blur(10px)',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {copied ? 'Copied!' : isConfigured ? 'Copy' : 'Copy Results'}
        </motion.button>

        <motion.button
          onClick={onRestart}
          whileTap={{ scale: 0.96 }}
          style={{
            padding: '14px 18px',
            borderRadius: '16px',
            fontWeight: 800,
            fontSize: '14px',
            background: 'rgba(255,255,255,0.35)',
            border: '1.5px solid rgba(255,255,255,0.55)',
            backdropFilter: 'blur(10px)',
            color: theme.text,
          }}
        >
          Again
        </motion.button>
      </div>

      {!isConfigured && (
        <p style={{
          marginTop: '12px',
          fontSize: '11px',
          color: theme.text,
          opacity: 0.4,
          textAlign: 'center',
          fontWeight: 600,
        }}>
          Add Supabase keys to .env to save results to your database
        </p>
      )}
    </motion.div>
  );
}
