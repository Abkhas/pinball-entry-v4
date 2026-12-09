// TIDELIGHT — modes.js: the five-depth ladder, the PEARL lock ladder, BLOOM
// multiball, the PEARL JACKPOT and the CROWN shard bank.  Every zone has one
// clear quest and one clear reward, and the HUD always names the next thing to
// shoot.

import {
  C, ZONE_BANDS, ZONE_VALUE, JACKPOT_BASE,
  CROWN_SHARD_VALUE, CROWN_JACKPOT, CROWN_TIME, CROWN_MAX_MULT,
} from './table-geometry.js';

export const ZONES = ZONE_BANDS.map((z, i) => ({
  ...z,
  index: i,
  quest: [
    'LIGHT ALL THREE TOP LANES',
    'DROP THE A-B-Y-S-S BANK',
    'RIDE THE SPIRAL TWICE',
    'LOCK 3 PEARLS — START BLOOM',
    'CLAIM ALL THREE CROWN SHARDS',
  ][i],
  reward: [
    'DEPTH BONUS +20,000 · PEARL LOCK LIT',
    'DEPTH BONUS +35,000 · MULTIPLIER ×3',
    'DEPTH BONUS +60,000 · JACKPOT ARMED',
    'BLOOM MULTIBALL OPENS THE CROWN',
    '3 × 150,000 + 750,000 · ×5 CROWN RUN',
  ][i],
}));

export const BLOOM_TIME = 30;
export const LOCK_RELIGHT_TIME = 2.2;
export const BLOOM_METER_MAX = 100;

export class Modes {
  constructor() {
    this.zoneIndex = 0;
    this.deptFlash = 0;
    this.zoneBanner = '';
    this.questSpiral = 0;
    this.locks = 0;
    this.pearlLit = true;
    this.relightTimer = 0;
    this.bloomMeter = 0;
    this.bloom = false;
    this.bloomTimer = 0;
    this.bloomFlash = 0;
    this.jackpotLit = false;
    this.jackpotFlash = 0;
    this.laneResetTimer = 0;
    this.totalLocks = 0;
    this.crownLit = false;
    this.crownShards = 0;
    this.crownRun = false;
    this.crownTimer = 0;
    this.crownComplete = false;
    this.crownFlash = 0;
  }

  get zone() {
    return ZONES[this.zoneIndex];
  }

  get depthLabel() {
    return `DEPTH ${this.zoneIndex + 1}/5 — ${this.zone.name}`;
  }

  get questProgress() {
    if (this.zoneIndex === 0) return `${this.game ? this.game.targets.litCount : 0}/3`;
    if (this.zoneIndex === 1) return `${this.game ? this.game.targets.downCount : 0}/5`;
    if (this.zoneIndex === 2) return `${this.questSpiral}/2`;
    if (this.zoneIndex === 3) return `${this.locks}/3`;
    return this.crownComplete ? '3/3' : `${this.crownShards}/3`;
  }

  get questText() {
    if (this.zoneIndex === 0) return 'LIGHT TIDE · REEF · SUN';
    if (this.zoneIndex === 1) return 'DROP THE A-B-Y-S-S BANK';
    if (this.zoneIndex === 2) return 'RIDE THE SPIRAL TWICE';
    if (this.zoneIndex === 3) return 'LOCK 3 PEARLS — BLOOM';
    return this.crownComplete ? 'CROWN CLAIMED — RUN THE TABLE' : 'SHOOT ALL THREE CROWN SHARDS';
  }

  get hudReward() {
    return this.zoneIndex === 4 ? '3×150K + 750K · ×5 RUN' : this.zone.reward;
  }

  update(dt, game) {
    this.game = game;
    this.deptFlash = Math.max(0, this.deptFlash - dt);
    this.bloomFlash = Math.max(0, this.bloomFlash - dt * 1.8);
    this.jackpotFlash = Math.max(0, this.jackpotFlash - dt * 1.2);
    this.crownFlash = Math.max(0, this.crownFlash - dt * 1.6);
    this.laneResetTimer = Math.max(0, this.laneResetTimer - dt);
    if (this.crownRun) {
      this.crownTimer -= dt;
      if (this.crownTimer <= 0) {
        this.crownRun = false;
        this.crownTimer = 0;
        game.scoring.setMultiplier(Math.min(game.scoring.multiplier, 3), game, false);
        game.scoring.popup('CROWN RUN OVER', 640, 592, C.coral);
      }
    }
    if (this.laneResetTimer === 0 && game.targets.allLit && this.zoneIndex !== 0) {
      game.targets.resetRollovers();
    }

    if (this.relightTimer > 0) {
      this.relightTimer -= dt;
      if (this.relightTimer <= 0) this.pearlLit = true;
    }

    if (this.bloom) {
      this.bloomTimer += dt;
      if (this.bloomTimer >= BLOOM_TIME || (game.balls.length < 2 && this.bloomTimer > 1.2)) this.endBloom(game);
    }
  }

  addBloom(amount, game) {
    if (this.bloom) return;
    this.bloomMeter = Math.min(BLOOM_METER_MAX, this.bloomMeter + amount);
    if (this.bloomMeter >= BLOOM_METER_MAX) {
      this.bloomMeter = 0;
      if (!this.pearlLit) {
        this.pearlLit = true;
        game.scoring.popup('PEARL LOCK LIT', 640, 420, C.gold);
      }
    }
  }

  onLanesComplete(game) {
    game.scoring.add(5000, 640, 176, 'LANES', game);
    if (this.zoneIndex === 0) {
      this.advance(game);
      this.laneResetTimer = 1.4;
    }
  }

  onBankComplete(game) {
    if (this.zoneIndex === 1) this.advance(game);
  }

  onSpiralComplete(game) {
    if (this.zoneIndex === 2) {
      this.questSpiral += 1;
      if (this.questSpiral >= 2) this.advance(game);
    }
    if (this.bloom && this.jackpotLit) this.collectJackpot(game);
  }

  onCurrentComplete(game) {
    // The orbit is the multiplier engine: every second CURRENT raises the gear.
    this.orbitChain = (this.orbitChain || 0) + 1;
    if (this.orbitChain % 2 === 0) game.scoring.bumpMultiplier(game);
  }

  lockPearl(game) {
    if (this.locks >= 3 || this.bloom) return;
    this.locks += 1;
    this.totalLocks += 1;
    this.pearlLit = false;
    this.relightTimer = LOCK_RELIGHT_TIME;
    this.jackpotFlash = 1;
    if (game.audio) game.audio.lock();
    game.scoring.popup(`LOCK ${this.locks}/3`, 640, 214, C.gold);
    if (this.locks >= 3) this.startBloom(game);
  }

  startBloom(game) {
    if (this.bloom) return;
    this.bloom = true;
    this.bloomTimer = 0;
    this.bloomFlash = 1;
    this.locks = 3;
    this.jackpotLit = true;
    this.pearlLit = false;
    game.scoring.popup('BLOOM MULTIBALL', 640, 390, C.green);
    game.spawnBloomBalls();
    if (game.audio) game.audio.bloom();
    // The bloom is the gate to the fifth rung: finishing the lock quest at the
    // same moment opens the CROWN bank below the paddles.
    if (this.zoneIndex === 3) this.advance(game);
  }

  collectCrownShard(game, index) {
    if (!this.crownLit || this.crownRun || this.crownShards >= 3) return;
    this.crownShards += 1;
    this.crownFlash = 1;
    game.stats.crown = this.crownShards;
    game.scoring.addRaw(CROWN_SHARD_VALUE, 640, 574, `CROWN SHARD ${this.crownShards}/3 +150,000`, C.gold);
    if (game.audio) game.audio.target();
    if (this.crownShards >= 3) this.startCrown(game);
  }

  startCrown(game) {
    this.crownComplete = true;
    this.crownRun = true;
    this.crownTimer = CROWN_TIME;
    this.crownFlash = 1;
    game.scoring.addRaw(CROWN_JACKPOT, 640, 604, 'CROWN JACKPOT +750,000', C.gold);
    game.scoring.setMultiplier(CROWN_MAX_MULT, game, true);
    game.scoring.popup('CROWN RUN ×5 — 18s', 640, 632, C.pearl);
    game.flash = 1;
    game.shake = 0.9;
    if (game.audio) game.audio.jackpot();
  }

  collectJackpot(game) {
    if (!this.jackpotLit) return;
    this.jackpotLit = false;
    this.jackpotFlash = 1;
    const pts = JACKPOT_BASE * 5;
    game.scoring.addRaw(pts, 640, 356, `PEARL JACKPOT +${pts.toLocaleString('en-US')}`, C.gold);
    if (game.audio) game.audio.jackpot();
  }

  endBloom(game) {
    this.bloom = false;
    this.jackpotLit = false;
    this.locks = 0;
    this.pearlLit = false;
    this.bloomTimer = 0;
    game.scoring.popup('BLOOM OVER', 640, 390, C.coral);
    if (game.audio) game.audio.bloomEnd();
  }

  advance(game) {
    const finished = this.zoneIndex;
    if (finished === 0) {
      game.scoring.addRaw(ZONE_VALUE, 640, 330, 'DEPTH BONUS +20,000', C.mint);
      this.pearlLit = true;
      game.scoring.setMultiplier(2, game, true);
    } else if (finished === 1) {
      game.scoring.addRaw(35000, 640, 330, 'DEPTH BONUS +35,000', C.mint);
      game.scoring.setMultiplier(3, game, true);
    } else if (finished === 2) {
      game.scoring.addRaw(60000, 640, 330, 'DEPTH BONUS +60,000', C.mint);
      this.jackpotLit = true;
      this.jackpotFlash = 1;
      game.scoring.setMultiplier(4, game, true);
    }
    this.zoneIndex = Math.min(4, this.zoneIndex + 1);
    this.questSpiral = 0;
    this.deptFlash = 2.6;
    this.zoneBanner = this.depthLabel;
    game.scoring.popup(this.depthLabel, 640, 300, C.cyan);
    if (finished === 3) {
      // The last depth pays no cash: it opens the three-shard title shot.
      this.crownLit = true;
      this.crownFlash = 1;
      game.scoring.popup('CROWN SHARD BANK LIT', 640, 330, C.gold);
    }
    if (game.audio) game.audio.depth();
    game.addZoneShake();
  }

  drawDepthBanner(ctx) {
    if (this.deptFlash <= 0) return;
    const alpha = Math.min(1, this.deptFlash / 0.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(2, 12, 22, 0.78)';
    ctx.fillRect(340, 316, 600, 92);
    ctx.strokeStyle = C.cyan;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(340, 316, 600, 92);
    ctx.fillStyle = C.cyan;
    ctx.font = '800 32px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(this.zoneBanner, 640, 356);
    ctx.fillStyle = C.pearl;
    ctx.font = '600 14px Arial, sans-serif';
    ctx.fillText(this.zone.reward, 640, 384);
    ctx.restore();
  }

  drawCrownBanner(ctx) {
    if (!this.crownRun) return;
    const y = this.bloom ? 112 : 58;
    const pulse = 0.7 + Math.sin(this.crownTimer * 5) * 0.3;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.85 + pulse * 0.15;
    ctx.fillStyle = 'rgba(28, 22, 6, 0.88)';
    ctx.fillRect(444, y, 392, 40);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(444, y, 392, 40);
    ctx.fillStyle = C.gold;
    ctx.shadowColor = C.gold;
    ctx.shadowBlur = 22;
    ctx.font = '900 22px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('CROWN RUN ×5', 640, y + 27);
    ctx.shadowBlur = 0;
    ctx.fillStyle = C.pearl;
    ctx.font = '700 9px Arial, sans-serif';
    ctx.fillText(`18s TITLE RUN · ${Math.max(0, this.crownTimer).toFixed(1)}s LEFT`, 640, y + 37);
    ctx.restore();
  }

  drawBloomBanner(ctx) {
    if (!this.bloom) return;
    const pulse = 0.7 + Math.sin(this.bloomTimer * 4) * 0.3;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.85 + pulse * 0.15;
    ctx.fillStyle = 'rgba(2, 12, 22, 0.86)';
    ctx.fillRect(444, 58, 392, 50);
    ctx.strokeStyle = C.green;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(444, 58, 392, 50);
    ctx.fillStyle = C.green;
    ctx.shadowColor = C.green;
    ctx.shadowBlur = 24;
    ctx.font = '900 26px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('BLOOM MULTIBALL', 640, 84);
    ctx.shadowBlur = 0;
    ctx.fillStyle = C.pearl;
    ctx.font = '700 9px Arial, sans-serif';
    ctx.fillText(`TWO BALLS LIVE · JACKPOT ×5 ON THE SPIRAL · ${Math.max(0, BLOOM_TIME - this.bloomTimer).toFixed(1)}s`, 640, 99);
    ctx.restore();
  }
}
