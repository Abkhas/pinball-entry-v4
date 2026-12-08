// TIDELIGHT — input.js: every way a human can touch the table. Keyboard and
// mouse are both first-class: Z/X or ←/→ flip, Space charges and fires the
// plunger, N nudges, Enter dives, P opens the proof panel. Clicks on the lower
// playfield flip the nearer paddle and dragging the service lane plunger works
// exactly like holding Space. Nothing here knows about physics; it only calls
// the game's existing controls.

import { VIEW_W, VIEW_H, PF, BUTTONS } from './table-geometry.js';

const FLIP_LEFT = new Set(['z', 'Z', 'ArrowLeft']);
const FLIP_RIGHT = new Set(['x', 'X', 'ArrowRight']);
const FLIP_DOWN = 470;
const PLUNGER_HANDLE_Y = 480;

export function createInput(game, canvas, audio) {
  const held = new Set();
  const pointerSides = new Map();
  let plungerPointer = null;

  function unlock() {
    if (audio) audio.unlock();
  }

  function pointFrom(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
    };
  }

  function setFlip(side, down) {
    game.setFlipper(side, down);
  }

  function flipSideAt(point) {
    if (point.y < FLIP_DOWN || point.x < PF.left || point.x > PF.right) return null;
    return point.x < PF.cx ? 'left' : 'right';
  }

  function inside(rect, point) {
    return point.x >= rect.x && point.x <= rect.x + rect.w &&
      point.y >= rect.y && point.y <= rect.y + rect.h;
  }

  function onButton(point) {
    if (inside(BUTTONS.nudge, point)) {
      game.nudge();
      return true;
    }
    if (inside(BUTTONS.proof, point)) {
      game.proof.toggle(game);
      return true;
    }
    return false;
  }

  function onKeyDown(event) {
    const key = event.key;
    if (FLIP_LEFT.has(key) || FLIP_RIGHT.has(key) || key === ' ' || key === 'Enter' || key === 'n' || key === 'N' || key === 'p' || key === 'P' || key === 'Escape') {
      event.preventDefault();
    }
    if (event.repeat && key !== ' ' && key !== 'Enter') return;
    unlock();

    if (FLIP_LEFT.has(key)) {
      held.add('left');
      setFlip('left', true);
      return;
    }
    if (FLIP_RIGHT.has(key)) {
      held.add('right');
      setFlip('right', true);
      return;
    }
    if (key === ' ') {
      if (event.repeat) return;
      if (game.state === 'playing' && !game.proofVisible) game.plunger.beginCharge();
      return;
    }
    if (key === 'Enter') {
      if (event.repeat) return;
      game.start();
      return;
    }
    if (key === 'n' || key === 'N') {
      game.nudge();
      return;
    }
    if (key === 'p' || key === 'P') {
      game.proof.toggle(game);
      return;
    }
    if (key === 'Escape' && game.proofVisible) {
      game.proof.visible = false;
    }
  }

  function onKeyUp(event) {
    const key = event.key;
    if (FLIP_LEFT.has(key)) {
      held.delete('left');
      setFlip('left', false);
      return;
    }
    if (FLIP_RIGHT.has(key)) {
      held.delete('right');
      setFlip('right', false);
      return;
    }
    if (key === ' ') {
      if (game.state === 'playing') game.plunger.release(game);
    }
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button > 0) return;
    unlock();
    const point = pointFrom(event);
    game.pointer = point;
    event.preventDefault();

    if (onButton(point)) return;

    if (game.state !== 'playing') {
      game.start();
      return;
    }
    if (game.proofVisible) return;

    if (point.y >= PLUNGER_HANDLE_Y && game.plunger.pressAt(point.x, point.y)) {
      plungerPointer = event.pointerId;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is a convenience; the window listeners still see the release.
      }
      return;
    }

    const side = flipSideAt(point);
    if (side) {
      pointerSides.set(event.pointerId, side);
      setFlip(side, true);
    }
  }

  function onPointerMove(event) {
    const point = pointFrom(event);
    game.pointer = point;
    if (event.pointerId === plungerPointer) game.plunger.dragTo(point.y);
  }

  function onPointerUp(event) {
    const point = pointFrom(event);
    game.pointer = point;
    if (event.pointerId === plungerPointer) {
      plungerPointer = null;
      if (game.state === 'playing') game.plunger.release(game);
    }
    const side = pointerSides.get(event.pointerId);
    if (side) {
      pointerSides.delete(event.pointerId);
      setFlip(side, false);
    }
  }

  function releaseAll() {
    for (const side of held) setFlip(side, false);
    held.clear();
    for (const side of pointerSides.values()) setFlip(side, false);
    pointerSides.clear();
    if (plungerPointer !== null) {
      plungerPointer = null;
      if (game.plunger.charging) {
        game.plunger.charging = false;
        game.plunger.charge = 0;
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointerDown, { passive: false });
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('blur', releaseAll);

  return {
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', releaseAll);
      releaseAll();
    },
  };
}
