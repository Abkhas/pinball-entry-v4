// TIDELIGHT — scoring.js: score, multiplier, combo chain, floating numbers and
// the per-shot statistics the proof panel later explains.

import { C } from './table-geometry.js';

export const MULTIPLIER_MAX = 5;
export const COMBO_WINDOW = 4;
export const COMBO_BONUS_EVERY = 8;
export const COMBO_BONUS = 2500;

export function formatScore(n) {
  return Math.round(n).toLocaleString('en-US');
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export class Scoring {
  constructor() {
    this.score = 0;
    this.multiplier = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.popups = [];
    this.flash = 0;
    this.stats = {
      spiral: 0,
      current: 0,
      jellies: 0,
      targets: 0,
      spins: 0,
      rollovers: 0,
      snaps: 0,
      saves: 0,
      crown: 0,
      skill: 0,
      maxCombo: 0,
      longestBall: 0,
      ballTime: 0,
    };
  }

  add(base, x, y, label, game, raw = false) {
    const pts = raw ? Math.round(base) : Math.round(base * this.multiplier);
    this.score += pts;
    this.flash = 1;
    if (!raw) {
      this.combo += 1;
      this.comboTimer = COMBO_WINDOW;
      if (this.combo > this.stats.maxCombo) this.stats.maxCombo = this.combo;
      if (this.combo % COMBO_BONUS_EVERY === 0) {
        const bonus = COMBO_BONUS * this.multiplier;
        this.score += bonus;
        this.popup(`COMBO ×${this.combo} +${formatScore(bonus)}`, x, y - 26, C.gold);
      }
    }
    const text = label
      ? (label.startsWith('+') || label.startsWith('×') ? label : `${label} +${formatScore(pts)}`)
      : `+${formatScore(pts)}`;
    this.popup(text, x, y, label === 'PEARL LOCK' ? C.gold : C.pearl);
    return pts;
  }

  addRaw(base, x, y, text, color = C.pearl) {
    this.score += Math.round(base);
    this.flash = 1;
    this.popup(text, x, y, color);
    return Math.round(base);
  }

  popup(text, x, y, color = C.pearl) {
    this.popups.push({ text, x, y, age: 0, life: 1.5, color });
    if (this.popups.length > 18) this.popups.shift();
  }

  setMultiplier(n, game, announce = true) {
    const next = Math.max(1, Math.min(MULTIPLIER_MAX, Math.round(n)));
    if (next === this.multiplier) return;
    this.multiplier = next;
    if (announce) {
      this.popup(`MULTIPLIER ×${next}`, 640, 372, C.gold);
      if (game && game.audio) game.audio.multiplier();
    }
  }

  bumpMultiplier(game) {
    if (this.multiplier < MULTIPLIER_MAX) this.setMultiplier(this.multiplier + 1, game, true);
    else this.popup('MULTIPLIER MAX', 640, 372, C.gold);
  }

  resetCombo() {
    this.combo = 0;
    this.comboTimer = 0;
  }

  resetBallHits() {
    const s = this.stats;
    s.spiral = 0;
    s.current = 0;
    s.jellies = 0;
    s.targets = 0;
    s.spins = 0;
    s.rollovers = 0;
    s.snaps = 0;
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt * 3);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.resetCombo();
    }
    for (const p of this.popups) p.age += dt;
    this.popups = this.popups.filter((p) => p.age < p.life);
  }

  drawPopups(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    for (const p of this.popups) {
      const t = p.age / p.life;
      const alpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '800 17px "Arial Narrow", Arial, sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(2, 10, 20, 0.9)';
      ctx.strokeText(p.text, p.x, p.y - p.age * 36);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.fillText(p.text, p.x, p.y - p.age * 36);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}
