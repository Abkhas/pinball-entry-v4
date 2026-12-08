// TIDELIGHT — audio.js: every sound is synthesized at run time with WebAudio.
// No samples, no files, no network.  The context is created on the first real
// key or pointer gesture so browser autoplay policy stays happy.

const MASTER_VOLUME = 0.22;

export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ready = false;
  }

  unlock() {
    if (this.ready) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = MASTER_VOLUME;
    this.master.connect(this.ctx.destination);
    this.ready = true;
  }

  tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null, delay = 0) {
    if (!this.ready || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur = 0.08, vol = 0.4, freq = 1800, delay = 0) {
    if (!this.ready || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const frames = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.9;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  flipper(side) {
    this.noise(0.05, 0.5, side === 'left' ? 1200 : 1600);
    this.tone(side === 'left' ? 130 : 150, 0.06, 'square', 0.22, 90);
  }

  jelly() {
    this.tone(380, 0.14, 'sine', 0.5, 720);
    this.tone(760, 0.08, 'triangle', 0.16, 980, 0.02);
  }

  snap() {
    this.noise(0.09, 0.55, 900);
    this.tone(180, 0.16, 'sawtooth', 0.28, 90);
  }

  target() {
    this.tone(520, 0.07, 'square', 0.28, 260);
    this.noise(0.04, 0.3, 2400);
  }

  spinner() {
    this.tone(1400, 0.035, 'square', 0.12, 1100);
  }

  rollover() {
    this.tone(880, 0.1, 'triangle', 0.3, 1320);
  }

  launch() {
    this.tone(90, 0.42, 'sawtooth', 0.28, 680);
    this.noise(0.2, 0.28, 700);
  }

  save() {
    this.tone(520, 0.16, 'sine', 0.4, 780);
    this.tone(780, 0.24, 'sine', 0.32, 1040, 0.1);
  }

  lock() {
    this.tone(220, 0.1, 'square', 0.3, 160);
    this.tone(440, 0.28, 'sine', 0.3, 660, 0.08);
  }

  jackpot() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this.tone(f, 0.34, 'triangle', 0.36, f * 1.01, i * 0.09);
    });
  }

  bloom() {
    [130, 196, 261, 392].forEach((f, i) => this.tone(f, 0.9, 'sine', 0.28, f, i * 0.05));
    this.noise(0.5, 0.18, 500);
  }

  bloomEnd() {
    this.tone(392, 0.4, 'sine', 0.24, 196);
  }

  depth() {
    this.tone(196, 0.5, 'sine', 0.3, 392);
    this.tone(294, 0.7, 'triangle', 0.2, 588, 0.08);
  }

  bonus() {
    [660, 880, 1100].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.3, f, i * 0.06));
  }

  multiplier() {
    this.tone(440, 0.12, 'square', 0.26, 660);
    this.tone(660, 0.2, 'square', 0.22, 880, 0.08);
  }

  skill() {
    this.tone(784, 0.12, 'triangle', 0.34, 1175);
    this.tone(1175, 0.28, 'triangle', 0.26, 1568, 0.1);
  }

  drain() {
    this.tone(160, 0.5, 'sine', 0.32, 50);
  }

  start() {
    [262, 330, 392, 523].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.3, f, i * 0.1));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.3, f * 0.98, i * 0.16));
  }

  nudge() {
    this.noise(0.12, 0.5, 240);
  }

  tilt() {
    this.tone(120, 0.7, 'sawtooth', 0.3, 60);
  }

  button() {
    this.tone(720, 0.05, 'square', 0.16, 900);
  }
}
