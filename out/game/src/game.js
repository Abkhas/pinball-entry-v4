// TIDELIGHT — game.js: the conductor.  It owns the subsystem instances, the
// ball flow (ball save → bonus tally → next ball → game over), the tilt, and the
// one update order every device relies on.  No drawing lives here beyond the
// table-space overlay pass.

import { C, PLUNGER, SPIRAL_EXIT, CURRENT_EXIT } from './table-geometry.js';
import { createBall } from './ball.js';
import { stepBall } from './physics.js';
import { Scoring } from './scoring.js';
import { Bumpers } from './bumpers.js';
import { Targets } from './targets.js';
import { Spinner } from './spinner.js';
import { Ramps } from './ramps.js';
import { Flippers } from './flippers.js';
import { Plunger } from './plunger.js';
import { Drain } from './drain.js';
import { BallSave } from './ball-save.js';
import { Bonus } from './bonus.js';
import { Modes } from './modes.js';
import { Hud } from './hud.js';
import { Proof } from './proof.js';
import { States } from './states.js';

export const TILT_LIMIT = 3;
export const TILT_WINDOW = 3.4;
export const RESCUE_DELAY = 0.85;

export class Game {
  constructor(renderer, audio = null) {
    this.renderer = renderer;
    this.audio = audio;
    this.hud = new Hud();
    this.proof = new Proof();
    this.states = new States();
    this.clock = 12.4;
    this.shake = 0;
    this.flash = 0;
    this.pointer = { x: -200, y: -200 };
    this.state = 'attract';
    this.tiltWarnings = 0;
    this.tiltTimer = 0;
    this.tilted = false;
    this.muted = false;
    this.reset();
    this.spawnHeldBall();
  }

  get proofVisible() {
    return this.proof.visible;
  }

  set proofVisible(v) {
    this.proof.visible = v;
  }

  reset() {
    this.scoring = new Scoring();
    this.stats = this.scoring.stats;
    this.ramps = new Ramps();
    this.bumpers = new Bumpers();
    this.targets = new Targets();
    this.spinner = new Spinner();
    this.flippers = new Flippers();
    this.plunger = new Plunger();
    this.drain = new Drain();
    this.modes = new Modes();
    this.ballSave = new BallSave();
    this.bonus = new Bonus();
    this.balls = [];
    this.ballNumber = 1;
    this.ballsLeft = 3;
    this.ballTime = 0;
    this.autoLaunch = 0;
    this.tilted = false;
    this.tiltWarnings = 0;
    this.tiltTimer = 0;
    this.shake = 0;
    this.flash = 0;
    this.proof.visible = false;
  }

  spawnHeldBall() {
    const ball = createBall(PLUNGER.x, PLUNGER.floor - 54);
    ball.mode = 'held';
    this.balls.push(ball);
    this.plunger.load(this);
    return ball;
  }

  start() {
    this.reset();
    this.state = 'playing';
    this.spawnHeldBall();
    this.ballSave.start();
    if (this.audio) this.audio.start();
  }

  update(dt) {
    this.clock += dt;
    this.hud.update(dt);
    this.scoring.update(dt);
    this.flash = Math.max(0, this.flash - dt * 2.4);
    this.shake = Math.max(0, this.shake - dt * 2.8);
    this.modes.update(dt, this);
    this.targets.update(dt);
    this.bumpers.update(dt);
    this.spinner.update(dt);
    this.flippers.update(dt);
    this.plunger.update(dt, this);
    this.ramps.update(dt, this);
    this.ballSave.update(dt);
    this.drain.update(dt);
    this.bonus.update(dt, this);

    if (this.tiltTimer > 0) {
      this.tiltTimer -= dt;
      if (this.tiltTimer <= 0 && !this.tilted) this.tiltWarnings = 0;
    }

    if (this.autoLaunch > 0) {
      this.autoLaunch -= dt;
      if (this.autoLaunch <= 0 && this.plunger.loaded) {
        this.plunger.charge = 0.55;
        this.plunger.launch(this);
      }
    }

    if (this.state !== 'playing') return;
    if (!this.bonus.active) this.ballTime += dt;

    for (const ball of this.balls.slice()) {
      if (ball.mode !== 'free') continue;
      stepBall(this, ball, dt);
      this.targets.sense(ball, this);
      this.drain.check(ball, this);
    }
  }

  setFlipper(side, down) {
    this.flippers.setPressed(side, down, this);
  }

  // ---- ball flow ---------------------------------------------------------

  drainBall(ball) {
    const i = this.balls.indexOf(ball);
    if (i === -1) return;
    this.balls.splice(i, 1);

    if (this.tilted) {
      if (!this.balls.some((b) => b.mode === 'free' || b.mode === 'spiral' || b.mode === 'current')) {
        this.finishBall();
      }
      return;
    }

    const othersLive = this.balls.some((b) => b.mode === 'free' || b.mode === 'spiral' || b.mode === 'current');
    if (othersLive) {
      // BLOOM multiball: the ball is gone but the ball is not over.
      this.ballSave.active = false;
      return;
    }

    if (this.ballSave.rescue(this)) {
      this.spawnHeldBall();
      this.autoLaunch = RESCUE_DELAY;
      return;
    }

    this.finishBall();
  }

  finishBall() {
    this.stats.longestBall = Math.max(this.stats.longestBall, this.ballTime);
    this.ballTime = 0;
    this.ballSave.active = false;
    this.plunger.loaded = false;
    const last = this.ballNumber >= 3;
    this.bonus.start(this, () => {
      if (last) this.endGame();
      else this.nextBall();
    });
  }

  nextBall() {
    this.ballNumber = Math.min(3, this.ballNumber + 1);
    this.ballsLeft = Math.max(0, 4 - this.ballNumber);
    this.balls = [];
    this.tilted = false;
    this.tiltWarnings = 0;
    this.tiltTimer = 0;
    this.ballTime = 0;
    this.autoLaunch = 0;
    this.targets.bank.forEach((t) => { t.down = false; t.flash = 0; });
    this.targets.rollovers.forEach((r) => { r.lit = false; r.flash = 0; });
    this.modes.pearlLit = true;
    this.modes.relightTimer = 0;
    this.plunger.skillLit = true;
    this.spawnHeldBall();
    this.ballSave.start();
  }

  endGame() {
    this.state = 'gameover';
    this.balls = [];
    this.ballSave.active = false;
    this.plunger.loaded = false;
    this.flash = 1;
    this.shake = 0.6;
    if (this.audio) this.audio.gameOver();
  }

  spawnBloomBalls() {
    const launches = [
      { x: SPIRAL_EXIT.x, y: SPIRAL_EXIT.y, vx: -60, vy: -430 },
      { x: CURRENT_EXIT.x, y: CURRENT_EXIT.y, vx: -260, vy: -180 },
    ];
    for (const l of launches) {
      const ball = createBall(l.x, l.y, l.vx, l.vy);
      ball.mode = 'free';
      this.balls.push(ball);
    }
    this.flash = 1;
    this.shake = 0.8;
  }

  // ---- tilt --------------------------------------------------------------

  nudge() {
    if (this.state !== 'playing' || this.tilted) return;
    this.shake = Math.min(1, this.shake + 0.5);
    for (const b of this.balls) {
      if (b.mode !== 'free') continue;
      b.vx += (Math.random() - 0.5) * 90;
      b.vy -= 55;
    }
    if (this.audio) this.audio.nudge();
    this.tiltWarnings += 1;
    this.tiltTimer = TILT_WINDOW;
    if (this.tiltWarnings >= TILT_LIMIT) this.tiltNow();
  }

  tiltNow() {
    if (this.tilted) return;
    this.tilted = true;
    this.ballSave.active = false;
    this.scoring.popup('TILT — BALL LOST', 640, 660, C.coral);
    this.flash = 1;
    this.shake = 1;
    if (this.audio) this.audio.tilt();
    const free = this.balls.filter((b) => b.mode === 'free' || b.mode === 'spiral' || b.mode === 'current');
    for (const b of free) {
      const i = this.balls.indexOf(b);
      if (i !== -1) this.balls.splice(i, 1);
    }
    this.finishBall();
  }

  addZoneShake() {
    this.shake = Math.min(1, this.shake + 0.75);
    this.flash = Math.max(this.flash, 0.6);
  }

  onSlingHit(index, ball) {
    this.flash = Math.max(this.flash, 0.3);
    this.shake = Math.min(1, this.shake + 0.12);
    if (this.audio) this.audio.snap();
  }

  // ---- table-space overlay pass -----------------------------------------

  scoreboardDraw(ctx) {
    this.scoring.drawPopups(ctx);
    this.modes.drawBloomBanner(ctx);
    this.modes.drawCrownBanner(ctx);
    this.modes.drawDepthBanner(ctx);
    this.bonus.draw(ctx);
    this.states.drawOverlay(ctx, this);
  }
}
