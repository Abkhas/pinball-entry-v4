// TIDELIGHT — drain.js: the mouth at the bottom of the trench, the outlane
// mouths beside it, and the sensor that hands a falling ball to the game.

import { C, DRAIN, OUTLANES, INLANES, PF } from './table-geometry.js';

export const DRAIN_DEPTH = DRAIN.y + 4;

export class Drain {
  constructor() {
    this.flash = 0;
    this.pulse = 0;
    this.lost = 0;
  }

  update(dt) {
    this.pulse += dt;
    this.flash = Math.max(0, this.flash - dt * 2);
  }

  check(ball, game) {
    if (ball.mode !== 'free') return false;
    const inMouth = ball.y - ball.r > DRAIN_DEPTH &&
      ball.x > DRAIN.left - 8 && ball.x < DRAIN.right + 8;
    const fellOut = ball.y - ball.r > PF.bottom + 26;
    if (!inMouth && !fellOut) return false;
    this.flash = 1;
    this.lost += 1;
    game.drainBall(ball);
    return true;
  }

  draw(ctx, game) {
    const { left, right, y } = DRAIN;
    const cx = (left + right) / 2;
    ctx.save();

    const g = ctx.createLinearGradient(0, y - 54, 0, y + 8);
    g.addColorStop(0, 'rgba(2, 10, 20, 0)');
    g.addColorStop(0.55, 'rgba(1, 4, 10, 0.75)');
    g.addColorStop(1, '#01040a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(left, y - 50);
    ctx.lineTo(left + 18, y);
    ctx.lineTo(right - 18, y);
    ctx.lineTo(right, y - 50);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 138, 122, ${0.35 + this.flash * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, y - 46);
    ctx.lineTo(left + 18, y - 2);
    ctx.lineTo(right - 18, y - 2);
    ctx.lineTo(right, y - 46);
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const a = 0.2 + ((this.pulse * 0.6 + i * 0.2) % 1) * 0.6;
      ctx.strokeStyle = `rgba(255, 138, 122, ${a * 0.55})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, y - 16, 12 + i * 9, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }

    ctx.fillStyle = C.coral;
    ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DRAIN', cx, y + 4);

    // outlane and inlane marks
    for (const o of OUTLANES) {
      ctx.fillStyle = 'rgba(255, 138, 122, 0.65)';
      ctx.font = '700 9px Arial, sans-serif';
      ctx.fillText('OUT', o.x, o.y + 4);
      ctx.strokeStyle = 'rgba(255, 138, 122, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(o.x - 10, o.y - 10);
      ctx.lineTo(o.x, o.y + 6);
      ctx.lineTo(o.x + 10, o.y - 10);
      ctx.stroke();
    }
    for (const i of INLANES) {
      ctx.fillStyle = `rgba(141, 255, 198, ${0.55 + (game.ballSave.active ? 0.35 : 0)})`;
      ctx.font = '700 9px Arial, sans-serif';
      ctx.fillText('IN', i.x, i.y + 4);
      ctx.beginPath();
      ctx.arc(i.x, i.y - 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
