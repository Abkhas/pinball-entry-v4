// TIDELIGHT — config.js: the handful of numbers the page, the loop and the
// staged screenshots all agree on.

/** Simulation step. Physics is tuned for 1/60 s; the display frame can be anything. */
export const STEP = 1 / 60;

/** Longest frame the loop will catch up on; a hidden tab resumes rather than replaying. */
export const MAX_FRAME = 0.25;

export const TITLE = 'TIDELIGHT — The Abyss Table';

/** Balls per game, as printed on the left deck. */
export const BALLS_PER_GAME = 3;

/** High-score storage key (game over screen and proof roster). */
export const HIGH_SCORE_KEY = 'tidelight.scores.v1';
