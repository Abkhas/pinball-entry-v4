// TIDELIGHT — main.js: boot and the one loop.  Input talks straight to the game,
// the simulation advances in fixed 1/60 s steps whatever the display does, and
// every frame is painted from the live state.  ?shot=cover|aim|proof|bloom stages
// one saved frame for the dossier and sets window.__shotReady when it is painted.

import { STEP, MAX_FRAME, TITLE } from './config.js';
import { Renderer } from './render.js';
import { Game } from './game.js';
import { Audio } from './audio.js';
import { createInput } from './input.js';
import { stageShot, SHOT_NAMES } from './shots.js';

const VIEW_W = 1280;
const VIEW_H = 800;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const renderer = new Renderer(canvas);
const audio = new Audio();
const game = new Game(renderer, audio);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function announce(message) {
  if (status) status.textContent = message;
}

function paintShot(name) {
  if (!SHOT_NAMES.includes(name)) {
    announce(`${TITLE}. Unknown shot ${name}.`);
    game.state = 'attract';
    renderer.render(game);
    return;
  }
  stageShot(name, game);
  // Two paints so any web font metrics settle before the capture, then flag the
  // page as still.  Nothing updates the game after this point.
  let painted = 0;
  function paint() {
    renderer.render(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      announce(`${TITLE}. Shot ${name}.`);
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(game, canvas, audio);

  let accumulator = 0;
  let last = performance.now();
  let lastState = null;
  let lastBall = null;

  function announceChange() {
    if (game.state !== lastState) {
      lastState = game.state;
      lastBall = game.ballNumber;
      if (game.state === 'attract') {
        announce(`${TITLE}. Press Enter or click to dive.`);
      } else if (game.state === 'playing') {
        announce(`Ball ${game.ballNumber} of 3. Score ${game.scoring.score.toLocaleString('en-US')}.`);
      } else if (game.state === 'gameover') {
        announce(`Game over. Final score ${game.scoring.score.toLocaleString('en-US')}. Press Enter to dive again.`);
      }
      return;
    }
    if (game.state === 'playing' && game.ballNumber !== lastBall) {
      lastBall = game.ballNumber;
      announce(`Ball ${game.ballNumber} of 3. Score ${game.scoring.score.toLocaleString('en-US')}.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      game.update(STEP);
      accumulator -= STEP;
    }
    renderer.render(game);
    announceChange();
  }

  announce(`${TITLE}. Press Enter or click to dive.`);
  requestAnimationFrame(frame);
}

if (shot) paintShot(shot);
else runGame();
