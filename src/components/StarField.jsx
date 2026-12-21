import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Floating 3D candy behind the game. Each candy is merged into one mesh with
// its colours stored per vertex, so the whole scene is about 130 draw calls
// instead of 600, and every candy shares the same glossy material.

const COLORS = [
  0xFF0080, 0xFF2299, 0xFF44BB, 0xFF66CC, // pinks
  0xFF4400, 0xFF6622, 0xFF7733,           // oranges
  0x00EE88, 0x22FFAA, 0x44FFCC,           // mints
  0x0066FF, 0x2288FF, 0x44AAFF,           // blues
  0x8800FF, 0xAA22FF, 0xCC00FF, 0xFF00EE, // purples
  0xFFDD00, 0xFFCC00,                     // yellows
  0xFF0033, 0xFF3355,                     // reds
  0x00FFEE, 0x00DDCC,                     // teals
];
const STICK = 0xE2C9A6;
const WRAPPER = 0xFFF4E8;

const rc = () => COLORS[Math.floor(Math.random() * COLORS.length)];
const rand = (a, b) => a + Math.random() * (b - a);

// Collects the pieces of one candy, then merges them into a single geometry
class CandyBuilder {
  constructor() {
    this.solid = [];
    this.glass = [];
  }

  add(geometry, color, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], flat = false, glass = false } = {}) {
    let g = geometry;
    if (flat) {
      g = g.index ? g.toNonIndexed() : g;
      g.computeVertexNormals();
    }
    if (!g.index) {
      g.setIndex([...Array(g.attributes.position.count).keys()]);
    }
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      new THREE.Vector3(...scale),
    ));
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    (glass ? this.glass : this.solid).push(g);
    return this;
  }

  stick(r, len, offset = r) {
    return this.add(new THREE.CylinderGeometry(0.055, 0.1, len, 8, 1), STICK, { pos: [0, -offset - len / 2, 0] });
  }

  build(materials) {
    const group = new THREE.Group();
    if (this.solid.length) group.add(new THREE.Mesh(mergeGeometries(this.solid), materials.solid));
    if (this.glass.length) group.add(new THREE.Mesh(mergeGeometries(this.glass), materials.glass));
    this.solid.concat(this.glass).forEach(g => g.dispose());
    return group;
  }
}

const SHAPES = {
  swirl(b) {
    const r = rand(0.6, 1.6);
    const c2 = rc(), c3 = rc();
    b.add(new THREE.SphereGeometry(r, 28, 18), rc());
    const n = 3 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      b.add(
        new THREE.TorusGeometry(r * (0.48 + i * 0.14), r * Math.max(0.08 - i * 0.01, 0.04), 8, 32),
        i % 2 ? c3 : c2,
        { rot: [(i / n) * Math.PI * 0.7 + 0.15, (i / n) * Math.PI * 0.55, 0], pos: [0, 0, r * 0.02] },
      );
    }
    return b.stick(r, r * 4.5 + rand(0.5, 1.3));
  },

  gem(b) {
    const r = rand(0.55, 1.4);
    b.add(new THREE.IcosahedronGeometry(r, 1), rc(), { flat: true });
    b.add(new THREE.SphereGeometry(r * 0.6, 12, 8), 0xffffff, { glass: true });
    return b.stick(r, r * 3.8 + 0.4);
  },

  layered(b) {
    const r = rand(0.58, 1.38);
    b.add(new THREE.SphereGeometry(r * 0.62, 20, 14), rc());
    b.add(new THREE.SphereGeometry(r, 24, 16), rc(), { glass: true });
    return b.stick(r, r * 4.2);
  },

  multiBall(b) {
    const r1 = rand(0.6, 1.1), r2 = r1 * 0.72, r3 = r2 * 0.72;
    b.add(new THREE.SphereGeometry(r1, 20, 14), rc());
    b.add(new THREE.SphereGeometry(r2, 18, 12), rc(), { pos: [0, (r1 + r2) * 0.88, 0] });
    b.add(new THREE.SphereGeometry(r3, 16, 10), rc(), { pos: [0, (r1 + r2) * 0.88 + (r2 + r3) * 0.88, 0] });
    return b.stick(r1, r1 * 4);
  },

  cane(b) {
    const c1 = rc(), c2 = rc();
    const len = rand(3.2, 4.2), hook = rand(0.8, 1.2);
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(0, (i / 12) * len - len / 2, 0));
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      pts.push(new THREE.Vector3(Math.sin(a) * hook, len / 2 + hook - Math.cos(a) * hook, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = rand(0.13, 0.17);
    const segments = 9;
    for (let i = 0; i < segments; i++) {
      const u0 = i / segments, u1 = (i + 0.92) / segments;
      const sub = [];
      for (let j = 0; j <= 8; j++) sub.push(curve.getPoint(u0 + (u1 - u0) * (j / 8)));
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), 8, tube, 8, false), i % 2 ? c2 : c1);
    }
    return b;
  },

  star(b) {
    const r = rand(0.55, 1.3);
    b.add(new THREE.OctahedronGeometry(r, 0), rc(), { flat: true, scale: [1, 0.62, 1] });
    b.add(new THREE.TorusGeometry(r * 0.76, r * 0.11, 8, 28), rc(), { rot: [Math.PI / 2, 0, 0] });
    return b.stick(r, r * 3.6 + 0.4, r * 0.62);
  },

  knot(b) {
    const [p, q] = [[2, 3], [3, 5], [2, 5], [4, 3]][Math.floor(Math.random() * 4)];
    const r = rand(0.45, 0.9);
    return b.add(new THREE.TorusKnotGeometry(r, r * 0.28 + 0.04, 96, 12, p, q), rc());
  },

  ring(b) {
    const r = rand(0.5, 1.1);
    const tube = r * rand(0.28, 0.38);
    b.add(new THREE.TorusGeometry(r, tube, 14, 36), rc());
    if (Math.random() > 0.35) {
      b.add(new THREE.TorusGeometry(r * 0.55, tube * 0.48, 10, 24), rc(), { rot: [Math.PI * 0.38, Math.PI * 0.22, 0] });
    }
    return b;
  },

  wrapped(b) {
    const r = rand(0.42, 0.82);
    const c2 = rc();
    b.add(new THREE.CylinderGeometry(r, r, r * 2.8, 18), rc());
    const bands = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < bands; i++) {
      b.add(new THREE.CylinderGeometry(r * 1.03, r * 1.03, r * 0.28, 18), c2, { pos: [0, (i - (bands - 1) / 2) * r * 0.85, 0] });
    }
    b.add(new THREE.ConeGeometry(r * 0.7, r, 12), WRAPPER, { pos: [0, r * 1.9, 0] });
    b.add(new THREE.ConeGeometry(r * 0.7, r, 12), WRAPPER, { pos: [0, -r * 1.9, 0], rot: [0, 0, Math.PI] });
    return b;
  },

  bonBon(b) {
    const base = rand(0.25, 0.47);
    const count = 5 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const r = base * rand(0.7, 1.25);
      const a = (i / count) * Math.PI * 2;
      const d = i === 0 ? 0 : base * 1.1 + r * 0.8;
      b.add(new THREE.SphereGeometry(r, 14, 10), rc(), { pos: [Math.cos(a) * d, rand(-0.3, 0.3) * base, Math.sin(a) * d] });
    }
    return b;
  },
};

// [shape, how many on a big screen, min scale, max scale]
const MIX = [
  ['swirl', 20, 1.1, 2.2], ['gem', 11, 1.0, 2.0], ['layered', 10, 1.0, 1.9],
  ['multiBall', 10, 1.1, 1.8], ['cane', 10, 0.9, 1.6], ['star', 9, 1.1, 2.0],
  ['knot', 12, 1.3, 2.1], ['ring', 14, 1.2, 2.0], ['wrapped', 11, 1.1, 1.8], ['bonBon', 10, 1.5, 2.4],
];

function scatter(obj, scale) {
  obj.scale.setScalar(scale);
  obj.position.set(rand(-59, 59), rand(-38, 38), rand(-16, 16) + (Math.random() > 0.5 ? -12 : -4));
  obj.rotation.set(rand(0, 6.3), rand(0, 6.3), rand(0, 6.3));
  obj.userData = {
    vx: rand(-0.6, 0.6), vy: rand(-0.45, 0.45),
    rx: rand(-0.21, 0.21), ry: rand(-0.27, 0.27), rz: rand(-0.15, 0.15),
    phase: rand(0, 6.3), speed: rand(0.22, 0.77),
  };
  return obj;
}

function sparkleTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,240,255,0.8)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function StarField({ tint = '#FF66CC' }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let W = window.innerWidth, H = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(tint, 50, 96);
    const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 200);
    camera.position.z = 42;

    // High-density screens are sharp enough without antialiasing, which is the expensive part
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: dpr < 1.5, powerPreference: 'high-performance' });
    let pixelRatio = Math.min(dpr, 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment(renderer);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    envScene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    pmrem.dispose();

    const materials = {
      solid: new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.12, metalness: 0, envMapIntensity: 1.1,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        vertexColors: true, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38,
        clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, envMapIntensity: 1.4,
      }),
    };

    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe6f2, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(-20, 30, 40);
    scene.add(sun);

    const lights = [
      new THREE.PointLight(0xFF44AA, 900, 140, 1.6),
      new THREE.PointLight(0x44AAFF, 700, 125, 1.6),
      new THREE.PointLight(0xFFCC00, 600, 110, 1.6),
    ];
    lights.forEach(l => scene.add(l));
    const flash = new THREE.PointLight(0xffffff, 0, 60, 1.4);
    flash.position.set(0, 0, 20);
    scene.add(flash);

    const all = [];
    const density = Math.min(W, H) < 700 ? 0.5 : 1;
    for (const [shape, n, sMin, sMax] of MIX) {
      const count = Math.max(1, Math.round(n * density));
      for (let i = 0; i < count; i++) {
        const candy = SHAPES[shape](new CandyBuilder()).build(materials);
        all.push(scatter(candy, rand(sMin, sMax)));
      }
    }
    all.forEach(o => scene.add(o));

    const SP = Math.round(260 * density) + 60;
    const spPos = new Float32Array(SP * 3);
    for (let i = 0; i < SP; i++) spPos.set([rand(-65, 65), rand(-44, 44), rand(-18, 18)], i * 3);
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spTex = sparkleTexture();
    const spMat = new THREE.PointsMaterial({
      size: 1.1, map: spTex, transparent: true, opacity: 0.8,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    });
    const sparkles = new THREE.Points(spGeo, spMat);
    scene.add(sparkles);

    const orbits = [
      { r: [32, 26, 22], spd: [0.27, 0.21, 0.17], off: [0, 0, 1] },
      { r: [28, 22, 20], spd: [0.31, 0.24, 0.19], off: [2, 1, 0] },
      { r: [20, 28, 18], spd: [0.19, 0.16, 0.23], off: [3.5, 0.5, 2] },
    ];
    const BASE = lights.map(l => l.intensity);

    // Camera drifts a little towards the pointer for depth
    const pointer = { x: 0, y: 0 };
    const onPointer = e => {
      pointer.x = (e.clientX / W) * 2 - 1;
      pointer.y = (e.clientY / H) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // A pick makes the candy spin faster for a moment and flashes the winning side
    let pulse = 0;
    const onPick = e => {
      pulse = 1;
      flash.color.set(e.detail?.color || 0xffffff);
      flash.position.x = (e.detail?.side || 0) * 18;
    };
    window.addEventListener('lolly:pick', onPick);

    const clock = new THREE.Clock();
    let animId = null;
    let slowFrames = 0, frames = 0, degraded = 0;

    const draw = () => renderer.render(scene, camera);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // If the device can't keep up, first drop resolution, then hide half the candy
      frames++;
      if (dt > 1 / 40) slowFrames++;
      if (frames === 120) {
        if (slowFrames > 70 && degraded < 2) {
          degraded++;
          if (degraded === 1 && pixelRatio > 1) {
            pixelRatio = 1;
            renderer.setPixelRatio(1);
            renderer.setSize(W, H);
          } else {
            all.forEach((o, i) => { if (i % 2) o.visible = false; });
            degraded = 2;
          }
        }
        frames = 0;
        slowFrames = 0;
      }

      lights.forEach((l, i) => {
        const o = orbits[i];
        l.position.set(
          o.r[0] * Math.cos(t * o.spd[0] + o.off[0]),
          o.r[1] * Math.sin(t * o.spd[1] + o.off[1]),
          o.r[2] * Math.cos(t * o.spd[2] + o.off[2]),
        );
        l.intensity = BASE[i] * (1 + 0.25 * Math.sin(t * (0.55 + i * 0.12) + i));
      });

      pulse = Math.max(0, pulse - dt * 1.4);
      flash.intensity = pulse * pulse * 2500;
      const spin = 1 + pulse * 7;

      for (const obj of all) {
        if (!obj.visible) continue;
        const u = obj.userData;
        obj.position.x += u.vx * dt;
        obj.position.y += (u.vy + Math.sin(t * u.speed + u.phase) * 0.4) * dt;
        obj.rotation.x += u.rx * dt * spin;
        obj.rotation.y += u.ry * dt * spin;
        obj.rotation.z += u.rz * dt;
        if (obj.position.x > 72) obj.position.x = -72;
        else if (obj.position.x < -72) obj.position.x = 72;
        if (obj.position.y > 52) obj.position.y = -52;
        else if (obj.position.y < -52) obj.position.y = 52;
      }

      sparkles.rotation.z = t * 0.01;
      spMat.opacity = 0.55 + Math.sin(t * 0.9 + 1) * 0.3;

      camera.position.x += (pointer.x * 3 - camera.position.x) * Math.min(1, dt * 2);
      camera.position.y += (-pointer.y * 2 - camera.position.y) * Math.min(1, dt * 2);
      camera.lookAt(0, 0, 0);
      draw();
    };

    const start = () => {
      if (reduceMotion) { draw(); return; }
      if (animId === null) { clock.getDelta(); animate(); }
    };
    const stop = () => { cancelAnimationFrame(animId); animId = null; };
    start();

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = () => {
      W = window.innerWidth; H = window.innerHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
      if (reduceMotion) draw();
    };
    window.addEventListener('resize', onResize);

    sceneRef.current = { scene, draw, reduceMotion };

    return () => {
      stop();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('lolly:pick', onPick);
      document.removeEventListener('visibilitychange', onVisibility);
      all.forEach(o => o.traverse(c => { if (c.isMesh) c.geometry.dispose(); }));
      Object.values(materials).forEach(m => m.dispose());
      scene.environment.dispose();
      spGeo.dispose(); spMat.dispose(); spTex.dispose();
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
      sceneRef.current = null;
    };
  // The scene is built once; the theme tint is applied below
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fade distant candy into the theme colour
  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    s.scene.fog.color.set(tint);
    if (s.reduceMotion) s.draw();
  }, [tint]);

  return <div ref={mountRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
}
