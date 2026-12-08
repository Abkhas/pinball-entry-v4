// TIDELIGHT — flippers.js: the two paddles, their snap arcs, the capsule collision
// that launches a resting ball, and the SNAP bonus a hard hit pays.  Angles are
// canvas radians: 0 points right, positive points down.

import { C, FLIPPERS, SNAP_BONUS } from './table-geometry.js';
import { clamp, dot } from './physics.js';

export const FLIP_UP_SPEED = 21;
export const FLIP_DOWN_SPEED = 9;
export const FLIP_BOUNCE = 0.42;
export const SNAP_KICK = 430;
export const SNAP_COOLDOWN = 0.55;

class Flipper {
  constructor(cfg) {
    this.cfg = cfg;
    this.side = cfg.side;
    this.angle = cfg.rest;
    this.omega = 0;
    this.pressed = false;
    this.flash = 0;
    this.snapCooldown = 0;
    this.motionArc = 0;
  }

  get tip() {
    return {
      x: this.cfg.x + Math.cos(this.angle) * this.cfg.len,
      y: this.cfg.y + Math.sin(this.angle) * this.cfg.len,
    };
  }

  setPressed(down, game) {
    if (down === this.pressed) return;
    this.pressed = down;
    if (down && game) {
      this.flash = 1;
      if (game.audio) game.audio.flipper(this.side);
    }
  }

  update(dt) {
    const target = this.pressed ? this.cfg.up : this.cfg.rest;
    const speed = this.pressed ? FLIP_UP_SPEED : FLIP_DOWN_SPEED;
    const diff = target - this.angle;
    if (Math.abs(diff) <= speed * dt) {
      this.omega = diff / dt;
      this.angle = target;
    } else {
      this.omega = Math.sign(diff) * speed;
      this.angle += this.omega * dt;
    }
    this.flash = Math.max(0, this.flash - dt * 4);
    this.snapCooldown = Math.max(0, this.snapCooldown - dt);
    if (this.omega !== 0) this.motionArc = Math.min(1, this.motionArc + dt * 6);
    else this.motionArc = Math.max(0, this.motionArc - dt * 3);
  }

  collide(ball, game) {
    const pivot = this.cfg;
    const tip = this.tip;
    const dx = tip.x - pivot.x;
    const dy = tip.y - pivot.y;
    const len2 = dx * dx + dy * dy;
    const t = clamp(((ball.x - pivot.x) * dx + (ball.y - pivot.y) * dy) / len2, 0, 1.04);
    const cx = pivot.x + dx * t;
    const cy = pivot.y + dy * t;
    let nx = ball.x - cx;
    let ny = ball.y - cy;
    let dist = Math.hypot(nx, ny);
    const radius = ball.r + this.cfg.r;
    if (dist >= radius) return;

    if (dist < 0.001) {
      nx = -dy;
      ny = dx;
      dist = Math.hypot(nx, ny) || 1;
    }
    nx /= dist;
    ny /= dist;
    ball.x = cx + nx * (radius + 0.1);
    ball.y = cy + ny * (radius + 0.1);

    const rx = cx - pivot.x;
    const ry = cy - pivot.y;
    const pvx = -this.omega * ry;
    const pvy = this.omega * rx;
    const rvx = ball.vx - pvx;
    const rvy = ball.vy - pvy;
    const vn = dot(rvx, rvy, nx, ny);
    if (vn < 0) {
      ball.vx -= (1 + FLIP_BOUNCE) * vn * nx;
      ball.vy -= (1 + FLIP_BOUNCE) * vn * ny;
    }

    if (this.omega > 1.2) {
      const power = Math.min(1, this.omega / FLIP_UP_SPEED);
      ball.vx += nx * (120 + SNAP_KICK * power);
      ball.vy += ny * (120 + SNAP_KICK * power);
      // A little tangential English from the point of contact along the paddle.
      const tx = -ny;
      const ty = nx;
      const flick = this.omega * this.cfg.len * t * 0.35;
      ball.vx += tx * flick * Math.sign(1 - t * 0.5);
      ball.vy += ty * flick * Math.sign(1 - t * 0.5);
      if (this.snapCooldown <= 0 && Math.hypot(ball.vx, ball.vy) > 760) {
        this.snapCooldown = SNAP_COOLDOWN;
        game.scoring.add(SNAP_BONUS, tip.x, tip.y - 24, '+5,000', game, true);
        game.stats.snaps += 1;
        if (game.audio) game.audio.snap();
      }
    }
  }

  drawSweep(ctx) {
    if (this.motionArc <= 0.02) return;
    const pivot = this.cfg;
    const from = this.pressed ? this.cfg.rest : this.angle;
    const to = this.angle;
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    ctx.save();
    ctx.globalAlpha = 0.18 * this.motionArc;
    const grad = ctx.createRadialGradient(pivot.x, pivot.y, 8, pivot.x, pivot.y, this.cfg.len + 8);
    grad.addColorStop(0, 'rgba(84, 247, 255, 0)');
    grad.addColorStop(1, this.side === 'left' ? 'rgba(84, 247, 255, 0.9)' : 'rgba(141, 255, 198, 0.9)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.arc(pivot.x, pivot.y, this.cfg.len + 8, lo, hi);
    ctx.closePath();
    ctx.fill();

    // Three speed arcs make the snap readable at thumbnail size.
    ctx.strokeStyle = this.side === 'left' ? 'rgba(132, 252, 255, 0.95)' : 'rgba(160, 255, 206, 0.95)';
    ctx.globalAlpha = 0.62 * this.motionArc;
    for (const k of [0.34, 0.6, 0.88]) {
      ctx.lineWidth = 1.4 + k * 1.6;
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, this.cfg.len * k, lo, hi);
      ctx.stroke();
    }
    ctx.restore();
  }

  draw(ctx) {
    const pivot = this.cfg;
    const tip = this.tip;
    const glow = this.side === 'left' ? C.cyan : C.mint;
    this.drawSweep(ctx);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = 'rgba(6, 26, 40, 0.9)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();

    const grad = ctx.createLinearGradient(pivot.x, pivot.y, tip.x, tip.y);
    grad.addColorStop(0, '#d9ffff');
    grad.addColorStop(0.55, glow);
    grad.addColorStop(1, this.side === 'left' ? '#1a9baf' : '#1faf86');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();

    ctx.fillStyle = '#062335';
    ctx.strokeStyle = glow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tip pivot: a ring, not a pearl, so it never reads as a second ball.
    ctx.fillStyle = '#07293b';
    ctx.strokeStyle = glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export class Flippers {
  constructor() {
    this.items = FLIPPERS.map((cfg) => new Flipper(cfg));
    this.left = this.items[0];
    this.right = this.items[1];
  }

  setPressed(side, down, game) {
    this.items.forEach((f) => {
      if (f.side === side) f.setPressed(down, game);
    });
  }

  update(dt) {
    this.items.forEach((f) => f.update(dt));
  }

  collide(ball, game) {
    this.items.forEach((f) => f.collide(ball, game));
  }

  draw(ctx) {
    this.items[0].draw(ctx);
    this.items[1].draw(ctx);
  }
}
