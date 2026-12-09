// TIDELIGHT — spinner.js: the mid-field whirlpool spinner.  Every pass spins the
// whirl, scores a tick and throws the ball out on a curved tangent.

import { C, SPINNER, SPINNER_VALUE } from './table-geometry.js';
import { collideCircle } from './physics.js';

export const SPINNER_COOLDOWN = 0.12;
export const SPIN_IMPULSE = 19;

export class Spinner {
  constructor() {
    this.x = SPINNER.x;
    this.y = SPINNER.y;
    this.r = SPINNER.r;
    this.angle = 0.4;
    this.speed = 3.2;
    this.flash = 0;
    this.cooldown = 0;
    this.hits = 0;
  }

  update(dt) {
    this.angle += this.speed * dt;
    this.speed *= 0.988;
    if (this.speed < 2.2) this.speed = 2.2;
    this.flash = Math.max(0, this.flash - dt * 3.5);
    this.cooldown = Math.max(0, this.cooldown - dt);
  }

  collide(ball, game) {
    const hit = collideCircle(ball, this.x, this.y, this.r, 0.82, 70);
    if (!hit) return;
    // whirl the ball around the rim instead of sending it straight back
    const dx = ball.x - this.x;
    const dy = ball.y - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const tx = -dy / d;
    const ty = dx / d;
    ball.vx += tx * 150;
    ball.vy += ty * 150;
    if (this.cooldown > 0) return;
    this.cooldown = SPINNER_COOLDOWN;
    this.speed = Math.min(30, this.speed + SPIN_IMPULSE);
    this.flash = 1;
    this.hits += 1;
    game.scoring.add(SPINNER_VALUE, this.x + 34, this.y - 34, null, game);
    game.stats.spins += 1;
    if (game.audio) game.audio.spinner();
  }

  draw(ctx) {
    const { x, y, r } = this;
    ctx.save();
    ctx.translate(x, y);

    const halo = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.7);
    halo.addColorStop(0, `rgba(24, 216, 198, ${0.12 + this.flash * 0.25})`);
    halo.addColorStop(1, 'rgba(24, 216, 198, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
    ctx.fill();

    const pool = ctx.createRadialGradient(0, 0, 3, 0, 0, r);
    pool.addColorStop(0, '#01060d');
    pool.addColorStop(0.55, '#032432');
    pool.addColorStop(1, '#0b5967');
    ctx.fillStyle = pool;
    ctx.shadowColor = C.teal;
    ctx.shadowBlur = 12 + this.flash * 22;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // three rotating arms of water
    for (let arm = 0; arm < 3; arm++) {
      const a0 = this.angle + (arm * Math.PI * 2) / 3;
      ctx.strokeStyle = arm === 0 ? 'rgba(141, 255, 198, 0.95)' : 'rgba(84, 247, 255, 0.55)';
      ctx.lineWidth = arm === 0 ? 3.6 : 2.2;
      ctx.beginPath();
      for (let s = 0; s <= 16; s++) {
        const t = s / 16;
        const a = a0 + t * 1.7;
        const rad = 4 + t * (r - 8);
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(234, 255, 255, ${0.5 + this.flash * 0.5})`;
    ctx.beginPath();
    ctx.arc(0, 0, 4 + this.flash * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(84, 247, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + this.angle * 0.15;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(84, 247, 255, 0.55)' : 'rgba(84, 247, 255, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3));
      ctx.lineTo(Math.cos(a) * (r + (i % 2 === 0 ? 8 : 6)), Math.sin(a) * (r + (i % 2 === 0 ? 8 : 6)));
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.font = '700 10px "Arial Narrow", Arial, sans-serif';
    ctx.fillStyle = 'rgba(84, 247, 255, 0.7)';
    ctx.textAlign = 'left';
    ctx.fillText('WHIRLPOOL', x + r + 14, y + 5);
    ctx.fillStyle = C.gold;
    ctx.fillText('250 / SPIN', x + r + 14, y + 19);
    ctx.restore();
  }
}
