// TIDELIGHT — shots.js: the four staged frames the dossier ships.  Each one is
// built from the live game objects — the same scoring, mode, target and ball
// state the player sees — so a screenshot is a real render of a real board, not
// a painted mock-up.  Numbers follow one saved game: 96,300 BALL 1 → 271,000
// BALL 2 → 468,000 BALL 2 → 769,500 BALL 3, multiplier ×2 then ×3.  The first
// bloom opens the CROWN bank before the aim frame; one shard is banked by the
// proof frame and two by the second bloom.

import { C, SPIRAL_MOUTH } from './table-geometry.js';
import { createBall } from './ball.js';
import { bonusBase } from './bonus.js';

const STILL_CLOCK = 12.4;

export const SHOT_NAMES = ['cover', 'aim', 'proof', 'bloom'];

function prepare(game, { score, ballNumber, multiplier, zone, locks = 0 }) {
  game.reset();
  game.state = 'playing';
  game.clock = STILL_CLOCK;
  game.proof.visible = false;
  game.balls.length = 0;
  game.ballNumber = ballNumber;
  game.ballsLeft = 4 - ballNumber;
  game.scoring.score = score;
  game.scoring.multiplier = multiplier;
  game.modes.game = game;
  game.modes.zoneIndex = zone;
  game.modes.locks = locks;
  game.scoring.popups.length = 0;
  game.scoring.flash = 0;
  game.shake = 0;
  game.flash = 0;
  game.plunger.loaded = false;
  game.plunger.skillLit = false;
  game.plunger.charge = 0;
  game.ballSave.active = false;
  game.ballSave.timer = 0;
}

function stats(game, values) {
  Object.assign(game.stats, values);
}

function crownBank(game, claimed, lit = true) {
  game.modes.crownLit = lit;
  game.modes.crownShards = claimed;
  game.modes.crownComplete = claimed >= 3;
  game.modes.crownRun = false;
  game.modes.crownFlash = claimed > 0 ? 0.7 : 0;
  game.targets.crown.forEach((c, i) => {
    c.claimed = i < claimed;
    c.flash = i === claimed - 1 ? 0.8 : 0;
    c.cooldown = 0;
  });
  game.stats.crown = claimed;
}

function addBall(game, { x, y, vx = 0, vy = 0, trail = [] }) {
  const ball = createBall(x, y, vx, vy);
  ball.trail = trail.map(([tx, ty]) => ({ x: tx, y: ty }));
  game.balls.push(ball);
  return ball;
}

function flipper(game, side, angle, { pressed = false, arc = 0, flash = 0, omega = 0 } = {}) {
  const f = game.flippers[side];
  f.angle = angle;
  f.pressed = pressed;
  f.motionArc = arc;
  f.flash = flash;
  f.omega = omega;
}

function popup(game, text, x, y, color, age = 0.3) {
  game.scoring.popup(text, x, y, color);
  const p = game.scoring.popups[game.scoring.popups.length - 1];
  if (p) p.age = age;
}

function cover(game) {
  prepare(game, { score: 96300, ballNumber: 1, multiplier: 2, zone: 1, locks: 1 });

  // The shot: the left paddle has just snapped the ball straight up the table
  // toward the lit SPIRAL mouth, with the right paddle resting low.
  const mouth = SPIRAL_MOUTH;
  addBall(game, {
    x: mouth.x - 2,
    y: mouth.y + 358,
    vx: 6,
    vy: -520,
    trail: [[612, 601], [611, 607], [610, 613], [608, 619], [606, 625]],
  });
  flipper(game, 'left', -0.38, { pressed: true, arc: 1, flash: 0.8, omega: 21 });
  flipper(game, 'right', 0.52);

  stats(game, { jellies: 4, spiral: 1, current: 3, targets: 3, spins: 8, rollovers: 1, snaps: 2, maxCombo: 5, longestBall: 41.6 });
  game.targets.bank.forEach((t, i) => { t.down = i < 3; });
  game.targets.bank[0].flash = 0.7;
  game.targets.rollovers[0].lit = true;
  game.targets.rollovers[1].lit = true;
  game.bumpers.items[0].flash = 0.9;
  game.ramps.spiral.flash = 0.9;
  game.ramps.current.flash = 0.45;

  popup(game, '+200', 438, 274, C.mint, 0.42);
  return game;
}

function aim(game) {
  prepare(game, { score: 271000, ballNumber: 2, multiplier: 3, zone: 4 });
  crownBank(game, 0);

  // The first bloom has already run: depth 5 is open and all three CROWN shards
  // are live.  The ball is just off the left paddle, climbing toward the lit
  // CURRENT mouth; the paddle is caught mid-snap so the arc and trail agree.
  addBall(game, {
    x: 560,
    y: 608,
    vx: -300,
    vy: -250,
    trail: [[576, 620], [590, 630], [603, 639], [612, 646]],
  });
  flipper(game, 'left', -0.15, { pressed: true, arc: 1, flash: 1, omega: 21 });
  flipper(game, 'right', 0.52);

  stats(game, { jellies: 9, spiral: 2, current: 7, targets: 6, spins: 15, rollovers: 2, snaps: 4, maxCombo: 8, longestBall: 68.3, saves: 1 });
  game.targets.bank.forEach((t, i) => { t.down = i < 2; });
  game.targets.bank[2].flash = 0.8;
  game.targets.rollovers[2].lit = true;
  game.ramps.current.flash = 0.9;
  game.ramps.spiral.flash = 0.35;
  game.ballSave.active = true;
  game.ballSave.timer = 6.4;
  game.plunger.skillLit = true;

  return game;
}

function proof(game) {
  prepare(game, { score: 468000, ballNumber: 2, multiplier: 3, zone: 4 });
  crownBank(game, 1);

  stats(game, {
    jellies: 24,
    spiral: 4,
    current: 9,
    targets: 18,
    spins: 26,
    rollovers: 7,
    snaps: 6,
    saves: 2,
    skill: 1,
    maxCombo: 11,
    longestBall: 84.2,
    ballTime: 84.2,
    crown: 1,
  });
  game.targets.bank.forEach((t, i) => { t.down = i < 3; });
  game.targets.rollovers[0].lit = true;
  game.targets.rollovers[2].lit = true;
  game.ballSave.active = true;
  game.ballSave.timer = 5.1;
  game.ballSave.saves = 2;
  game.proof.visible = true;
  return game;
}

function bloom(game) {
  prepare(game, { score: 769500, ballNumber: 3, multiplier: 3, zone: 4 });
  crownBank(game, 2);

  stats(game, {
    jellies: 10,
    spiral: 5,
    current: 12,
    targets: 15,
    spins: 12,
    rollovers: 3,
    snaps: 9,
    saves: 2,
    skill: 1,
    maxCombo: 13,
    longestBall: 112.6,
    ballTime: 63.4,
    crown: 2,
  });
  game.targets.bank.forEach((t) => { t.down = true; });

  // Second bloom on the same saved game: two CROWN shards are already banked.
  // Start the real multiball, then place its two balls where the frame needs
  // them: one dropping into the drain, one crossing the upper table.
  game.modes.startBloom(game);
  crownBank(game, 2);
  game.scoring.popups.length = 0;
  game.modes.bloomTimer = 8.4;
  game.modes.locks = 3;
  game.modes.jackpotLit = true;
  game.ramps.spiral.flash = 1;
  game.ramps.current.flash = 0.7;

  game.balls.length = 0;
  addBall(game, {
    x: 596, y: 678, vx: 8, vy: 260,
    trail: [[597, 660], [598, 644], [600, 628], [602, 612], [604, 596]],
  });
  addBall(game, {
    x: 460, y: 212, vx: 290, vy: -40,
    trail: [[454, 213], [447, 215], [439, 218], [430, 222]],
  });
  flipper(game, 'left', 0.52, { flash: 0.6 });
  flipper(game, 'right', 0.52, { flash: 0.25 });

  game.ballSave.active = true;
  game.ballSave.timer = 3.4;
  game.ballSave.saves = 2;

  game.bonus.start(game);
  game.scoring.popups.length = 0;
  game.bonus.timer = 2.7;
  game.bonus.paid = Math.round(bonusBase(game.stats) * game.scoring.multiplier * 0.75);
  game.scoring.score = 769500;
  return game;
}

const BUILDERS = { cover, aim, proof, bloom };

export function stageShot(name, game) {
  const build = BUILDERS[name];
  if (!build) throw new Error(`Unknown shot "${name}" (expected ${SHOT_NAMES.join(', ')})`);
  return build(game);
}
