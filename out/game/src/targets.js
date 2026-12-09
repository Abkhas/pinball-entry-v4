// TIDELIGHT — targets.js: the A-B-Y-S-S drop bank on the right shelf and the
// three top rollover lanes.  Both are real collision/sensor surfaces and both
// report progress to the depth modes.

import {
  C, DROP_BANK, DROP_VALUE, BANK_VALUE, ROLLOVERS, ROLLOVER_VALUE,
  CROWN_TARGETS, CROWN_SHARD_VALUE,
} from './table-geometry.js';
import { collideCircle } from './physics.js';

export const TARGET_COOLDOWN = 0.14;
export const ROLLOVER_RADIUS = 20;
export const BANK_RESET_TIME = 3.4;

export class Targets {
  constructor() {
    this.bank = DROP_BANK.letters.map((letter, i) => ({
      letter,
      x: DROP_BANK.x + i * DROP_BANK.dx,
      y: DROP_BANK.y + i * DROP_BANK.dy,
      angle: DROP_BANK.angle,
      w: DROP_BANK.w,
      h: DROP_BANK.h,
      down: false,
      flash: 0,
      cooldown: 0,
    }));
    this.rollovers = ROLLOVERS.map((r, i) => ({ ...r, index: i, lit: false, flash: 0, cooldown: 0 }));
    this.crown = CROWN_TARGETS.map((t, i) => ({ ...t, index: i, claimed: false, flash: 0, cooldown: 0 }));
    this.resetTimer = 0;
    this.bankFlash = 0;
  }

  get downCount() {
    return this.bank.filter((t) => t.down).length;
  }

  get litCount() {
    return this.rollovers.filter((r) => r.lit).length;
  }

  get allDown() {
    return this.downCount === this.bank.length;
  }

  get allLit() {
    return this.litCount === this.rollovers.length;
  }

  update(dt) {
    this.bank.forEach((t) => {
      t.flash = Math.max(0, t.flash - dt * 4);
      t.cooldown = Math.max(0, t.cooldown - dt);
    });
    this.rollovers.forEach((r) => {
      r.flash = Math.max(0, r.flash - dt * 4);
      r.cooldown = Math.max(0, r.cooldown - dt);
    });
    this.crown.forEach((c) => {
      c.flash = Math.max(0, c.flash - dt * 2.4);
      c.cooldown = Math.max(0, c.cooldown - dt);
    });
    this.bankFlash = Math.max(0, this.bankFlash - dt * 2);
    if (this.resetTimer > 0) {
      this.resetTimer -= dt;
      if (this.resetTimer <= 0) this.bank.forEach((t) => { t.down = false; });
    }
  }

  collide(ball, game) {
    if (game.modes.crownLit && !game.modes.crownRun && ball.mode === 'free') {
      for (const c of this.crown) {
        if (c.claimed || c.cooldown > 0) continue;
        if (Math.hypot(ball.x - c.x, ball.y - c.y) > c.r + ball.r) continue;
        collideCircle(ball, c.x, c.y, c.r, 0.92, 1.2);
        c.claimed = true;
        c.flash = 1;
        c.cooldown = TARGET_COOLDOWN;
        game.modes.collectCrownShard(game, c.index);
        return CROWN_SHARD_VALUE;
      }
    }
    for (const t of this.bank) {
      if (t.down || ball.mode !== 'free') continue;
      const cos = Math.cos(t.angle);
      const sin = Math.sin(t.angle);
      const dx = ball.x - t.x;
      const dy = ball.y - t.y;
      const lx = cos * dx + sin * dy;
      const ly = -sin * dx + cos * dy;
      const ox = t.w / 2 + ball.r - Math.abs(lx);
      const oy = t.h / 2 + ball.r - Math.abs(ly);
      if (ox <= 0 || oy <= 0) continue;

      // push out along the shallower local axis, then reflect in world space
      let nlx = 0;
      let nly = 0;
      if (ox < oy) nlx = Math.sign(lx) || 1;
      else nly = Math.sign(ly) || 1;
      const nx = cos * nlx - sin * nly;
      const ny = sin * nlx + cos * nly;
      const push = ox < oy ? ox : oy;
      ball.x += nx * push;
      ball.y += ny * push;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.55 * vn * nx;
        ball.vy -= 1.55 * vn * ny;
      }
      if (t.cooldown > 0) continue;
      t.cooldown = TARGET_COOLDOWN;
      t.down = true;
      t.flash = 1;
      const pts = game.scoring.add(DROP_VALUE, t.x, t.y - 30, 'DROP', game);
      game.stats.targets += 1;
      if (game.audio) game.audio.target();
      if (this.allDown) {
        this.bankFlash = 1;
        this.resetTimer = BANK_RESET_TIME;
        game.scoring.add(BANK_VALUE, 884, 444, 'BANK', game);
        game.modes.onBankComplete(game);
      }
      return pts;
    }
  }

  sense(ball, game) {
    if (ball.mode !== 'free') return;
    for (const r of this.rollovers) {
      if (Math.hypot(ball.x - r.x, ball.y - r.y) > ROLLOVER_RADIUS) continue;
      if (r.cooldown > 0 || r.lit) continue;
      r.cooldown = 0.45;
      r.lit = true;
      r.flash = 1;
      game.scoring.add(ROLLOVER_VALUE, r.x, r.y - 26, r.label, game);
      game.stats.rollovers += 1;
      if (game.audio) game.audio.rollover();
      if (this.allLit) {
        game.scoring.add(5000, 640, 178, 'LANES', game);
        game.modes.onLanesComplete(game);
      }
    }
  }

  resetRollovers() {
    this.rollovers.forEach((r) => { r.lit = false; r.cooldown = 0.3; });
  }

  drawBank(ctx) {
    const first = this.bank[0];
    const last = this.bank[this.bank.length - 1];
    ctx.save();
    ctx.strokeStyle = 'rgba(43, 127, 147, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(first.x - 18, first.y - 32);
    ctx.lineTo(last.x + 18, last.y - 32);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 11px "Arial Narrow", Arial, sans-serif';
    ctx.fillStyle = C.teal;
    ctx.textAlign = 'center';
    ctx.fillText('DROP BANK', (first.x + last.x) / 2, first.y - 44);
    ctx.fillStyle = C.dimLine;
    ctx.fillText(`${this.downCount}/5 DOWN`, (first.x + last.x) / 2, last.y + 44);
    ctx.restore();

    for (const t of this.bank) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.angle);
      if (t.down) {
        ctx.fillStyle = 'rgba(3, 14, 24, 0.9)';
        ctx.strokeStyle = 'rgba(26, 79, 99, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-t.w / 2, -t.h / 2, t.w, t.h, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(84, 247, 255, 0.24)';
        ctx.font = '700 17px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.letter, 0, 1);
      } else {
        const g = ctx.createLinearGradient(0, -t.h / 2, 0, t.h / 2);
        g.addColorStop(0, '#0e3b50');
        g.addColorStop(0.5, '#0a2738');
        g.addColorStop(1, '#061a29');
        ctx.fillStyle = g;
        ctx.shadowColor = t.flash > 0 ? C.pearl : 'rgba(84, 247, 255, 0.5)';
        ctx.shadowBlur = 8 + t.flash * 22;
        ctx.strokeStyle = t.flash > 0 ? C.pearl : 'rgba(84, 247, 255, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-t.w / 2, -t.h / 2, t.w, t.h, 5);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = t.flash > 0.4 ? C.ink : C.pearl;
        ctx.font = '800 17px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.letter, 0, 1);
      }
      ctx.restore();
    }
  }

  drawCrown(ctx, game) {
    const lit = game.modes.crownLit;
    const run = game.modes.crownRun;
    const count = this.crown.filter((c) => c.claimed).length;
    ctx.save();
    ctx.textAlign = 'center';

    // shallow etched pocket behind the bank, so the gems read as a destination
    const glow = ctx.createRadialGradient(640, 606, 20, 640, 606, 210);
    glow.addColorStop(0, lit ? 'rgba(255, 212, 121, 0.14)' : 'rgba(84, 247, 255, 0.06)');
    glow.addColorStop(1, 'rgba(255, 212, 121, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(430, 576, 420, 128);

    ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
    ctx.letterSpacing = '4px';
    ctx.fillStyle = lit ? C.gold : 'rgba(127, 233, 242, 0.38)';
    ctx.fillText(lit ? 'CROWN SHARD BANK' : 'CROWN BANK — LOCKED', 640, 562);
    ctx.letterSpacing = '0px';

    for (const c of this.crown) {
      const active = lit && !run && !c.claimed;
      ctx.save();
      ctx.translate(c.x, c.y + Math.sin(game.clock * 2.2 + c.index) * 1.5);

      // socket
      ctx.strokeStyle = lit ? 'rgba(255, 212, 121, 0.52)' : 'rgba(43, 127, 147, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, c.r + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (c.claimed) {
        const g = ctx.createRadialGradient(-4, -5, 1, 0, 0, c.r);
        g.addColorStop(0, '#fffbe8');
        g.addColorStop(0.42, C.gold);
        g.addColorStop(1, 'rgba(150, 96, 18, 0.9)');
        ctx.fillStyle = g;
        ctx.shadowColor = C.gold;
        ctx.shadowBlur = 18 + c.flash * 26;
      } else if (active) {
        const g = ctx.createLinearGradient(0, -c.r, 0, c.r);
        g.addColorStop(0, '#0d4654');
        g.addColorStop(0.55, '#06222f');
        g.addColorStop(1, '#031019');
        ctx.fillStyle = g;
        ctx.shadowColor = 'rgba(255, 212, 121, 0.6)';
        ctx.shadowBlur = 14;
      } else {
        const g = ctx.createLinearGradient(0, -c.r, 0, c.r);
        g.addColorStop(0, '#14495a');
        g.addColorStop(1, '#071f2d');
        ctx.fillStyle = g;
      }

      // faceted shard silhouette
      ctx.beginPath();
      ctx.moveTo(0, -c.r);
      ctx.lineTo(c.r * 0.82, -c.r * 0.42);
      ctx.lineTo(c.r * 0.55, c.r * 0.62);
      ctx.lineTo(0, c.r);
      ctx.lineTo(-c.r * 0.55, c.r * 0.62);
      ctx.lineTo(-c.r * 0.82, -c.r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c.claimed ? '#fff8dc' : active ? 'rgba(255, 243, 194, 0.8)' : 'rgba(84, 247, 255, 0.3)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // lit but unclaimed: a small gold core inside the open socket
      if (active) {
        ctx.fillStyle = `rgba(255, 212, 121, ${0.55 + Math.sin(game.clock * 4 + c.index) * 0.2})`;
        ctx.beginPath();
        ctx.moveTo(0, -c.r * 0.42);
        ctx.lineTo(c.r * 0.34, 0);
        ctx.lineTo(0, c.r * 0.42);
        ctx.lineTo(-c.r * 0.34, 0);
        ctx.closePath();
        ctx.fill();
      }

      // inner highlight facet
      ctx.strokeStyle = active || c.claimed ? 'rgba(255, 255, 255, 0.55)' : 'rgba(84, 247, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -c.r * 0.78);
      ctx.lineTo(0, c.r * 0.72);
      ctx.moveTo(-c.r * 0.6, -c.r * 0.3);
      ctx.lineTo(c.r * 0.6, -c.r * 0.3);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = c.claimed || active ? 'rgba(255, 236, 178, 0.86)' : 'rgba(127, 233, 242, 0.46)';
      ctx.font = '700 8px Arial, sans-serif';
      ctx.fillText('150K', c.x, c.y + c.r + 16);
    }

    // status sits above the bank, clear of the paddles and ball trails
    const status = run ? 'CROWN RUN LIVE' : lit ? `${count}/3 CLAIMED` : 'START BLOOM TO OPEN';
    ctx.fillStyle = run ? C.pearl : lit ? C.gold : 'rgba(127, 233, 242, 0.5)';
    ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(status, 640, 576);
    ctx.restore();
  }

  drawRollovers(ctx) {
    ctx.save();
    ctx.font = '700 10px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    for (const r of this.rollovers) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.strokeStyle = 'rgba(84, 247, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();
      if (r.lit) {
        const g = ctx.createRadialGradient(0, -2, 1, 0, 0, 17);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, C.mint);
        g.addColorStop(1, 'rgba(70, 243, 155, 0.18)');
        ctx.fillStyle = g;
        ctx.shadowColor = C.green;
        ctx.shadowBlur = 16 + r.flash * 16;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = 'rgba(6, 30, 44, 0.9)';
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(26, 79, 99, 0.9)';
        ctx.stroke();
      }
      // chevron arrow
      ctx.strokeStyle = r.lit ? C.ink : 'rgba(84, 247, 255, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.lineTo(0, -3);
      ctx.lineTo(5, 4);
      ctx.stroke();
      ctx.fillStyle = r.lit ? C.pearl : 'rgba(141, 255, 198, 0.65)';
      ctx.font = '700 10px Arial, sans-serif';
      ctx.fillText(r.label, 0, 34);
      ctx.restore();
    }
    ctx.restore();
  }
}
