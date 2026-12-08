// TIDELIGHT — physics.js: gravity, speed limits, rail collisions and the substep
// loop that every other surface plugs into. 240 Hz game ticks, four substeps, so
// the 21 px ball never tunnels through a 1 px rail or a drop target.

import { WALLS, SLINGS } from './table-geometry.js';
import { addTrailPoint } from './ball.js';

export const GRAVITY = 1680;
export const RESTITUTION = 0.54;
export const SLING_RESTITUTION = 1.04;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 240;
export const MAX_SPEED = 1750;
export const BALL_DRAG = 0.9992;
export const SURFACE_FRICTION = 0.985;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const dot = (ax, ay, bx, by) => ax * bx + ay * by;

export function collideSegment(ball, a, b, e = RESTITUTION, friction = SURFACE_FRICTION) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = clamp(((ball.x - a.x) * dx + (ball.y - a.y) * dy) / len2, 0, 1);
  const cx = a.x + dx * t;
  const cy = a.y + dy * t;
  let nx = ball.x - cx;
  let ny = ball.y - cy;
  let dist = Math.hypot(nx, ny);
  if (dist >= ball.r) return 0;
  if (dist < 0.0001) {
    nx = -dy;
    ny = dx;
    dist = Math.hypot(nx, ny) || 1;
  }
  nx /= dist;
  ny /= dist;
  ball.x = cx + nx * (ball.r + 0.2);
  ball.y = cy + ny * (ball.r + 0.2);
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + e) * vn * nx;
    ball.vy -= (1 + e) * vn * ny;
    const tx = -ny;
    const ty = nx;
    const vt = ball.vx * tx + ball.vy * ty;
    ball.vx -= (1 - friction) * vt * tx;
    ball.vy -= (1 - friction) * vt * ty;
    return 1;
  }
  return 0.5;
}

export function collideCircle(ball, cx, cy, radius, e = 0.92, kick = 0) {
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const dist = Math.hypot(dx, dy);
  const min = radius + ball.r;
  if (dist >= min) return 0;
  const nx = dist > 0.001 ? dx / dist : 0;
  const ny = dist > 0.001 ? dy / dist : -1;
  ball.x = cx + nx * (min + 0.2);
  ball.y = cy + ny * (min + 0.2);
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + e) * vn * nx;
    ball.vy -= (1 + e) * vn * ny;
  }
  if (kick > 0) {
    ball.vx += nx * kick;
    ball.vy += ny * kick;
  }
  return 1;
}

function hitSlings(game, ball) {
  for (let i = 0; i < SLINGS.length; i++) {
    const s = SLINGS[i];
    const hit = collideSegment(ball, s.a, s.b, SLING_RESTITUTION, 0.99);
    if (hit) {
      const nx = s.side === 'left' ? 1 : -1;
      ball.vx += nx * 250;
      ball.vy -= 120;
      game.onSlingHit(i, ball);
    }
  }
}

export function stepBall(game, ball, dt) {
  if (!ball || ball.mode !== 'free') return;
  const h = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    ball.vy += GRAVITY * h;
    ball.vx *= BALL_DRAG;
    ball.vy *= BALL_DRAG;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > MAX_SPEED) {
      ball.vx = (ball.vx / speed) * MAX_SPEED;
      ball.vy = (ball.vy / speed) * MAX_SPEED;
    }
    ball.x += ball.vx * h;
    ball.y += ball.vy * h;
    for (let w = 0; w < WALLS.length; w++) collideSegment(ball, WALLS[w].a, WALLS[w].b);
    hitSlings(game, ball);
    game.flippers.collide(ball, game);
    game.bumpers.collide(ball, game);
    game.targets.collide(ball, game);
    game.spinner.collide(ball, game);
    game.ramps.capture(ball, game);
    if (ball.mode !== 'free') break;
  }
  addTrailPoint(ball);
}
