// Draws the top of a ranking onto a canvas so it can be shared as a picture

const W = 1080, H = 1350;

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Pulls the hex colours out of a theme's CSS gradient
function gradientStops(css) {
  return css.match(/#[0-9a-f]{6}/gi) ?? ['#FF7DC8', '#E880FF'];
}

export async function drawShareImage({ ranking, userName, theme, subtitle = 'Kiwi lolly rankings', count = 10 }) {
  const top = ranking.slice(0, count);
  const images = await Promise.all(top.map(p => loadImage(p.image)));
  if (document.fonts?.ready) await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const stops = gradientStops(theme.bg);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  stops.forEach((c, i) => bg.addColorStop(i / Math.max(1, stops.length - 1), c));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = '72px "Fredoka One", sans-serif';
  ctx.fillText(`${userName}'s top ${top.length}`, W / 2, 130);
  ctx.globalAlpha = 0.7;
  ctx.font = '700 34px "Nunito Variable", Nunito, sans-serif';
  ctx.fillText(subtitle, W / 2, 185);
  ctx.globalAlpha = 1;

  const rowH = 104, startY = 230, x = 70, w = W - 140;
  top.forEach((p, i) => {
    const y = startY + i * rowH;
    ctx.fillStyle = i === 0 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.8)';
    roundRect(ctx, x, y, w, rowH - 14, 26);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = i < 3 ? ['#E8A800', '#8A9AAB', '#C07840'][i] : theme.accent;
    ctx.font = '52px "Fredoka One", sans-serif';
    ctx.fillText(String(i + 1), x + 60, y + 62);

    const img = images[i];
    if (img) {
      const size = 70;
      const ratio = Math.min(size / img.width, size / img.height);
      const iw = img.width * ratio, ih = img.height * ratio;
      ctx.drawImage(img, x + 120 + (size - iw) / 2, y + 10 + (size - ih) / 2, iw, ih);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.text;
    ctx.font = '800 44px "Nunito Variable", Nunito, sans-serif';
    ctx.fillText(p.name, x + 220, y + 60);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.globalAlpha = 0.6;
  ctx.font = '700 30px "Nunito Variable", Nunito, sans-serif';
  ctx.fillText('Rank yours with Lolly Ranker', W / 2, H - 50);
  ctx.globalAlpha = 1;

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

// Opens the phone's share sheet where it can take files, otherwise downloads
export async function shareImage(blob, fileName) {
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'My lolly rankings' });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
