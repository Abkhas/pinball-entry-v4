// TIDELIGHT — ramps.js: the SPIRAL ramp and the CURRENT orbit.  Each is a real
// captured path: the ball enters at a lit mouth, rides the channel, then ejects
// back onto the playfield with a score.  The SPIRAL carries the PEARL JACKPOT.

import {
  C, SPIRAL_PATH, SPIRAL_MOUTH, SPIRAL_EXIT, SPIRAL_VALUE,
  CURRENT_PATH, CURRENT_MOUTH, CURRENT_EXIT, CURRENT_VALUE,
  PEARL, JACKPOT_BASE, LOCK_VALUE,
} from './table-geometry.js';
import { clamp } from './physics.js';

export const RAMP_SPEED_MIN = 420;
export const RAMP_SPEED_MAX = 760;
export const CAPTURE_COOLDOWN = 0.4;

function polyLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return total;
}

function samplePath(points, t) {
  let remaining = clamp(t, 0, 1) * polyLength(points);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (remaining <= len) {
      const f = len > 0 ? remaining / len : 0;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }
    remaining -= len;
  }
  return points[points.length - 1];
}

function tracePath(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const mx = (prev.x + cur.x) / 2;
    const my = (prev.y + cur.y) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

export class Ramps {
  constructor() {
    this.spiral = {
      points: SPIRAL_PATH,
      mouth: SPIRAL_MOUTH,
      exit: SPIRAL_EXIT,
      length: polyLength(SPIRAL_PATH),
      lit: true,
      flash: 0,
      cooldown: 0,
      value: SPIRAL_VALUE,
    };
    this.current = {
      points: CURRENT_PATH,
      mouth: CURRENT_MOUTH,
      exit: CURRENT_EXIT,
      length: polyLength(CURRENT_PATH),
      lit: true,
      flash: 0,
      cooldown: 0,
      value: CURRENT_VALUE,
    };
    this.pearlPulse = 0;
  }

  update(dt, game) {
    this.spiral.flash = Math.max(0, this.spiral.flash - dt * 2.6);
    this.current.flash = Math.max(0, this.current.flash - dt * 2.6);
    this.spiral.cooldown = Math.max(0, this.spiral.cooldown - dt);
    this.current.cooldown = Math.max(0, this.current.cooldown - dt);
    this.pearlPulse += dt;

    for (const ball of game.balls) {
      if (ball.mode !== 'spiral' && ball.mode !== 'current') continue;
      const ramp = ball.mode === 'spiral' ? this.spiral : this.current;
      ball.rampT += (ball.rampSpeed * dt) / ramp.length;
      if (ball.rampT >= 1) {
        const side = ball.mode;
        ball.mode = 'free';
        ball.x = ramp.exit.x;
        ball.y = ramp.exit.y;
        ball.vx = ramp.exit.vx;
        ball.vy = ramp.exit.vy;
        ball.trail.length = 0;
        ramp.cooldown = CAPTURE_COOLDOWN;
        this.complete(side, ramp, game);
      } else {
        const p = samplePath(ramp.points, ball.rampT);
        ball.x = p.x;
        ball.y = p.y;
        ball.vx = 0;
        ball.vy = 0;
      }
    }
  }

  complete(side, ramp, game) {
    if (side === 'spiral') {
      game.stats.spiral += 1;
      game.scoring.add(SPIRAL_VALUE, ramp.exit.x - 20, ramp.exit.y - 20, 'SPIRAL', game);
      ramp.flash = 1;
      game.modes.onSpiralComplete(game);
      if (game.modes.jackpotLit && game.audio) game.audio.jackpot();
    } else {
      game.stats.current += 1;
      if (game.modes.pearlLit && game.modes.locks < 3) {
        game.modes.lockPearl(game);
        game.scoring.add(LOCK_VALUE, ramp.exit.x - 10, ramp.exit.y - 24, 'PEARL LOCK', game);
      } else {
        game.scoring.add(CURRENT_VALUE, ramp.exit.x - 10, ramp.exit.y - 24, 'CURRENT', game);
      }
      ramp.flash = 1;
      game.modes.onCurrentComplete(game);
    }
  }

  capture(ball, game) {
    if (ball.mode !== 'free') return;
    if (this.spiral.cooldown <= 0 &&
      Math.hypot(ball.x - this.spiral.mouth.x, ball.y - this.spiral.mouth.y) < this.spiral.mouth.r) {
      ball.mode = 'spiral';
      ball.rampT = 0;
      ball.rampSpeed = clamp(Math.hypot(ball.vx, ball.vy) * 0.7, RAMP_SPEED_MIN, RAMP_SPEED_MAX);
      ball.trail.length = 0;
      this.spiral.flash = 1;
      return;
    }
    if (this.current.cooldown <= 0 &&
      Math.hypot(ball.x - this.current.mouth.x, ball.y - this.current.mouth.y) < this.current.mouth.r) {
      ball.mode = 'current';
      ball.rampT = 0;
      ball.rampSpeed = clamp(Math.hypot(ball.vx, ball.vy) * 0.7, RAMP_SPEED_MIN, RAMP_SPEED_MAX);
      ball.trail.length = 0;
      this.current.flash = 1;
    }
  }

  draw(ctx, game) {
    const mult = game.scoring.multiplier;
    this.drawTube(ctx, this.current, C.teal, 'rgba(84, 247, 255, 0.55)', game);
    this.drawTube(ctx, this.spiral, C.gold, 'rgba(255, 212, 121, 0.55)', game);

    this.drawMouth(ctx, this.current, C.cyan, this.current.flash);
    this.drawMouth(ctx, this.spiral, C.gold, this.spiral.flash);

    // arrow markers riding the current
    const flow = (game.clock * 0.55) % 1;
    for (let i = 0; i < 7; i++) {
      const t = (i / 7 + flow) % 1;
      const p = samplePath(this.current.points, t);
      const q = samplePath(this.current.points, Math.min(1, t + 0.015));
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(84, 247, 255, 0.75)';
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4, 5);
      ctx.lineTo(-4, -5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // lit arrow markers riding the spiral too
    const spiralFlow = (game.clock * 0.44 + 0.3) % 1;
    for (let i = 0; i < 6; i++) {
      const t = (i / 6 + spiralFlow) % 1;
      const p = samplePath(this.spiral.points, t);
      const q = samplePath(this.spiral.points, Math.min(1, t + 0.015));
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a);
      ctx.fillStyle = this.spiral.lit ? 'rgba(255, 212, 121, 0.92)' : 'rgba(255, 212, 121, 0.35)';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-4, 5.5);
      ctx.lineTo(-4, -5.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // plaques — one lit insert line each: name, multiplier, value
    this.drawPlaque(ctx, 700, 250, `SPIRAL ×${mult} — ${(this.spiral.value * mult).toLocaleString('en-US')}`, C.gold, this.spiral.lit);
    this.drawPlaque(ctx, 386, 540, `CURRENT ×${mult} — ${(this.current.value * mult).toLocaleString('en-US')}`, C.cyan, this.current.lit);

    this.drawPearl(ctx, game);
  }

  drawTube(ctx, ramp, color, inner, game) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tracePath(ctx, ramp.points);
    ctx.strokeStyle = 'rgba(2, 12, 22, 0.95)';
    ctx.lineWidth = 26;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.22 + ramp.flash * 0.25;
    ctx.lineWidth = 22;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14 + ramp.flash * 24;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(234, 255, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -game.clock * 40;
    ctx.stroke();
    ctx.setLineDash([]);
    tracePath(ctx, ramp.points);
    ctx.strokeStyle = inner;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
  }

  drawMouth(ctx, ramp, color, flash) {
    const { x, y, r } = ramp.mouth;
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 2, x, y, r + 12);
    g.addColorStop(0, 'rgba(234, 255, 255, 0.8)');
    g.addColorStop(0.35, color);
    g.addColorStop(1, 'rgba(4, 20, 34, 0)');
    ctx.globalAlpha = 0.32 + flash * 0.4;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r + 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r - 2, 0.25, Math.PI * 1.72);
    ctx.stroke();
    ctx.fillStyle = C.pearl;
    ctx.beginPath();
    ctx.moveTo(x, y - r + 1);
    ctx.lineTo(x + 7, y - r + 13);
    ctx.lineTo(x - 7, y - r + 13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPlaque(ctx, x, y, text, color, lit) {
    ctx.save();
    ctx.globalAlpha = lit ? 1 : 0.62;
    ctx.fillStyle = 'rgba(2, 14, 25, 0.85)';
    ctx.strokeStyle = lit ? color : 'rgba(43, 127, 147, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - 68, y - 17, 152, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = lit ? C.pearl : 'rgba(234, 255, 255, 0.6)';
    if (lit) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
    }
    ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(text, x + 8, y + 1);
    ctx.restore();
  }

  drawPearl(ctx, game) {
    const { x, y } = PEARL;
    const bloom = game.modes.bloom;
    const lit = game.modes.jackpotLit;
    const pulse = 0.5 + 0.5 * Math.sin(this.pearlPulse * 2.4);
    ctx.save();
    const halo = ctx.createRadialGradient(x, y, 2, x, y, 54);
    halo.addColorStop(0, `rgba(255, 255, 255, ${lit ? 0.85 : 0.4})`);
    halo.addColorStop(0.25, `rgba(255, 212, 121, ${lit ? 0.55 : 0.24})`);
    halo.addColorStop(1, 'rgba(255, 212, 121, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 54, 0, Math.PI * 2);
    ctx.fill();
    const orb = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, PEARL.r);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.4, '#f7fff9');
    orb.addColorStop(0.75, '#c9f6e7');
    orb.addColorStop(1, '#6ea8a8');
    ctx.fillStyle = orb;
    ctx.shadowColor = C.gold;
    ctx.shadowBlur = lit ? 26 + pulse * 16 : 8;
    ctx.beginPath();
    ctx.arc(x, y, PEARL.r + (lit ? pulse * 1.4 : 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 5, 0, Math.PI * 1.4);
    ctx.stroke();

    // The pearl sits between the three top lanes and directly above the spiral
    // mouth, so its caption hangs off to the right where the field is clear.
    ctx.textAlign = 'left';
    const tx = x + 34;
    ctx.fillStyle = lit ? C.gold : 'rgba(255, 212, 121, 0.6)';
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('PEARL JACKPOT', tx, y - 4);
    ctx.fillStyle = lit ? C.pearl : 'rgba(234, 255, 255, 0.65)';
    ctx.font = '800 11px Arial, sans-serif';
    const value = bloom && lit
      ? `×5 — ${(JACKPOT_BASE * 5).toLocaleString('en-US')}`
      : (JACKPOT_BASE).toLocaleString('en-US');
    ctx.fillText(value, tx, y + 11);
    ctx.restore();
  }

  drawRiders(ctx, game) {
    for (const ball of game.balls) {
      if (ball.mode !== 'spiral' && ball.mode !== 'current') continue;
      const ramp = ball.mode === 'spiral' ? this.spiral : this.current;
      const p = samplePath(ramp.points, ball.rampT);
      ctx.save();
      ctx.shadowColor = ball.mode === 'spiral' ? C.gold : C.cyan;
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#f4ffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(84, 247, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(p.x - 2, p.y - 2, ball.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
