// ── Chase-style chiptune music ─────────────────────────────────────────────────
// Original composition using Web Audio API — no external files needed.
// Two independent voices: square-wave melody + triangle-wave bass.

const BPM   = 168;
const q     = 60 / BPM;          // quarter note  ≈ 0.357 s
const e     = q / 2;             // eighth note   ≈ 0.179 s
const de    = q * 0.75;          // dotted eighth ≈ 0.268 s
const h     = q * 2;             // half note     ≈ 0.714 s
const R     = 0;                 // rest (silence)

// Frequencies (Hz) — G major
const [G3,A3,B3,C4,D4] = [196,220,247,262,294];
const [G4,A4,B4,C5,D5,E5,F5,G5] = [392,440,494,523,587,659,698,784];

// ── Melody (square wave) ───────────────────────────────────────────────────────
// Fun bouncy chase phrase that loops seamlessly
const MELODY = [
  // Phrase A
  [G4,e],[G4,e],[B4,e],[D5,e],  [E5,e],[D5,e],[B4,e],[G5,e],
  [A4,e],[A4,e],[C5,e],[E5,e],  [D5,de],[C5,e],[A4,e],[R,e],
  // Phrase B
  [G4,e],[G4,e],[B4,e],[C5,e],  [D5,e],[E5,e],[G5,e],[E5,e],
  [D5,e],[B4,e],[A4,e],[G4,e],  [A4,e],[B4,e],[A4,e],[R,e],
  // Phrase C (higher energy)
  [D5,e],[D5,e],[E5,e],[F5,e],  [G5,e],[F5,e],[E5,e],[D5,e],
  [C5,e],[B4,e],[A4,e],[B4,e],  [C5,e],[D5,e],[C5,e],[R,e],
  // Phrase D (return home)
  [G4,e],[A4,e],[B4,e],[C5,e],  [D5,e],[G5,e],[E5,e],[C5,e],
  [B4,e],[A4,e],[G4,e],[A4,e],  [G4,h],[R,e],[R,e],
];

// ── Bass (triangle wave) ───────────────────────────────────────────────────────
// Roots and fifths that underpin the melody
const BASS = [
  [G3,q],[R,e],[G3,e],[R,q],    [D4,q],[R,q],
  [G3,q],[R,e],[C4,e],[R,q],    [D4,q],[R,q],
  [G3,q],[R,e],[G3,e],[R,q],    [A3,q],[R,q],
  [B3,q],[R,e],[D4,e],[R,q],    [G3,h],
  [G3,q],[R,e],[G3,e],[R,q],    [D4,q],[R,q],
  [G3,q],[R,e],[C4,e],[R,q],    [D4,q],[R,q],
  [G3,q],[R,e],[B3,e],[R,q],    [C4,q],[R,q],
  [G3,q],[R,e],[D4,e],[R,q],    [G3,h],
];

// ─────────────────────────────────────────────────────────────────────────────

export class MusicPlayer {
  constructor() {
    this.ctx     = null;
    this.master  = null;
    this.playing = false;
    this.timer   = null;
    this.volume  = 0.45;
    this._voices = [];
  }

  start() {
    if (this.playing) return;

    try {
      this.ctx    = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;

      // Simple delay echo for a retro feel
      const delay     = this.ctx.createDelay(0.6);
      const echo      = this.ctx.createGain();
      delay.delayTime.value = 0.22;
      echo.gain.value       = 0.18;
      this.master.connect(delay);
      delay.connect(echo);
      echo.connect(this.master);
      this.master.connect(this.ctx.destination);

      const t0 = this.ctx.currentTime + 0.08;
      this._voices = [
        { seq: MELODY, idx: 0, next: t0, type: 'square',   gain: 0.10 },
        { seq: BASS,   idx: 0, next: t0, type: 'triangle', gain: 0.16 },
      ];
      this.playing = true;
      this._schedule();
    } catch (e) {
      console.warn('Web Audio not available:', e);
    }
  }

  stop() {
    this.playing = false;
    clearTimeout(this.timer);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
      setTimeout(() => { this.ctx?.close(); this.ctx = null; }, 400);
    }
  }

  setVolume(v) {
    this.volume = v;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }
  }

  _scheduleVoice(v) {
    const horizon = this.ctx.currentTime + 0.28;
    while (v.next < horizon) {
      const [freq, dur] = v.seq[v.idx % v.seq.length];
      if (freq > 0) {
        const osc  = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type             = v.type;
        osc.frequency.value  = freq;
        gain.gain.setValueAtTime(v.gain, v.next);
        gain.gain.setTargetAtTime(0, v.next + dur * 0.78, 0.03);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(v.next);
        osc.stop(v.next + dur + 0.06);
      }
      v.next += dur;
      v.idx++;
    }
  }

  _schedule() {
    if (!this.playing || !this.ctx) return;
    this._voices.forEach(v => this._scheduleVoice(v));
    this.timer = setTimeout(() => this._schedule(), 50);
  }
}
