// TIDELIGHT — ball.js: the steel pearl, what state it carries and nothing else.
// A ball is plain data so the physics, ramps and staged screenshots can move it
// without owning it. Trails are recent positions, newest first.

import { BALL_RADIUS } from './table-geometry.js';

export const TRAIL_POINTS = 9;
export const TRAIL_SPACING = 7;

export function createBall(x, y, vx = 0, vy = 0, id = 0) {
  return {
    id,
    x, y, vx, vy,
    r: BALL_RADIUS,
    mode: 'free',          // free | spiral | current | held
    rampT: 0,
    trail: [],
    trailClock: 0,
    lastHit: 0,
    save: false,
  };
}

export function resetBall(ball, x, y, vx = 0, vy = 0) {
  ball.x = x;
  ball.y = y;
  ball.vx = vx;
  ball.vy = vy;
  ball.mode = 'free';
  ball.rampT = 0;
  ball.trail.length = 0;
  ball.trailClock = 0;
}

export function pushTrail(ball, x, y) {
  ball.trail.unshift({ x, y });
  if (ball.trail.length > TRAIL_POINTS) ball.trail.length = TRAIL_POINTS;
}

export function addTrailPoint(ball) {
  const last = ball.trail[0];
  if (!last || Math.hypot(last.x - ball.x, last.y - ball.y) >= TRAIL_SPACING) {
    pushTrail(ball, ball.x, ball.y);
  }
}

export function clearTrail(ball) {
  ball.trail.length = 0;
}
