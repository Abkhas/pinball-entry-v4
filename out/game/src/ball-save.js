// TIDELIGHT — ball-save.js: the opening grace window and the one save it grants.
// It owns only the timer and the rescue; the drain decides whether to ask.

import { C } from './table-geometry.js';

export const BALL_SAVE_TIME = 8.5;
export const SAVE_VALUE = 5000;

export class BallSave {
  constructor() {
    this.active = false;
    this.used = false;
    this.timer = 0;
    this.flash = 0;
    this.saves = 0;
  }

  start() {
    this.active = true;
    this.used = false;
    this.timer = BALL_SAVE_TIME;
    this.flash = 0.6;
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt);
    if (!this.active) return;
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      this.active = false;
    }
  }

  // Returns true when the drain was forgiven.
  rescue(game) {
    if (!this.active || this.used) return false;
    this.used = true;
    this.active = false;
    this.timer = 0;
    this.flash = 1;
    this.saves += 1;
    game.stats.saves += 1;
    game.scoring.addRaw(SAVE_VALUE, 640, 664, 'BALL SAVED +5,000', C.mint);
    if (game.audio) game.audio.save();
    return true;
  }

  drawBadge(ctx, x, y) {
    const on = this.active;
    const seconds = Math.max(0, this.timer);
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = on ? C.mint : 'rgba(43, 127, 147, 0.55)';
    ctx.fillStyle = on ? 'rgba(8, 46, 48, 0.9)' : 'rgba(4, 22, 36, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-58, -14, 116, 28, 14);
    ctx.fill();
    ctx.stroke();

    // little life-ring icon
    ctx.strokeStyle = on ? C.mint : 'rgba(43, 127, 147, 0.7)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-41, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-41, 0, 3, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(-41 + Math.cos(a) * 3, Math.sin(a) * 3);
      ctx.lineTo(-41 + Math.cos(a) * 7, Math.sin(a) * 7);
      ctx.stroke();
    }

    ctx.fillStyle = on ? C.pearl : 'rgba(234, 255, 255, 0.5)';
    ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(on ? `BALL SAVE ${seconds.toFixed(1)}` : 'BALL SAVE OFF', -28, 4);
    ctx.restore();
  }
}
