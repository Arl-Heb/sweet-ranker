// A short burst of sprinkles from a point on the screen, drawn on a throwaway
// canvas. Does nothing for people who turn motion off.

const SHAPES = ['rect', 'circle', 'rect'];

export function burst(x, y, colors, { count = 46, spread = 1, fall = false } = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.className = 'burst-canvas';
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const bits = Array.from({ length: count }, () => {
    const angle = fall ? Math.PI / 2 + (Math.random() - 0.5) * 0.6 : Math.random() * Math.PI * 2;
    const speed = fall ? 2 + Math.random() * 3 : (4 + Math.random() * 7) * spread;
    return {
      x: fall ? Math.random() * window.innerWidth : x,
      y: fall ? -20 - Math.random() * window.innerHeight * 0.5 : y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (fall ? 0 : 3),
      size: 5 + Math.random() * 6,
      spin: (Math.random() - 0.5) * 0.4,
      angle: Math.random() * Math.PI,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    };
  });

  const life = fall ? 2600 : 1100;
  const start = performance.now();
  let last = start;

  const frame = now => {
    const t = now - start;
    const step = Math.min((now - last) / 16.7, 3);
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - life * 0.6) / (life * 0.4));
    for (const b of bits) {
      b.vy += 0.32 * step;
      b.vx *= 0.985;
      b.x += b.vx * step;
      b.y += b.vy * step;
      b.angle += b.spin * step;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      if (b.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, b.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-b.size / 2, -b.size / 5, b.size, b.size / 2.5);
      }
      ctx.restore();
    }
    if (t < life) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

export const SPRINKLES = ['#FF1493', '#FFD400', '#00D98B', '#2F8CFF', '#A63BFF', '#FF6A00', '#FFFFFF'];
