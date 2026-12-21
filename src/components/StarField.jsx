import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// ── Fully-saturated candy palette ─────────────────────────────────────────────
const COLORS = [
  0xFF0080, 0xFF2299, 0xFF1493, 0xFF44BB, 0xFF66CC, // hot pinks / magenta
  0xFF4400, 0xFF6622, 0xFF5500, 0xFF7733, 0xFF3300, // vivid oranges / reds
  0x00FF99, 0x22FFAA, 0x00EE88, 0x44FFCC, 0x00DDAA, // electric mints
  0x0044FF, 0x2266FF, 0x0088FF, 0x44AAFF, 0x0055EE, // electric blues
  0x8800FF, 0xAA22FF, 0xCC00FF, 0xFF00EE, 0x9900DD, // vivid purples
  0xFFDD00, 0xFFEE00, 0xFFCC00, 0xFFBB00,           // bright yellows
  0xFF0033, 0xFF2244, 0xFF3355,                      // vivid reds
  0x00FFEE, 0x00DDCC, 0x11FFDD,                     // neon teals
];

function rc() { return COLORS[Math.floor(Math.random() * COLORS.length)]; }

function glossMat(color, opacity = 0.9, shiny = 180) {
  return new THREE.MeshPhongMaterial({
    color, shininess: shiny,
    specular: new THREE.Color(0xffffff),
    transparent: true, opacity,
  });
}

function flatMat(color, opacity = 0.92) {
  return new THREE.MeshPhongMaterial({
    color, shininess: 240,
    specular: new THREE.Color(0xffffff),
    flatShading: true, transparent: true, opacity,
  });
}

// ──  Lollipop 

function makeSwirlLolly() {
  const g = new THREE.Group();
  const r  = 0.6 + Math.random() * 1.0;
  const c1 = rc(), c2 = rc(), c3 = rc();

  const head = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 22), glossMat(c1, 0.92));
  g.add(head);

  // 3–4 torus stripe rings at spiral angles
  const n = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < n; i++) {
    const radius = r * (0.48 + i * 0.14);
    const tube   = r * Math.max(0.08 - i * 0.01, 0.04);
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, 10, 36),
      glossMat(i % 2 === 0 ? c2 : c3, 0.8),
    );
    stripe.rotation.x = (i / n) * Math.PI * 0.7 + 0.15;
    stripe.rotation.y = (i / n) * Math.PI * 0.55;
    head.add(stripe);   // hi
  }

  // Specular glint sphere
  const glint = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.28, 8, 6),
    new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 500, transparent: true, opacity: 0.3 }),
  );
  glint.position.set(r * 0.45, r * 0.45, r * 0.6);
  head.add(glint);

  // Tapered stick
  const stickLen = r * 4.5 + 0.5 + Math.random() * 0.8;
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.1, stickLen, 10),
    new THREE.MeshPhongMaterial({ color: 0xF2E0C4, shininess: 40, transparent: true, opacity: 0.84 }),
  );
  stick.position.y = -r - stickLen / 2;
  g.add(stick);

  return g;
}

// ── Type 2: Crystal Gem Lollipop ─────────────────────────────────────────────
// Flat-shaded icosahedron + semi-transparent inner shell + wireframe + stick
function makeGemLolly() {
  const g = new THREE.Group();
  const r  = 0.55 + Math.random() * 0.85;
  const c1 = rc(), c2 = rc();

  // Outer faceted crystal
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), flatMat(c1, 0.92)));

  // Inner tinted shell (slightly smaller, different hue)
  g.add(new THREE.Mesh(
    new THREE.IcosahedronGeometry(r * 0.72, 1),
    new THREE.MeshPhongMaterial({ color: c2, shininess: 200, specular: new THREE.Color(0xffffff), transparent: true, opacity: 0.3, side: THREE.BackSide }),
  ));

  // Faint wireframe for facet lines
  g.add(new THREE.Mesh(
    new THREE.IcosahedronGeometry(r * 1.012, 1),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.08 }),
  ));

  // Bright inner glow core
  g.add(new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.38, 10, 8),
    new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 600, transparent: true, opacity: 0.15 }),
  ));

  const stickLen = r * 3.8 + 0.4;
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, stickLen, 8),
    new THREE.MeshPhongMaterial({ color: 0xEED8C0, shininess: 35, transparent: true, opacity: 0.8 }),
  );
  stick.position.y = -r - stickLen / 2;
  g.add(stick);
  return g;
}

// ── Type 3: Layered Bubble Lollipop ──────────────────────────────────────────
// Solid vivid core + translucent mid shell + glass outer bubble + stick
function makeLayeredLolly() {
  const g  = new THREE.Group();
  const r  = 0.58 + Math.random() * 0.8;
  const c1 = rc(), c2 = rc();

  // Vivid solid core
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.58, 20, 16), glossMat(c1, 0.96)));

  // Mid translucent shell
  g.add(new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.8, 22, 18),
    new THREE.MeshPhongMaterial({ color: c2, shininess: 220, specular: new THREE.Color(0xffffff), transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
  ));

  // Glass outer bubble
  g.add(new THREE.Mesh(
    new THREE.SphereGeometry(r, 26, 20),
    new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 500, specular: new THREE.Color(0xffffff), transparent: true, opacity: 0.1, side: THREE.DoubleSide }),
  ));

  // Highlight glint
  const glint = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.22, 8, 6),
    new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 600, transparent: true, opacity: 0.35 }),
  );
  glint.position.set(r * 0.4, r * 0.45, r * 0.55);
  g.add(glint);

  const stickLen = r * 4.2;
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.095, stickLen, 10),
    new THREE.MeshPhongMaterial({ color: 0xF0DEC8, shininess: 38, transparent: true, opacity: 0.82 }),
  );
  stick.position.y = -r - stickLen / 2;
  g.add(stick);
  return g;
}

// ── Type 4: Multi-ball Lollipop ───────────────────────────────────────────────
// Three stacked spheres (large–medium–small) each a different vivid colour + stick
function makeMultiBallLolly() {
  const g  = new THREE.Group();
  const r1 = 0.6 + Math.random() * 0.5;
  const r2 = r1 * 0.72;
  const r3 = r2 * 0.72;
  const gap = 0.88; // overlap factor

  const b1 = new THREE.Mesh(new THREE.SphereGeometry(r1, 22, 16), glossMat(rc(), 0.92));
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(r2, 18, 14), glossMat(rc(), 0.92));
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(r3, 16, 12), glossMat(rc(), 0.92));

  b2.position.y = (r1 + r2) * gap;
  b3.position.y = (r1 + r2) * gap + (r2 + r3) * gap;
  g.add(b1, b2, b3);

  const stickLen = r1 * 4.0;
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.1, stickLen, 10),
    new THREE.MeshPhongMaterial({ color: 0xF2E0C8, shininess: 40, transparent: true, opacity: 0.82 }),
  );
  stick.position.y = -r1 - stickLen / 2;
  g.add(stick);
  return g;
}

// ── Type 5: Candy Cane ────────────────────────────────────────────────────────
// Striped TubeGeometry along a hooked curve path — alternating colour segments
function makeCandyCane() {
  const g    = new THREE.Group();
  const c1   = rc(), c2 = rc();
  const bLen = 3.2 + Math.random() * 1.0;
  const hR   = 0.8 + Math.random() * 0.4;

  // Build the hook path: straight body then a ~180° curve at the top
  const pts = [];
  for (let i = 0; i <= 18; i++) pts.push(new THREE.Vector3(0, (i / 18) * bLen - bLen / 2, 0));
  for (let i = 1; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    pts.push(new THREE.Vector3(Math.sin(a) * hR, bLen / 2 + hR - Math.cos(a) * hR, 0));
  }
  const curve  = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
  const tubeR  = 0.13 + Math.random() * 0.04;
  const nSeg   = 9; // number of alternating stripe segments

  for (let i = 0; i < nSeg; i++) {
    const u0 = i / nSeg;
    const u1 = (i + 0.92) / nSeg;
    const subPts = [];
    for (let j = 0; j <= 10; j++) subPts.push(curve.getPoint(u0 + (u1 - u0) * (j / 10)));
    const seg = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(subPts), 12, tubeR, 10, false),
      glossMat(i % 2 === 0 ? c1 : c2, 0.92),
    );
    g.add(seg);
  }
  return g;
}

// ── Type 6: Star Lollipop ─────────────────────────────────────────────────────
// Flattened octahedron + equatorial torus band + stick
function makeStarLolly() {
  const g = new THREE.Group();
  const r = 0.55 + Math.random() * 0.75;

  const head = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), flatMat(rc(), 0.92));
  head.scale.y = 0.62;
  g.add(head);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(r * 0.76, r * 0.11, 8, 28),
    glossMat(rc(), 0.76),
  );
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  const stickLen = r * 3.6 + 0.4;
  const stick    = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.085, stickLen, 8),
    new THREE.MeshPhongMaterial({ color: 0xF0DEC8, shininess: 38, transparent: true, opacity: 0.8 }),
  );
  stick.position.y = -r * 0.62 - stickLen / 2;
  g.add(stick);
  return g;
}

// ── Type 7: Torus-knot Pretzel Candy ─────────────────────────────────────────
function makeKnotCandy() {
  const cfgs = [[2, 3, 90, 14], [3, 5, 110, 14], [2, 5, 80, 12], [4, 3, 100, 12]];
  const [p, q, tS, rS] = cfgs[Math.floor(Math.random() * cfgs.length)];
  const r = 0.45 + Math.random() * 0.45;
  return new THREE.Mesh(
    new THREE.TorusKnotGeometry(r, r * 0.28 + 0.04, tS, rS, p, q),
    glossMat(rc(), 0.88),
  );
}

// ── Type 8: Enhanced Ring Candy ───────────────────────────────────────────────
// Outer torus + optional inner cross-ring + optional spiral stripe
function makeRingCandy() {
  const g    = new THREE.Group();
  const r    = 0.5 + Math.random() * 0.6;
  const tube = r * (0.28 + Math.random() * 0.1);
  const c1   = rc(), c2 = rc();

  g.add(new THREE.Mesh(
    new THREE.TorusGeometry(r, tube, 14, 40),
    glossMat(c1, 0.88 + Math.random() * 0.1),
  ));

  if (Math.random() > 0.35) {
    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(r * 0.55, tube * 0.48, 10, 28),
      glossMat(c2, 0.74),
    );
    inner.rotation.x = Math.PI * 0.38;
    inner.rotation.y = Math.PI * 0.22;
    g.add(inner);
  }

  return g;
}

// ── Type 9: Wrapped Candy ─────────────────────────────────────────────────────
// Cylinder body + stripe band + twisted cone end-caps
function makeWrappedCandy() {
  const g   = new THREE.Group();
  const r   = 0.42 + Math.random() * 0.4;
  const c1  = rc(), c2 = rc();

  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 2.8, 18), glossMat(c1, 0.9)));

  // Stripe bands (2–3 rings)
  const nBands = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < nBands; i++) {
    const yOff = (i - (nBands - 1) / 2) * r * 0.85;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.03, r * 1.03, r * 0.28, 18),
      glossMat(c2, 0.78),
    );
    band.position.y = yOff;
    g.add(band);
  }

  // Twisted paper-end cones
  const cMat    = new THREE.MeshPhongMaterial({ color: 0xFFF4E8, shininess: 30, transparent: true, opacity: 0.65 });
  const coneH   = r * 1.0;
  const cone1   = new THREE.Mesh(new THREE.ConeGeometry(r * 0.7, coneH, 12), cMat);
  const cone2   = cone1.clone();
  cone1.position.y = r * 1.4 + coneH / 2;
  cone2.position.y = -(r * 1.4 + coneH / 2);
  cone2.rotation.z = Math.PI;
  g.add(cone1, cone2);
  return g;
}

// ── Type 10: Bon-bon cluster ──────────────────────────────────────────────────
// Tight cluster of 5–9 vividly-coloured spheres
function makeBonBon() {
  const g     = new THREE.Group();
  const base  = 0.25 + Math.random() * 0.22;
  const count = 5 + Math.floor(Math.random() * 5);

  for (let i = 0; i < count; i++) {
    const r   = base * (0.7 + Math.random() * 0.55);
    const sp  = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), glossMat(rc(), 0.92));
    const ang = (i / count) * Math.PI * 2;
    const d   = i === 0 ? 0 : base * 1.1 + r * 0.8;
    sp.position.set(Math.cos(ang) * d, (Math.random() - 0.5) * base * 0.6, Math.sin(ang) * d);
    g.add(sp);
  }
  return g;
}

// ── Scatter helper ────────────────────────────────────────────────────────────
function scatter(obj, scale, xR = 118, yR = 76) {
  obj.scale.setScalar(scale);
  obj.position.set(
    (Math.random() - 0.5) * xR,
    (Math.random() - 0.5) * yR,
    (Math.random() - 0.5) * 32 + (Math.random() > 0.5 ? -12 : -4),
  );
  obj.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);
  obj.userData = {
    vx: (Math.random() - 0.5) * 0.02,
    vy: (Math.random() - 0.5) * 0.015,
    rx: (Math.random() - 0.5) * 0.007,
    ry: (Math.random() - 0.5) * 0.009,
    rz: (Math.random() - 0.5) * 0.005,
    phase: Math.random() * Math.PI * 2,
    speed: 0.22 + Math.random() * 0.55,
  };
  return obj;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function StarField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const W = window.innerWidth, H = window.innerHeight;

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 300);
    camera.position.z = 42;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    // ── Lighting ─────────────────────────────────────────────────────────────
    // Strong hemisphere for pervasive brightness; five orbiting coloured point lights
    scene.add(new THREE.HemisphereLight(0xffffff, 0xfff0dd, 1.1));

    const lights = [
      new THREE.PointLight(0xFF44AA, 10, 140), // hot pink
      new THREE.PointLight(0x44AAFF, 8,  125), // cyan-blue
      new THREE.PointLight(0x44FFBB, 7,  110), // mint
      new THREE.PointLight(0xFFCC00, 6,  105), // gold
      new THREE.PointLight(0xBB44FF, 7,  115), // violet
    ];
    lights.forEach(l => scene.add(l));

    // ── Candy objects ─────────────────────────────────────────────────────────
    const all = [];
    // Phones get half as many, which keeps scrolling and swiping smooth
    const density = Math.min(W, H) < 700 ? 0.5 : 1;
    const add = (fn, n, sMin, sMax) => {
      const count = Math.max(1, Math.round(n * density));
      for (let i = 0; i < count; i++) all.push(scatter(fn(), sMin + Math.random() * (sMax - sMin)));
    };

    add(makeSwirlLolly,   20, 1.1, 2.2);
    add(makeGemLolly,     11, 1.0, 2.0);
    add(makeLayeredLolly, 10, 1.0, 1.9);
    add(makeMultiBallLolly,10, 1.1, 1.8);
    add(makeCandyCane,    10, 0.9, 1.6);
    add(makeStarLolly,     9, 1.1, 2.0);
    add(makeKnotCandy,    12, 1.3, 2.1);
    add(makeRingCandy,    14, 1.2, 2.0);
    add(makeWrappedCandy, 11, 1.1, 1.8);
    add(makeBonBon,       10, 1.5, 2.4);

    all.forEach(o => scene.add(o));

    // ── Sparkle particles ─────────────────────────────────────────────────────
    const SP = 280;
    const spPos = new Float32Array(SP * 3);
    for (let i = 0; i < SP; i++) {
      spPos[i * 3]     = (Math.random() - 0.5) * 130;
      spPos[i * 3 + 1] = (Math.random() - 0.5) * 88;
      spPos[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({ color: 0xFFEEFF, size: 0.42, transparent: true, opacity: 0.75 });
    scene.add(new THREE.Points(spGeo, spMat));

    // ── Animation ─────────────────────────────────────────────────────────────
    const orbits = [
      { r: [32, 26, 22], spd: [0.27, 0.21, 0.17], off: [0,    0,    1   ] },
      { r: [28, 22, 20], spd: [0.31, 0.24, 0.19], off: [2,    1,    0   ] },
      { r: [20, 28, 18], spd: [0.19, 0.16, 0.23], off: [3.5,  0.5,  2   ] },
      { r: [16, 18, 14], spd: [0.24, 0.19, 0.28], off: [1,    2.5,  0.5 ] },
      { r: [22, 16, 20], spd: [0.22, 0.18, 0.20], off: [0.5,  1.5,  3   ] },
    ];

    const BASE_INTENSITY = [10, 8, 7, 6, 7];
    let animId = null;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = Date.now() * 0.001;

      // Orbit each light on its own elliptical path
      lights.forEach((l, i) => {
        const o = orbits[i];
        l.position.set(
          o.r[0] * Math.cos(t * o.spd[0] + o.off[0]),
          o.r[1] * Math.sin(t * o.spd[1] + o.off[1]),
          o.r[2] * Math.cos(t * o.spd[2] + o.off[2]),
        );
        l.intensity = BASE_INTENSITY[i] + 2.5 * Math.sin(t * (0.55 + i * 0.12) + i);
      });

      // Float and rotate every candy
      all.forEach(obj => {
        const u   = obj.userData;
        const bob = Math.sin(t * u.speed + u.phase) * 0.013;
        obj.position.x += u.vx;
        obj.position.y += u.vy + bob;
        obj.rotation.x += u.rx;
        obj.rotation.y += u.ry;
        obj.rotation.z += u.rz;

        if (obj.position.x >  72) obj.position.x = -72;
        if (obj.position.x < -72) obj.position.x =  72;
        if (obj.position.y >  52) obj.position.y = -52;
        if (obj.position.y < -52) obj.position.y =  52;
      });

      spMat.opacity = 0.38 + Math.sin(t * 0.9 + 1) * 0.32;
      renderer.render(scene, camera);
    };
    animate();

    // Stop drawing while the tab is hidden to save battery
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (animId === null) {
        animate();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = () => {
      const W = window.innerWidth, H = window.innerHeight;
      camera.aspect = W / H; camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      all.forEach(obj => obj.traverse(c => { if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); } }));
      spGeo.dispose(); spMat.dispose(); renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
}
