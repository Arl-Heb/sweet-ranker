// Looks for layout problems on the current page: text covered by other text or
// by floating buttons, text cut off by its box, and anything off the side of the screen.
// Runs inside the browser, so it can only use what's defined here.
export function findLayoutProblems() {
  const issues = [];
  const vw = innerWidth;
  const visible = el => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.15) return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const label = el => {
    const t = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} "${t}"`;
  };
  // Text boxes: one per text node line
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || el.closest('svg, script, style, .sr-only') || !visible(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    // Only the part that isn't scrolled out of view inside a scrolling box
    let clip = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (/(auto|scroll|hidden|clip)/.test(cs.overflow + cs.overflowX + cs.overflowY)) {
        const c = e.getBoundingClientRect();
        clip = { left: Math.max(clip.left, c.left), top: Math.max(clip.top, c.top), right: Math.min(clip.right, c.right), bottom: Math.min(clip.bottom, c.bottom) };
      }
    }
    for (const raw of range.getClientRects()) {
      const r = { left: Math.max(raw.left, clip.left), top: Math.max(raw.top, clip.top), right: Math.min(raw.right, clip.right), bottom: Math.min(raw.bottom, clip.bottom) };
      if (r.right - r.left > 1 && r.bottom - r.top > 1) texts.push({ el, r, raw });
    }
  }
  // Overlap must be more than a sliver, since text boxes include some space above and below the letters
  const inter = (a, b) => {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 2 && h > 3 ? w * h : 0;
  };
  const related = (a, b) => a === b || a.contains(b) || b.contains(a);
  const seen = new Set();
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const A = texts[i], B = texts[j];
    if (related(A.el, B.el)) continue;
    const area = inter(A.r, B.r);
    if (area > 6) {
      const k = 'text|' + label(A.el) + '|' + label(B.el);
      if (!seen.has(k)) { seen.add(k); issues.push(`TEXT OVERLAP ${label(A.el)} <> ${label(B.el)} (${Math.round(area)}px²)`); }
    }
  }
  // Overlays: positioned things drawn over other content
  const overlays = [...document.querySelectorAll('body *')].filter(el => {
    if (el.tagName === 'CANVAS' || !visible(el)) return false;
    const cs = getComputedStyle(el);
    if (!['absolute', 'fixed', 'sticky'].includes(cs.position)) return false;
    const r = el.getBoundingClientRect();
    if (r.width * r.height > innerWidth * innerHeight * 0.4) return false;
    const painted = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || (el.innerText || '').trim();
    return painted;
  });
  for (const o of overlays) {
    const or = o.getBoundingClientRect();
    for (const t of texts) {
      if (related(o, t.el)) continue;
      // an overlay inside the same card as the text it sits on top of still counts
      const area = inter(or, t.r);
      if (area > 6) {
        const k = 'ov|' + label(o) + '|' + label(t.el);
        if (!seen.has(k)) { seen.add(k); issues.push(`COVERED ${label(t.el)} by ${label(o)} (${Math.round(area)}px²)`); }
      }
    }
  }
  // Clipped text: content wider than its box with hidden overflow
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || !el.childNodes.length) continue;
    const cs = getComputedStyle(el);
    const hidesX = ['hidden', 'clip'].includes(cs.overflowX) || cs.textOverflow === 'ellipsis';
    if (hidesX && el.scrollWidth > el.clientWidth + 2 && (el.innerText || '').trim()) issues.push(`CLIPPED ${label(el)} (${el.scrollWidth} > ${el.clientWidth})`);
  }
  for (const t of texts) {
    if (t.raw.right > vw + 1 || t.raw.left < -1) issues.push(`OFF SCREEN ${label(t.el)} (${Math.round(t.r.left)}..${Math.round(t.r.right)} of ${vw})`);
  }
  for (const b of document.querySelectorAll('button, input, a')) {
    if (!visible(b)) continue;
    const r = b.getBoundingClientRect();
    if (r.height < 24 && r.width < 24) issues.push(`TINY TARGET ${label(b)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  if (document.documentElement.scrollWidth > vw + 1) issues.push(`PAGE SCROLLS SIDEWAYS ${document.documentElement.scrollWidth} > ${vw}`);
  return [...new Set(issues)];
}
