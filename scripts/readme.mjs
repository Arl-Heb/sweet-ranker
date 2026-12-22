// Draws the pixel art panels at the top of the README, into /readme.
// Run with `npm run readme`. The numbers are counted from the code and the
// git history each time, so they can't drift from what's really here.
// Each panel is drawn twice: a wide one, and a narrow one that GitHub swaps in on phones.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const OUT = 'readme';
mkdirSync(OUT, { recursive: true });

// ─── Colours ──────────────────────────────────────────────────────────────────
// The pinks and plum are the game's own. The rest are there for the pixel scenery.
const C = {
  plum: '#5A2442', pink: '#FF69B4', hot: '#FF1493', rose: '#FFB3D9', blush: '#FFE3F1',
  cream: '#FFF8EC', white: '#FFFFFF', mint: '#8EE3B5', leaf: '#4FBF87', sky: '#BDE8FF',
  lemon: '#FFD75E', choc: '#8A4B2A', cocoa: '#5E2F17', grape: '#B07CFF', red: '#FF5A6E',
};

// Press Start 2P, an open source pixel font. Every letter is exactly as wide as the font size
const FONT = readFileSync('scripts/readme/press-start-2p.woff2').toString('base64');

const STYLE = `
@font-face{font-family:'PS2P';src:url(data:font/woff2;base64,${FONT}) format('woff2')}
text{font-family:'PS2P',monospace}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(var(--far))}}
@keyframes pop{from{opacity:0}to{opacity:1}}
@keyframes nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
@keyframes pick{0%,45%{transform:translateX(0)}50%,95%{transform:translateX(var(--across))}100%{transform:translateX(0)}}
.bob{animation:bob 1.2s steps(2) infinite}
.hop{animation:hop .8s steps(2) infinite}
.blink{animation:blink 1s steps(1) infinite}
.pop{opacity:0;animation:pop .1s steps(1) forwards}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}}
`;

// ─── Small helpers ────────────────────────────────────────────────────────────
const n = v => String(Math.round(v * 100) / 100);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const text = (x, y, words, size, fill, extra = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" ${extra}>${esc(words)}</text>`;
const centred = (mid, y, words, size, fill, extra = '') => text(mid - (words.length * size) / 2, y, words, size, fill, extra);

function svg(w, h, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" shape-rendering="crispEdges">\n<title>${esc(title)}</title>\n<style>${STYLE}</style>\n${body}\n</svg>\n`;
}

// Breaks a sentence into lines that fit a number of letters
function wrap(words, limit) {
  const lines = [];
  let line = '';
  for (const word of words.split(' ')) {
    if (line && line.length + 1 + word.length > limit) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

// A game style window: plum border, hard shadow, cream inside
function box(x, y, w, h, fill = C.cream) {
  return rect(x + 6, y + 6, w, h, C.plum, 'opacity=".25"') + rect(x, y, w, h, C.plum) + rect(x + 4, y + 4, w - 8, h - 8, C.white) + rect(x + 8, y + 8, w - 16, h - 16, fill);
}

// ─── Pixel sprites ────────────────────────────────────────────────────────────
// Each sprite is worked out on a small grid, then given a dark outline wherever
// a coloured square touches an empty one. `paint(x, y)` returns a colour or null.
function sprite(cols, rows, paint) {
  const grid = [];
  for (let y = 0; y < rows; y++) { grid.push([]); for (let x = 0; x < cols; x++) grid[y].push(paint(x, y)); }
  const filled = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && grid[y][x];
  const cells = [];
  for (let y = -1; y <= rows; y++) {
    for (let x = -1; x <= cols; x++) {
      if (filled(x, y)) cells.push([x + 1, y + 1, grid[y][x]]);
      else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) cells.push([x + 1, y + 1, C.plum]);
    }
  }
  return { cols: cols + 2, rows: rows + 2, cells };
}

const inOval = (x, y, cx, cy, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;

const SPRITES = {
  // A round lollipop with a swirl, on a stick
  lollipop: sprite(11, 15, (x, y) => {
    if (inOval(x, y, 5.5, 5.5, 5.5, 5.5)) {
      if (x === 3 && y === 2 || x === 2 && y === 3) return C.white;
      // rings out from the middle read as a swirl at this size
      return Math.floor(Math.hypot(x - 5, y - 5) + 0.5) % 2 === 1 ? C.hot : C.pink;
    }
    return y >= 11 && x === 5 ? C.lemon : null;
  }),
  // A wrapped sweet with a twist of paper at each end
  wrapped: sprite(17, 9, (x, y) => {
    if (inOval(x, y, 8.5, 4.5, 4.5, 4.5)) {
      if (x === 7 && y === 2) return C.white;
      return (x + y) % 4 === 0 ? C.grape : C.lemon;
    }
    const fromEnd = Math.min(x, 16 - x);
    if (fromEnd <= 3 && Math.abs(y - 4) <= 3 - fromEnd + (fromEnd === 3 ? 1 : 0)) return C.grape;
    return null;
  }),
  // A sugared gumdrop
  gumdrop: sprite(11, 10, (x, y) => {
    const half = y < 3 ? 2.5 + y : y < 8 ? 5 : 5.5;
    if (Math.abs(x + 0.5 - 5.5) > half) return null;
    if ((x * 3 + y * 5) % 7 === 0) return C.white;
    return y > 7 ? C.leaf : C.mint;
  }),
  // A chocolate fish
  fish: sprite(18, 9, (x, y) => {
    if (inOval(x, y, 7.5, 4.5, 7.5, 4.5)) {
      if (x === 3 && y === 3) return C.white;
      if (y === 2 && x > 5 && x < 11) return '#B56A3F';
      return C.choc;
    }
    const tail = x - 14;
    if (tail >= 0 && tail <= 3 && Math.abs(y - 4) <= tail + 0.5) return C.cocoa;
    return null;
  }),
  // A jelly bean
  bean: sprite(13, 9, (x, y) => {
    if (!inOval(x, y, 6.5, 4.5, 6.5, 4.5)) return null;
    if (inOval(x, y, 6.5, 9.4, 2.5, 1.6)) return null;        // the dent that makes it a bean
    if (x === 3 && y === 2 || x === 4 && y === 1) return C.white;
    return y > 5 ? '#E0445A' : C.red;
  }),
};

// Draws a sprite with its top left corner at x, y. `size` is how big one square is
function draw(name, x, y, size, extra = '') {
  const s = SPRITES[name];
  const squares = s.cells.map(([cx, cy, fill]) => rect(cx * size, cy * size, size, size, fill)).join('');
  return `<g transform="translate(${n(x)} ${n(y)})"><g ${extra}>${squares}</g></g>`;
}
const widthOf = (name, size) => SPRITES[name].cols * size;
const heightOf = (name, size) => SPRITES[name].rows * size;

// ─── Numbers, counted from the project itself ─────────────────────────────────
function countStats() {
  const products = readFileSync('src/data/products.js', 'utf8');
  const count = (file, pattern) => (readFileSync(file, 'utf8').match(pattern) || []).length;
  const files = dir => readdirSync(dir, { recursive: true }).map(f => join(dir, String(f)));

  const source = files('src').filter(f => /\.(js|jsx|css)$/.test(f) && !/\.test\./.test(f));
  const tests = files('src').filter(f => /\.test\.js$/.test(f));
  const sizes = readFileSync('e2e/layout.e2e.js', 'utf8').match(/const SIZES = \[([\s\S]*?)\];/);

  return {
    lollies: (products.match(/\{ id:/g) || []).length,
    games: ((products.match(/export const GAMES = \[([\s\S]*?)\];/) || ['', ''])[1].match(/\{ key:/g) || []).length,
    tests: tests.reduce((sum, f) => sum + count(f, /\b(test|it)\(/g), 0),
    screens: sizes ? (sizes[1].match(/\[\d+/g) || []).length : 0,
    lines: source.reduce((sum, f) => sum + readFileSync(f, 'utf8').split('\n').length, 0),
    commits: Number(execSync('git rev-list --count HEAD').toString().trim()),
    audio: files('public').concat(files('src')).filter(f => /\.(mp3|ogg|wav|m4a)$/i.test(f)).length,
  };
}

// ─── Panel 1: the title screen ────────────────────────────────────────────────
function titleScreen(w, phone) {
  const h = phone ? 300 : 320;
  const mid = w / 2;
  const ground = h - 56;
  const out = [];

  // Sky in flat bands, like an old handheld
  const bands = ['#FFC2E2', '#FFD0E8', '#FFDDEE', '#FFE9F4', '#FFF3F9'];
  bands.forEach((fill, i) => out.push(rect(0, (ground / bands.length) * i, w, ground / bands.length + 1, fill)));

  // Clouds that drift across and come back round
  const cloud = (x, y, speed, delay) => `<g style="--far:${w + 160}px;animation:drift ${speed}s linear ${delay}s infinite"><g transform="translate(${x - 140} ${y})">`
    + rect(16, 0, 48, 8, C.white) + rect(0, 8, 96, 16, C.white) + rect(8, 24, 72, 8, C.white) + '</g></g>';
  out.push(cloud(0, 30, 46, -8), cloud(0, 92, 64, -40), cloud(0, 54, 54, -26));

  // Grass, with a chequered top edge and a few flowers
  out.push(rect(0, ground, w, 56, C.mint));
  for (let x = 0; x < w; x += 16) out.push(rect(x, ground, 8, 8, C.leaf), rect(x + 8, ground + 8, 8, 8, C.leaf));
  out.push(rect(0, h - 16, w, 16, C.leaf));
  for (let x = 28; x < w; x += phone ? 74 : 92) out.push(rect(x, ground + 24, 4, 4, C.white), rect(x + 4, ground + 20, 4, 4, C.lemon), rect(x + 8, ground + 24, 4, 4, C.white), rect(x + 4, ground + 28, 4, 4, C.white));

  // The name, with a hard shadow
  const size = phone ? 24 : 44;
  const titleY = phone ? 86 : 112;
  if (phone) {
    out.push(centred(mid + 3, titleY + 3, 'SWEET', size, C.plum), centred(mid, titleY, 'SWEET', size, C.hot));
    out.push(centred(mid + 3, titleY + 37, 'RANKER', size, C.plum), centred(mid, titleY + 34, 'RANKER', size, C.hot));
  } else {
    out.push(centred(mid + 5, titleY + 5, 'SWEET RANKER', size, C.plum), centred(mid, titleY, 'SWEET RANKER', size, C.hot));
  }
  const tagY = phone ? titleY + 66 : titleY + 40;
  const tag = 'FIND YOUR FAVOURITE KIWI LOLLY';
  wrap(tag, phone ? 20 : 40).forEach((line, i) => out.push(centred(mid, tagY + i * 16, line, phone ? 10 : 12, C.plum)));
  out.push(`<g class="blink">${centred(mid, phone ? tagY + 50 : tagY + 40, 'PRESS START', phone ? 12 : 14, C.plum)}</g>`);

  // Lollies standing on the grass, bobbing out of time with each other
  const cast = phone ? ['lollipop', 'bean', 'gumdrop', 'wrapped'] : ['lollipop', 'fish', 'gumdrop', 'wrapped', 'bean', 'lollipop'];
  const px = phone ? 4 : 5;
  const gap = w / cast.length;
  cast.forEach((name, i) => {
    const x = gap * i + (gap - widthOf(name, px)) / 2;
    const y = ground + 14 - heightOf(name, px);
    out.push(draw(name, x, y, px, `class="bob" style="animation-delay:-${n(i * 0.37)}s"`));
  });

  return svg(w, h, 'Sweet Ranker. Find your favourite Kiwi lolly. Press start.', out.join(''));
}

// ─── Panel 2: how a round works ───────────────────────────────────────────────
function matchScreen(w, phone) {
  const h = phone ? 330 : 310;
  const mid = w / 2;
  const out = [];

  // Pink chequered floor
  out.push(rect(0, 0, w, h, C.blush));
  for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < w; x += 64) out.push(rect(x, y, 32, 32, '#FFD6EA'));

  // Two cards, one lolly each
  const cardW = phone ? 150 : 250;
  const cardH = phone ? 150 : 160;
  const gap = phone ? 28 : 100;
  const left = mid - gap / 2 - cardW;
  const right = mid + gap / 2;
  const top = 24;
  const px = phone ? 5 : 8;
  const card = (x, name, label, delay) => box(x, top, cardW, cardH)
    + draw(name, x + (cardW - widthOf(name, px)) / 2, top + (cardH - 34 - heightOf(name, px)) / 2 + 8, px, `class="hop" style="animation-delay:-${delay}s"`)
    + wrap(label, phone ? 10 : 20).map((line, i) => centred(x + cardW / 2, top + cardH - (phone ? 30 : 22) + i * 12, line, phone ? 8 : 10, C.plum)).join('');
  out.push(card(left, 'fish', 'CHOCOLATE FISH', 0), card(right, 'bean', 'JELLY BEANS', 0.4));
  out.push(`<g class="blink" style="animation-duration:1.6s">${centred(mid, top + cardH / 2 + 8, 'VS', phone ? 12 : 20, C.hot)}</g>`);

  // A pointer that jumps from one card to the other, the way you'd choose
  const arrowY = top + cardH + 6;
  out.push(`<g style="--across:${n(right - left)}px;animation:pick 5s steps(1) infinite"><g style="animation:nudge .6s steps(2) infinite">`
    + [0, 1, 2, 3].map(i => rect(left + cardW / 2 - 4 - i * 4, arrowY + i * 4, 8 + i * 8, 4, C.hot)).join('')
    + '</g></g>');

  // The message box, written out a letter at a time
  const boxY = arrowY + 28;
  const boxH = h - boxY - 18;
  out.push(box(18, boxY, w - 36, boxH));
  const size = phone ? 9 : 12;
  const lines = wrap("TWO LOLLIES AT A TIME. PICK THE ONE YOU'D RATHER EAT. YOUR TOP LIST AND TIER LIST BUILD THEMSELVES.", Math.floor((w - 100) / size));
  // Each line sits behind a window that widens one letter at a time
  let start = 0.6;
  lines.forEach((line, i) => {
    const y = boxY + 36 + i * (size + 10);
    const took = line.length * 0.04;
    const widths = [...line].map((_, j) => n((j + 1) * size)).join(';');
    out.push(`<clipPath id="line${i}"><rect x="44" y="${n(y - size - 2)}" width="0" height="${size + 6}">`
      + `<animate attributeName="width" calcMode="discrete" values="0;${widths}" begin="${n(start)}s" dur="${n(took)}s" fill="freeze"/></rect></clipPath>`
      + `<g clip-path="url(#line${i})">${text(44, y, line, size, C.plum)}</g>`);
    start += took + 0.15;
  });
  out.push(`<g class="blink">${rect(w - 52, boxY + boxH - 26, 8, 8, C.hot)}</g>`);

  return svg(w, h, "How it works: two lollies at a time, pick the one you'd rather eat, and your top list and tier list build themselves.", out.join(''));
}

// ─── Panel 3: what the project is ─────────────────────────────────────────────
function aboutScreen(w, phone) {
  const size = phone ? 9 : 11;
  const letters = Math.floor((w - 36 - 96) / size);
  const notes = [
    ['wrapped', 'THE GAME', '82 Kiwi lollies go in. You choose between two at a time until your real favourite comes out on top.'],
    ['gumdrop', 'THE MATHS', 'Every pick is a head to head. Elo lines up the close calls, then a Bradley-Terry model turns your picks into one fair list.'],
    ['bean', 'THE EXTRAS', 'Candy drifts past in 3D, the chiptune soundtrack is made live in your browser, and a refresh never loses your game.'],
    ['fish', 'THE PAYOFF', 'A top 10 and a tier list, ready to share as a picture.'],
  ].map(([icon, label, words]) => [icon, label, wrap(words.toUpperCase(), letters)]);
  const tools = ['REACT', 'VITE', 'THREE.JS', 'SUPABASE', 'WEB AUDIO'];

  // Work out the height first, as the wrapped text decides it
  const lineH = size + 8;
  let y = 96;
  const placed = notes.map(([icon, label, lines]) => {
    const at = y;
    y += 22 + lines.length * lineH + 16;
    return [icon, label, lines, at];
  });
  const slotW = phone ? (w - 36 - 48 - 12) / 2 : (w - 36 - 48 - 4 * 12) / 5;
  const slotRows = phone ? Math.ceil(tools.length / 2) : 1;
  const toolsY = y + 16;
  const boxH = toolsY + slotRows * 44 + 2;
  const h = 18 + boxH + 24;
  const out = [];

  out.push(rect(0, 0, w, h, '#D9F7E6'));
  for (let ty = 0; ty < h; ty += 32) for (let x = (ty / 32) % 2 ? 32 : 0; x < w; x += 64) out.push(rect(x, ty, 32, 32, '#C5F0D8'));
  out.push(box(18, 18, w - 36, boxH));
  out.push(text(42, 56, 'ABOUT', size + 3, C.hot));

  placed.forEach(([icon, label, lines, at], i) => {
    out.push(`<g class="pop" style="animation-delay:${n(0.3 + i * 0.3)}s">`
      + draw(icon, 40, at - 14, 2)
      + text(84, at, label, size, C.hot)
      + lines.map((line, j) => text(84, at + 22 + j * lineH, line, size, C.plum)).join('') + '</g>');
  });

  // What it's built with, as a row of item slots
  out.push(text(42, toolsY - 4, 'BUILT WITH', size, C.hot));
  tools.forEach((tool, i) => {
    const col = phone ? i % 2 : i;
    const row = phone ? Math.floor(i / 2) : 0;
    const x = 42 + col * (slotW + 12);
    const sy = toolsY + 10 + row * 44;
    out.push(`<g class="pop" style="animation-delay:${n(1.3 + i * 0.15)}s">`
      + rect(x, sy, slotW, 34, C.plum) + rect(x + 3, sy + 3, slotW - 6, 28, C.blush)
      + centred(x + slotW / 2, sy + 22, tool, phone ? 9 : 10, C.plum) + '</g>');
  });

  const title = 'About: ' + notes.map(([, label, lines]) => `${label}: ${lines.join(' ')}`).join(' ') + ` Built with ${tools.join(', ')}.`;
  return svg(w, h, title, out.join(''));
}

// ─── Panel 4: the stats screen ────────────────────────────────────────────────
function statsScreen(w, phone, stats) {
  const rows = [
    ['LOLLIES', stats.lollies],
    ['GAME TYPES', stats.games],
    ['UNIT TESTS', stats.tests],
    ['SCREEN SIZES TESTED', stats.screens],
    ['LINES OF CODE', stats.lines.toLocaleString('en-NZ')],
    ['AUDIO FILES', stats.audio],
  ];
  const size = phone ? 9 : 12;
  const rowH = phone ? 26 : 30;
  const cardW = phone ? w - 36 : 210;
  const cardH = phone ? 118 : 60 + rows.length * rowH;
  const listX = phone ? 18 : 18 + cardW + 16;
  const listY = phone ? 62 + cardH + 14 : 62;
  const listW = w - listX - 18;
  const listH = 60 + rows.length * rowH;
  const h = listY + listH + 26;
  const out = [];

  out.push(rect(0, 0, w, h, C.sky));
  for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < w; x += 64) out.push(rect(x, y, 32, 32, '#CDEEFF'));
  out.push(text(18, 40, 'SAVE FILE 01', phone ? 12 : 14, C.plum));
  out.push(`<g class="blink">${rect(w - 34, 26, 12, 12, C.hot)}</g>`);

  // Player card: one level for every commit, and a bar that fills towards the next ten
  out.push(box(18, 62, cardW, cardH));
  const level = stats.commits;
  const next = Math.ceil((level + 1) / 10) * 10;
  const done = (level % 10) / 10;
  if (phone) {
    out.push(draw('lollipop', 34, 76, 5, 'class="bob"'));
    out.push(text(112, 100, `LV ${level}`, 16, C.hot), text(112, 120, 'ONE LEVEL PER COMMIT', 8, C.plum));
    out.push(rect(112, 134, cardW - 124, 14, C.plum), rect(114, 136, (cardW - 128) * done, 10, C.lemon));
    out.push(text(112, 166, `NEXT BADGE AT ${next}`, 8, C.plum));
  } else {
    out.push(draw('lollipop', 18 + (cardW - widthOf('lollipop', 7)) / 2, 82, 7, 'class="bob"'));
    const y = 82 + heightOf('lollipop', 7) + 28;
    out.push(centred(18 + cardW / 2, y, `LV ${level}`, 20, C.hot));
    out.push(centred(18 + cardW / 2, y + 22, 'ONE LEVEL', 9, C.plum), centred(18 + cardW / 2, y + 36, 'PER COMMIT', 9, C.plum));
    out.push(rect(38, y + 50, cardW - 40, 14, C.plum), rect(40, y + 52, (cardW - 44) * done, 10, C.lemon));
  }

  // The list, one row appearing after another
  out.push(box(listX, listY, listW, listH));
  out.push(text(listX + 24, listY + 36, 'STATS', size + 2, C.hot));
  rows.forEach(([label, value], i) => {
    const y = listY + 66 + i * rowH;
    const letters = Math.floor((listW - 48) / size);
    const dots = '.'.repeat(Math.max(letters - label.length - String(value).length - 2, 2));
    out.push(`<g class="pop" style="animation-delay:${n(0.4 + i * 0.25)}s">`
      + text(listX + 24, y, label, size, C.plum)
      + text(listX + 24 + (label.length + 1) * size, y, dots, size, C.rose)
      + text(listX + listW - 24 - String(value).length * size, y, value, size, C.hot) + '</g>');
  });

  const title = 'Stats: ' + rows.map(([label, value]) => `${label.toLowerCase()} ${value}`).join(', ') + `, level ${level} at one level per commit.`;
  return svg(w, h, title, out.join(''));
}

// ─── Draw everything ──────────────────────────────────────────────────────────
const stats = countStats();
for (const [prefix, w, phone] of [['', 800, false], ['m-', 360, true]]) {
  writeFileSync(join(OUT, `${prefix}title.svg`), titleScreen(w, phone));
  writeFileSync(join(OUT, `${prefix}match.svg`), matchScreen(w, phone));
  writeFileSync(join(OUT, `${prefix}about.svg`), aboutScreen(w, phone));
  writeFileSync(join(OUT, `${prefix}stats.svg`), statsScreen(w, phone, stats));
}
console.log('Drew the README panels with', stats);
