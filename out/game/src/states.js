// TIDELIGHT — states.js: the two full-table overlays, attract and game over.
// They dim the playfield and speak in the table's own voice; nothing here
// touches a device or a ball.

import { C, TABLE, HIGH_SCORE, HIGH_TARGET } from './table-geometry.js';
import { formatScore } from './scoring.js';

const PANEL = { x: 384, y: 262, w: 512, h: 280 };

function cutRect(ctx, x, y, w, h, cut) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function centre(ctx, text, x, y) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export class States {
  panel(ctx, accent) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 8, 18, 0.68)';
    ctx.fillRect(TABLE.x, TABLE.y, TABLE.w, TABLE.h);
    cutRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16);
    ctx.fillStyle = 'rgba(4, 21, 39, 0.96)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent;
    ctx.stroke();
    cutRect(ctx, PANEL.x + 8, PANEL.y + 8, PANEL.w - 16, PANEL.h - 16, 10);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(84, 247, 255, 0.22)';
    ctx.stroke();
    ctx.restore();
  }

  drawOverlay(ctx, game) {
    if (game.state === 'playing') return;
    const cx = PANEL.x + PANEL.w / 2;
    const pulse = 0.55 + 0.45 * Math.sin(game.clock * 2.6);

    if (game.state === 'attract') {
      this.panel(ctx, C.teal);
      ctx.save();
      ctx.fillStyle = C.mint;
      ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
      centre(ctx,   'ORIGINAL ABYSS TABLE  ·  3 BALLS  ·  5 DEPTHS', cx, 296);

      ctx.shadowColor = C.cyan;
      ctx.shadowBlur = 26;
      ctx.fillStyle = C.pearl;
      ctx.font = '900 52px "Arial Narrow", Arial, sans-serif';
      centre(ctx, 'TIDELIGHT', cx, 352);
      ctx.shadowBlur = 0;

      ctx.fillStyle = C.teal;
      ctx.font = '700 14px "Arial Narrow", Arial, sans-serif';
      centre(ctx, 'T H E   A B Y S S   T A B L E', cx, 376);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = 'rgba(84, 247, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PANEL.x + 54, 394);
      ctx.lineTo(PANEL.x + PANEL.w - 54, 394);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = C.white;
      ctx.font = '700 12px "Arial Narrow", Arial, sans-serif';
      centre(ctx, 'Z / \u2190   ·   X / \u2192    FLIPPERS', cx, 418);
      centre(ctx, 'SPACE  PLUNGER        N  NUDGE        P  PROOF', cx, 438);
      ctx.fillStyle = C.dimLine;
      ctx.font = '600 11px Arial, sans-serif';
      centre(ctx, 'SINK 3 JELLIES  ·  LIGHT A-B-Y-S-S  ·  LOCK 3 PEARLS', cx, 466);
      ctx.fillStyle = C.gold;
      ctx.font = '800 14px "Arial Narrow", Arial, sans-serif';
      centre(ctx, 'HIGH SCORE  ' + formatScore(HIGH_SCORE) + '   ·   TARGET  ' + formatScore(HIGH_TARGET), cx, 488);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = C.cyan;
      ctx.font = '900 18px "Arial Narrow", Arial, sans-serif';
      centre(ctx, 'PRESS ENTER OR CLICK TO DIVE', cx, 522);
      ctx.restore();
      return;
    }

    this.panel(ctx, C.coral);
    ctx.save();
    ctx.fillStyle = C.coral;
    ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
    centre(ctx, 'THE DIVE IS OVER', cx, 298);

    ctx.fillStyle = C.pearl;
    ctx.font = '900 38px "Arial Narrow", Arial, sans-serif';
    centre(ctx, 'GAME OVER', cx, 340);

    ctx.fillStyle = C.dimLine;
    ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
    centre(ctx, 'FINAL SCORE', cx, 368);

    ctx.shadowColor = C.gold;
    ctx.shadowBlur = 22;
    ctx.fillStyle = C.gold;
    ctx.font = '900 56px "Arial Narrow", Arial, sans-serif';
    centre(ctx, formatScore(game.scoring.score), cx, 420);
    ctx.shadowBlur = 0;

    const beat = game.scoring.score >= HIGH_SCORE;
    ctx.fillStyle = beat ? C.mint : C.white;
    ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
    centre(ctx, beat ? 'NEW HIGH SCORE — TOP OF THE TABLE' : 'HIGH SCORE  ' + formatScore(HIGH_SCORE), cx, 448);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = C.dimLine;
    ctx.font = '600 11px Arial, sans-serif';
    centre(ctx, '3 BALLS  ·  DEEPEST DEPTH ' + game.modes.depthLabel + '  ·  BEST BALL ' + game.stats.longestBall.toFixed(0) + 's', cx, 478);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = C.cyan;
    ctx.font = '900 18px "Arial Narrow", Arial, sans-serif';
    centre(ctx, 'PRESS ENTER TO DIVE AGAIN', cx, 516);
    ctx.restore();
  }
}
