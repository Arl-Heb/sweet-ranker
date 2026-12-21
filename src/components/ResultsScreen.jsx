import { useState, useEffect } from 'react';
import { m } from 'framer-motion';
import { isConfigured } from '../lib/supabase';
import { toTiers } from '../lib/ranking';
import { drawShareImage, shareImage } from '../lib/shareImage';
import { burst, SPRINKLES } from '../lib/burst';

const MEDAL_COLORS = ['#E8A800', '#9AAABB', '#C07840'];
const TIER_COLORS  = { S: '#FF4F7B', A: '#FF9F2E', B: '#F5CF2B', C: '#5FCB6F', D: '#58A6FF' };

export default function ResultsScreen({
  ranking, scores, neverTried, rounds, gameLabel, userName, theme, saved, onSave, onRestart, desktop,
}) {
  const [view,    setView]    = useState('list'); // 'list' | 'tiers'
  const [copied,  setCopied]  = useState(false);
  const [sharing, setSharing] = useState(null);   // null | 'working' | 'done' | 'error'

  function copyResults() {
    const text =
      `${userName}'s Lolly Rankings\n\n` +
      ranking.map((p, i) => `${i + 1}. ${p.name}`).join('\n') +
      '\n\nLolly Ranker';
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });
  }

  async function handleShare() {
    setSharing('working');
    try {
      const blob = await drawShareImage({ ranking, userName, theme, subtitle: gameLabel && gameLabel !== 'Everything' ? gameLabel : 'Kiwi lolly rankings' });
      const safeName = userName.trim().replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'my';
      const outcome = await shareImage(blob, `${safeName}-lolly-rankings.png`);
      setSharing(outcome === 'cancelled' ? null : 'done');
      setTimeout(() => setSharing(null), 2400);
    } catch {
      setSharing('error');
    }
  }

  const winner = ranking[0];

  // Sprinkles rain down once when the results first appear
  useEffect(() => {
    const id = setTimeout(() => burst(0, 0, [theme.accent, ...SPRINKLES], { count: desktop ? 160 : 90, fall: true }), 350);
    return () => clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={desktop ? 'results results-desktop' : 'results'}
    >
      <div className="results-side">
        {/* Header with the winner */}
        <div className="results-head">
          <div className="results-kicker" style={{ color: theme.text }}>
            {userName}'s number one
          </div>
          {winner && (
            <m.div
              className="winner-card"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 18 }}
              style={{ borderColor: theme.accent, boxShadow: `0 10px 30px ${theme.accent}44` }}
            >
              <div className="lolly-img-frame" style={{ width: 76, height: 76, borderColor: theme.border, borderWidth: 4 }}>
                <img src={winner.image} alt="" style={{ padding: 6 }} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: theme.accent, lineHeight: 1.1 }}>
                  {winner.name}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: theme.text, opacity: 0.7, marginTop: 4 }}>
                  {gameLabel && gameLabel !== 'Everything' ? `${gameLabel}, ` : ''}ranked from {rounds} picks
                </div>
              </div>
            </m.div>
          )}
          {desktop && ranking.length > 2 && (
            <div className="runners-up">
              {ranking.slice(1, 3).map((p, i) => (
                <div key={p.id} className="runner-card">
                  <span className="rank-num" style={{ color: MEDAL_COLORS[i + 1] }}>{i + 2}</span>
                  <div className="lolly-img-frame" style={{ width: 56, height: 56, borderColor: theme.border, borderWidth: 3 }}>
                    <img src={p.thumb} alt="" decoding="async" style={{ padding: 5 }} />
                  </div>
                  <span className="runner-name" style={{ color: theme.text }}>{p.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {neverTried.length > 0 && (
          <details className="never-tried" style={{ color: theme.text }}>
            <summary>{neverTried.length} you've never tried</summary>
            <p>{neverTried.map(p => p.name).join(', ')}</p>
          </details>
        )}

        {/* Auto-save status */}
        {isConfigured && (
          <div className="save-status" style={{ textAlign: 'center', margin: '10px 0', minHeight: '20px' }} aria-live="polite">
            {saved === 'saving' && (
              <span style={{ fontSize: '12px', fontWeight: 700, color: theme.text, opacity: 0.6 }}>Saving...</span>
            )}
            {saved === 'saved' && (
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#108a50' }}>Saved</span>
            )}
            {saved === 'error' && (
              <span style={{ fontSize: '12px', fontWeight: 700 }}>
                <span style={{ color: '#c0203f' }}>Couldn't save. </span>
                <button onClick={onSave} className="link-btn" style={{ color: theme.accent }}>
                  Try again
                </button>
              </span>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="results-actions">
          <m.button
            onClick={handleShare}
            whileTap={{ scale: 0.96 }}
            disabled={sharing === 'working'}
            className="primary-btn"
            style={{ background: theme.accent, boxShadow: `0 6px 20px ${theme.accent}55` }}
          >
            {sharing === 'working' ? 'Making picture...' :
             sharing === 'done'    ? 'Done!' :
             sharing === 'error'   ? 'Try again' : 'Share picture'}
          </m.button>
          <div style={{ display: 'flex', gap: 10 }}>
            <m.button
              onClick={copyResults}
              whileTap={{ scale: 0.96 }}
              className="secondary-btn"
              style={{ color: copied ? '#108a50' : theme.text, flex: 1 }}
            >
              {copied ? 'Copied!' : 'Copy as text'}
            </m.button>
            <m.button
              onClick={onRestart}
              whileTap={{ scale: 0.96 }}
              className="secondary-btn"
              style={{ color: theme.text, flex: 1 }}
            >
              Play again
            </m.button>
          </div>
        </div>
      </div>

      <div className="results-main">
        {/* List / tiers switch */}
        <div className="view-switch" role="tablist" aria-label="Results view">
          {[['list', 'Full list'], ['tiers', 'Tier list']].map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={view === key}
              onClick={() => setView(key)}
              style={{
                background: view === key ? theme.accent : 'transparent',
                color: view === key ? 'white' : theme.text,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {view === 'list' ? (
          <ol className="rank-list">
            {ranking.map((product, i) => (
              <m.li
                key={product.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i, 15) * 0.035, duration: 0.3 }}
                className="rank-row"
                style={{
                  background: i === 0 ? 'rgba(255,255,255,0.95)' : theme.card,
                  borderColor: i === 0 ? theme.accent : 'rgba(255,255,255,0.55)',
                }}
              >
                <span
                  className="rank-num"
                  style={{ color: i < 3 ? MEDAL_COLORS[i] : theme.text, opacity: i < 3 ? 1 : 0.55 }}
                >
                  {i + 1}
                </span>
                <div className="lolly-img-frame" style={{ width: 44, height: 44, borderColor: theme.border, borderWidth: 3, flexShrink: 0 }}>
                  <img src={product.thumb} alt="" loading="lazy" decoding="async" style={{ padding: 4 }} />
                </div>
                <div style={{ flex: 1, fontWeight: 800, fontSize: 14, color: theme.text }}>
                  {product.name}
                </div>
                <div className="score-badge" style={{ color: theme.accent, background: `${theme.accent}18` }}>
                  {scores[product.id]}
                </div>
              </m.li>
            ))}
          </ol>
        ) : (
          <div className="tier-list">
            {toTiers(ranking).map((tier, row) => (
              <div key={tier.label} className="tier-row">
                <div className="tier-label" style={{ background: TIER_COLORS[tier.label] }}>{tier.label}</div>
                <div className="tier-items">
                  {tier.items.map((p, i) => (
                    <div key={p.id} className="tier-item" title={p.name} style={{ '--delay': `${Math.min(row * 4 + i, 40) * 22}ms` }}>
                      <div className="lolly-img-frame" style={{ width: 52, height: 52, borderColor: theme.border, borderWidth: 3 }}>
                        <img src={p.thumb} alt={p.name} loading="lazy" decoding="async" style={{ padding: 4 }} />
                      </div>
                      <span style={{ color: theme.text }}>{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </m.div>
  );
}
