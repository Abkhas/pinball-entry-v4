// TIDELIGHT — plunger.js: the spring launcher in the right-hand service lane,
// its charge meter, the mouse drag and the SKILL SHOT light at the lane mouth.

import { C, PLUNGER, PF } from './table-geometry.js';
import { clamp } from './physics.js';

export const CHARGE_RATE = 1.15;
export const SKILL_VALUE = 10000;

export class Plunger {
  constructor() {
    this.charge = 0;
    this.charging = false;
    this.dragStart = null;
    this.launchFlash = 0;
    this.skillLit = true;
    this.skillArmed = false;
    this.skillFlash = 0;
    this.pulse = 0;
    this.loaded = false;
  }

  get tipY() {
    return PLUNGER.floor - 8 - this.charge * 64;
  }

  load(game) {
    this.charge = 0;
    this.charging = false;
    this.loaded = true;
    this.skillArmed = false;
  }

  beginCharge() {
    if (!this.loaded) return;
    this.charging = true;
  }

  release(game) {
    if (!this.charging) return;
    this.charging = false;
    this.launch(game);
  }

  launch(game) {
    const ball = game.balls.find((b) => b.mode === 'held');
    if (!ball) return;
    const speed = PLUNGER.minLaunch + this.charge * (PLUNGER.maxLaunch - PLUNGER.minLaunch);
    ball.mode = 'free';
    ball.x = PLUNGER.x;
    ball.y = this.tipY - ball.r - 2;
    ball.vx = 0;
    ball.vy = -speed;
    ball.trail.length = 0;
    this.loaded = false;
    this.launchFlash = 1;
    this.skillArmed = true;
    this.charge = 0;
    if (game.audio) game.audio.launch();
  }

  update(dt, game) {
    this.pulse += dt;
    this.launchFlash = Math.max(0, this.launchFlash - dt * 3);
    this.skillFlash = Math.max(0, this.skillFlash - dt * 2);
    if (this.charging) this.charge = Math.min(1, this.charge + dt * CHARGE_RATE);
    const held = game.balls.find((b) => b.mode === 'held');
    if (held) {
      held.x = PLUNGER.x;
      held.y = this.tipY - held.r - 2;
      held.vx = 0;
      held.vy = 0;
    }
    if (this.skillArmed) {
      const b = game.balls[0];
      if (b && b.mode === 'free' && b.x > 925 && b.y < 205) {
        this.skillArmed = false;
        this.skillLit = false;
        this.skillFlash = 1;
        game.stats.skill += 1;
        game.scoring.addRaw(SKILL_VALUE, 966, 216, 'SKILL SHOT +10,000', C.gold);
        if (game.audio) game.audio.skill();
      }
    }
    if (game.balls.every((b) => b.mode !== 'free') && !this.loaded && !held) {
      // Defensive: a ball should never exist in no mode, but never wedge the game.
      const b = game.balls[0];
      if (b && b.mode !== 'spiral' && b.mode !== 'current') {
        b.mode = 'held';
        this.loaded = true;
      }
    }
  }

  hitTest(x, y) {
    return x >= PLUNGER.laneLeft - 4 && x <= PLUNGER.laneRight &&
      y >= 480 && y <= PLUNGER.floor;
  }

  pressAt(x, y) {
    if (!this.hitTest(x, y)) return false;
    this.dragStart = y;
    this.beginCharge();
    return true;
  }

  dragTo(y) {
    if (this.dragStart === null) return;
    this.charge = clamp((this.dragStart - y) / 110, 0, 1);
  }

  draw(ctx, game) {
    const { laneLeft, laneRight, floor, x, top } = PLUNGER;
    ctx.save();

    // service lane
    const g = ctx.createLinearGradient(0, top, 0, floor);
    g.addColorStop(0, 'rgba(5, 34, 51, 0.55)');
    g.addColorStop(0.65, 'rgba(3, 20, 34, 0.85)');
    g.addColorStop(1, 'rgba(1, 9, 18, 0.95)');
    ctx.fillStyle = g;
    ctx.fillRect(laneLeft, top - 34, laneRight - laneLeft, floor - top + 34);

    ctx.strokeStyle = 'rgba(43, 127, 147, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(laneLeft, top - 34);
    ctx.lineTo(laneLeft, floor);
    ctx.moveTo(laneRight, top - 34);
    ctx.lineTo(laneRight, floor);
    ctx.stroke();

    // lane chevrons flowing up
    for (let i = 0; i < 6; i++) {
      const yy = floor - 80 - ((this.pulse * 70 + i * 96) % (floor - top - 120));
      ctx.strokeStyle = `rgba(84, 247, 255, ${0.12 + 0.1 * Math.sin(i)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(laneLeft + 12, yy + 7);
      ctx.lineTo(x, yy);
      ctx.lineTo(laneRight - 12, yy + 7);
      ctx.stroke();
    }

    // SKILL SHOT gate light
    ctx.save();
    ctx.translate(x, 178);
    ctx.strokeStyle = this.skillLit ? C.gold : 'rgba(43, 127, 147, 0.6)';
    ctx.lineWidth = 2;
    if (this.skillLit) {
      ctx.shadowColor = C.gold;
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = this.skillLit ? C.gold : 'rgba(255, 212, 121, 0.4)';
    ctx.font = '800 8px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SKILL', 0, 3);
    ctx.restore();

    // spring and rod
    const tipY = this.tipY;
    ctx.strokeStyle = 'rgba(43, 127, 147, 0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, tipY + 16);
    ctx.lineTo(x, floor);
    ctx.stroke();
    ctx.strokeStyle = C.railHi;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let yy = tipY + 18; yy < floor - 6; yy += 7) {
      const k = (yy - tipY) * 0.32;
      ctx.lineTo(x - Math.sin(k) * 8, yy);
    }
    ctx.stroke();

    // plunger cap
    ctx.fillStyle = this.charging ? C.gold : '#d9ffff';
    ctx.strokeStyle = 'rgba(2, 12, 22, 0.9)';
    ctx.lineWidth = 2;
    ctx.shadowColor = this.charging ? C.gold : C.cyan;
    ctx.shadowBlur = 12 + this.charge * 20;
    ctx.beginPath();
    ctx.roundRect(x - 18, tipY - 7, 36, 14, 5);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // charge meter
    const mx = laneRight + 6;
    ctx.fillStyle = 'rgba(2, 12, 22, 0.9)';
    ctx.fillRect(mx, 540, 6, 158);
    const fill = 158 * this.charge;
    const mg = ctx.createLinearGradient(0, 698, 0, 540);
    mg.addColorStop(0, C.green);
    mg.addColorStop(1, C.gold);
    ctx.fillStyle = mg;
    ctx.fillRect(mx, 698 - fill, 6, fill);
    ctx.strokeStyle = 'rgba(84, 247, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx, 540, 6, 158);

    ctx.fillStyle = 'rgba(234, 255, 255, 0.62)';
    ctx.font = '700 8px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(x - 28, 670);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('PLUNGER · SPACE', 0, 0);
    ctx.restore();

    const held = game.balls.find((b) => b.mode === 'held');
    if (held) {
      ctx.shadowColor = C.pearl;
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#efffff';
      ctx.beginPath();
      ctx.arc(held.x, held.y, held.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}
