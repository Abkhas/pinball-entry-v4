// TIDELIGHT — bonus.js: the end-of-ball bonus.  It is deliberately simple and
// auditable: jellies pay 200, whirlpool spins 250, drop targets 500; the sum is
// multiplied by the multiplier the ball ended on.  The proof panel repeats this
// arithmetic for the player.

import { C } from './table-geometry.js';
import { formatScore } from './scoring.js';

export const BONUS_JELLY = 200;
export const BONUS_SPIN = 250;
export const BONUS_TARGET = 500;
export const BONUS_TICKS = 14;
export const BONUS_DURATION = 3.6;

export function bonusBase(stats) {
  return stats.jellies * BONUS_JELLY + stats.spins * BONUS_SPIN + stats.targets * BONUS_TARGET;
}

export function bonusArithmetic(stats, mult) {
  const base = bonusBase(stats);
  return {
    base,
    mult,
    total: base * mult,
    formula: `(${stats.jellies}×${BONUS_JELLY} + ${stats.spins}×${BONUS_SPIN} + ${stats.targets}×${BONUS_TARGET}) = ${formatScore(base)} × ${mult} = ${formatScore(base * mult)}`,
  };
}

export class Bonus {
  constructor() {
    this.active = false;
    this.base = 0;
    this.mult = 1;
    this.total = 0;
    this.paid = 0;
    this.timer = 0;
    this.onDone = null;
    this.flash = 0;
  }

  start(game, onDone) {
    const calc = bonusArithmetic(game.stats, game.scoring.multiplier);
    if (this.active) {
      // Another ball drained during the tally: fold it into the running count.
      this.base += calc.base;
      this.total += calc.total;
      if (onDone) this.onDone = onDone;
      return;
    }
    this.active = true;
    this.base = calc.base;
    this.mult = calc.mult;
    this.total = calc.total;
    this.paid = 0;
    this.timer = 0;
    this.onDone = onDone;
    this.flash = 1;
    if (game.audio) game.audio.bonus();
  }

  update(dt, game) {
    if (!this.active) return;
    this.timer += dt;
    this.flash = Math.max(0, this.flash - dt * 2);
    const fraction = Math.min(1, this.timer / BONUS_DURATION);
    const target = Math.floor(this.total * fraction);
    if (target > this.paid) {
      game.scoring.score += target - this.paid;
      this.paid = target;
    }
    if (fraction >= 1) {
      if (this.paid < this.total) game.scoring.score += this.total - this.paid;
      this.paid = this.total;
      this.active = false;
      game.scoring.popup(`BONUS +${formatScore(this.total)}`, 640, 470, C.gold);
      const done = this.onDone;
      this.onDone = null;
      if (done) done();
    }
  }

  draw(ctx) {
    if (!this.active) return;
    const progress = Math.min(1, this.timer / BONUS_DURATION);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(1, 10, 20, 0.88)';
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(430, 432, 420, 92, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.gold;
    ctx.font = '900 24px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('BONUS', 640, 462);
    ctx.fillStyle = C.pearl;
    ctx.font = '800 20px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`BONUS ${formatScore(this.base)} × ${this.mult}`, 640, 488);
    ctx.fillStyle = C.ink;
    ctx.fillRect(468, 498, 344, 6);
    ctx.fillStyle = C.gold;
    ctx.fillRect(468, 498, 344 * progress, 6);
    ctx.fillStyle = C.mint;
    ctx.font = '700 13px Arial, sans-serif';
    ctx.fillText(`COUNTING ${formatScore(this.paid)} / ${formatScore(this.total)}`, 640, 518);
    ctx.restore();
  }
}
