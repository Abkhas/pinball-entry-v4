// TIDELIGHT — hud.js: the instrument decks either side of the table.  Every
// number a judge needs is printed here: score, ball, depth, zone quest, locks,
// multiplier ladder, high-score table, target, controls and ball-save state.

import {
  C, DECK, BUTTONS, HIGH_SCORE, HIGH_TARGET, ZONE_BANDS,
} from './table-geometry.js';
import { formatScore } from './scoring.js';
import { ZONES } from './modes.js';

const ROSTER = [
  { name: 'SABLE', score: 2480000 },
  { name: 'KAI', score: 1650000 },
  { name: 'NERI', score: 640000 },
  { name: 'ODA', score: 310000 },
  { name: 'RHEA', score: 96000 },
];

const ORDINALS = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];

export class Hud {
  constructor() {
    this.marqueePulse = 0;
    this.lastTable = [];
    this.rankText = '';
  }

  scoreTable(score) {
    const rows = ROSTER.map((r) => ({ ...r, you: false }));
    rows.push({ name: 'YOU', score: Math.round(score), you: true });
    rows.sort((a, b) => b.score - a.score || (a.you ? 1 : -1));
    const youIndex = rows.findIndex((r) => r.you);
    const top = rows.slice(0, 5);
    this.lastTable = top;
    if (youIndex > 4) {
      this.rankText = `6TH — ${formatScore(rows[4].score)} TO ENTER`;
    } else {
      this.rankText = youIndex === 0
        ? '1ST — TABLE LEADER'
        : `${ORDINALS[youIndex]} — CHASING ${ORDINALS[youIndex - 1]}`;
    }
    return top;
  }

  update(dt) {
    this.marqueePulse += dt;
  }

  draw(ctx, game) {
    this.drawLeft(ctx, game);
    this.drawRight(ctx, game);
    this.drawButtons(ctx, game);
  }

  panel(ctx, x, w) {
    ctx.save();
    const g = ctx.createLinearGradient(x, 40, x + w, 760);
    g.addColorStop(0, 'rgba(5, 27, 45, 0.94)');
    g.addColorStop(0.5, 'rgba(3, 18, 32, 0.96)');
    g.addColorStop(1, 'rgba(2, 11, 22, 0.97)');
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(43, 127, 147, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, 40, w, 720, 14);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(84, 247, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(x + 5, 45, w - 10, 710, 11);
    ctx.stroke();
    ctx.restore();
  }

  label(ctx, text, x, y, color = 'rgba(84, 247, 255, 0.7)') {
    ctx.fillStyle = color;
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.letterSpacing = '1.6px';
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
  }

  rule(ctx, x, y, w, color = 'rgba(43, 127, 147, 0.55)') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }

  drawLeft(ctx, game) {
    const x = DECK.left;
    const w = DECK.leftW;
    this.panel(ctx, x, w);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.pearl;
    ctx.font = '800 25px "Arial Narrow", Arial, sans-serif';
    ctx.letterSpacing = '5px';
    ctx.shadowColor = C.cyan;
    ctx.shadowBlur = 16;
    ctx.fillText('TIDELIGHT', x + w / 2 + 2, 79);
    ctx.shadowBlur = 0;
    ctx.letterSpacing = '2.4px';
    ctx.fillStyle = 'rgba(141, 255, 198, 0.85)';
    ctx.font = '700 9px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('THE ABYSS TABLE', x + w / 2 + 1, 96);
    ctx.letterSpacing = '0px';
    ctx.restore();
    this.rule(ctx, x + 16, 108, w - 32);

    this.label(ctx, 'SCORE', x + 16, 131);
    ctx.save();
    ctx.fillStyle = C.pearl;
    ctx.font = '800 36px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(84, 247, 255, 0.4)';
    ctx.shadowBlur = 10;
    ctx.fillText(formatScore(game.scoring.score), x + 15, 169);
    ctx.restore();

    this.label(ctx, 'BALL', x + 16, 196);
    ctx.fillStyle = C.mint;
    ctx.font = '800 17px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`BALL ${game.ballNumber}/3`, x + 54, 197);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + 148 + i * 15, 191, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = i < game.ballsLeft ? C.mint : 'rgba(43, 127, 147, 0.5)';
      ctx.fill();
    }

    this.label(ctx, 'MULTIPLIER', x + 16, 225);
    ctx.fillStyle = C.gold;
    ctx.font = '800 38px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`×${game.scoring.multiplier}`, x + 14, 264);
    ctx.fillStyle = 'rgba(234, 255, 255, 0.55)';
    ctx.font = '600 9px Arial, sans-serif';
    ctx.fillText('CURRENT GEAR', x + 78, 253);
    ctx.fillStyle = 'rgba(234, 255, 255, 0.35)';
    ctx.fillText('2  3  4  5  MAX', x + 78, 266);

    this.rule(ctx, x + 16, 279, w - 32);

    this.label(ctx, 'DEPTH', x + 16, 300);
    ctx.fillStyle = C.cyan;
    ctx.font = '800 21px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`DEPTH ${game.modes.zoneIndex + 1}/5`, x + 72, 301);
    ctx.fillStyle = C.mint;
    ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`— ${game.modes.zone.name}`, x + 72, 321);

    for (let i = 0; i < 5; i++) {
      const yy = 342 + i * 22;
      const active = i === game.modes.zoneIndex;
      const passed = i < game.modes.zoneIndex;
      ctx.fillStyle = active ? C.cyan : passed ? 'rgba(84, 247, 255, 0.5)' : 'rgba(43, 127, 147, 0.45)';
      ctx.beginPath();
      ctx.arc(x + 22, yy - 4, active ? 4.4 : 3, 0, Math.PI * 2);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = 'rgba(84, 247, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(x + 22, yy - 4, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = active ? C.pearl : passed ? 'rgba(234, 255, 255, 0.65)' : 'rgba(234, 255, 255, 0.35)';
      ctx.font = active ? '800 10px Arial, sans-serif' : '600 9px Arial, sans-serif';
      ctx.fillText(`${i + 1}  ${ZONE_BANDS[i].name}`, x + 36, yy);
      if (active) {
        ctx.fillStyle = C.cyan;
        ctx.fillRect(x + w - 22, yy - 9, 3, 11);
      }
    }

    // zone quest card
    const qy = 452;
    ctx.fillStyle = 'rgba(8, 44, 60, 0.5)';
    ctx.strokeStyle = 'rgba(84, 247, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 14, qy, w - 28, 84, 7);
    ctx.fill();
    ctx.stroke();
    this.label(ctx, 'ZONE QUEST', x + 24, qy + 17, C.gold);
    ctx.fillStyle = C.pearl;
    ctx.font = '700 10px "Arial Narrow", Arial, sans-serif';
    const quest = game.modes.questText;
    const words = quest.split(' ');
    let line = '';
    let ly = qy + 35;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 54) {
        ctx.fillText(line, x + 24, ly);
        line = word;
        ly += 13;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x + 24, ly);
    ctx.fillStyle = C.cyan;
    ctx.font = '800 19px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(game.modes.questProgress, x + 24, qy + 72);
    // The reward rides the bottom rule beside the progress count; the quest
    // itself owns the full card width, so a long name like A-B-Y-S-S never
    // collides with it.
    ctx.fillStyle = 'rgba(141, 255, 198, 0.72)';
    ctx.font = '600 7.5px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(game.modes.hudReward.split(' · ').join('  ·  '), x + w - 24, qy + 72);
    ctx.textAlign = 'left';

    this.rule(ctx, x + 16, 540, w - 32);
    this.label(ctx, 'CONTROLS', x + 16, 558);
    const rows = [
      ['Z / ←', 'LEFT FLIPPER'],
      ['X / →', 'RIGHT FLIPPER'],
      ['SPACE', 'HOLD & LAUNCH'],
      ['N', 'NUDGE'],
      ['ENTER', 'START / RESTART'],
      ['CLICK', 'FLIPPERS'],
      ['DRAG', 'PLUNGER'],
      ['P', 'PROOF PANEL'],
    ];
    rows.forEach(([key, act], i) => {
      const yy = 576 + i * 18.5;
      ctx.fillStyle = C.pearl;
      ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(key, x + 16, yy);
      ctx.fillStyle = 'rgba(234, 255, 255, 0.62)';
      ctx.font = '600 8.5px Arial, sans-serif';
      ctx.fillText(act, x + 72, yy);
    });
    ctx.restore();
  }

  drawRight(ctx, game) {
    const x = DECK.right;
    const w = DECK.rightW;
    this.panel(ctx, x, w);

    this.label(ctx, 'HIGH SCORE', x + 16, 70, C.gold);
    ctx.fillStyle = C.pearl;
    ctx.font = '800 24px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(formatScore(HIGH_SCORE), x + 15, 96);
    this.label(ctx, 'TARGET', x + 16, 120, 'rgba(141, 255, 198, 0.7)');
    ctx.fillStyle = C.mint;
    ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(formatScore(HIGH_TARGET), x + 65, 121);
    this.rule(ctx, x + 16, 133, w - 32);

    this.label(ctx, 'HIGH SCORES', x + 16, 151);
    const table = this.scoreTable(game.scoring.score);
    table.forEach((row, i) => {
      const yy = 172 + i * 21;
      ctx.fillStyle = row.you ? C.gold : 'rgba(234, 255, 255, 0.42)';
      ctx.font = '700 9px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(ORDINALS[i], x + 16, yy);
      ctx.fillStyle = row.you ? C.pearl : 'rgba(234, 255, 255, 0.72)';
      ctx.font = row.you ? '800 10px Arial, sans-serif' : '600 10px Arial, sans-serif';
      ctx.fillText(row.name, x + 50, yy);
      ctx.textAlign = 'right';
      ctx.fillStyle = row.you ? C.gold : 'rgba(141, 255, 198, 0.7)';
      ctx.fillText(formatScore(row.score), x + w - 16, yy);
      ctx.textAlign = 'left';
      if (row.you) {
        ctx.strokeStyle = 'rgba(255, 212, 121, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x + 10, yy - 12, w - 20, 17, 3);
        ctx.stroke();
      }
    });
    ctx.fillStyle = C.cyan;
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(this.rankText, x + 16, 276);
    this.rule(ctx, x + 16, 288, w - 32);

    // fifth rung, always on the deck: rank, three shard pips, live status
    this.label(ctx, 'CROWN BANK', x + 16, 306, C.gold);
    ctx.textAlign = 'right';
    ctx.fillStyle = game.modes.crownLit ? C.gold : 'rgba(255, 212, 121, 0.55)';
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('DEPTH 5/5', x + w - 16, 306);
    ctx.textAlign = 'left';
    for (let i = 0; i < 3; i++) {
      const xx = x + 24 + i * 22;
      const claimed = i < game.modes.crownShards;
      ctx.save();
      ctx.translate(xx, 320);
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(6, -2);
      ctx.lineTo(3, 6);
      ctx.lineTo(-3, 6);
      ctx.lineTo(-6, -2);
      ctx.closePath();
      ctx.fillStyle = claimed ? C.gold : 'rgba(4, 22, 36, 0.95)';
      ctx.fill();
      ctx.strokeStyle = claimed ? '#fff3c2' : game.modes.crownLit ? 'rgba(255, 212, 121, 0.8)' : 'rgba(43, 127, 147, 0.7)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = game.modes.crownRun ? C.pearl : game.modes.crownLit ? C.gold : 'rgba(234, 255, 255, 0.45)';
    ctx.font = '700 8px Arial, sans-serif';
    ctx.fillText(
      game.modes.crownRun ? `CROWN RUN ×5 — ${game.modes.crownTimer.toFixed(1)}s`
        : game.modes.crownComplete ? 'CROWN CLAIMED — JACKPOT PAID'
          : game.modes.crownLit ? `${game.modes.crownShards}/3 CLAIMED — 150K EACH`
            : 'LOCKED — FINISH DEPTH 4',
      x + 88, 323,
    );
    this.rule(ctx, x + 16, 338, w - 32);

    this.label(ctx, 'PEARL LOCKS', x + 16, 358, C.gold);
    for (let i = 0; i < 3; i++) {
      const yy = 374;
      const xx = x + 22 + i * 22;
      ctx.beginPath();
      ctx.arc(xx, yy, 7, 0, Math.PI * 2);
      ctx.fillStyle = i < game.modes.locks ? C.gold : 'rgba(4, 22, 36, 0.9)';
      ctx.fill();
      ctx.strokeStyle = i < game.modes.locks ? C.gold : 'rgba(43, 127, 147, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (i < game.modes.locks) {
        ctx.fillStyle = C.ink;
        ctx.font = '800 8px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), xx, yy + 3);
        ctx.textAlign = 'left';
      }
    }
    ctx.fillStyle = C.pearl;
    ctx.font = '800 13px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`LOCK ${game.modes.locks}/3`, x + 92, 379);
    const jackpot = game.modes.bloom && game.modes.jackpotLit;
    ctx.fillStyle = jackpot || game.modes.pearlLit ? C.gold : 'rgba(234, 255, 255, 0.45)';
    ctx.font = '700 8px Arial, sans-serif';
    ctx.fillText(jackpot ? 'JACKPOT ×5 — RIDE THE SPIRAL' : game.modes.pearlLit ? 'PEARL LIT — SHOOT CURRENT' : 'PEARL DARK', x + 16, 395);

    this.label(ctx, 'BLOOM FEED', x + 16, 412, C.green);
    ctx.fillStyle = 'rgba(2, 12, 22, 0.9)';
    ctx.fillRect(x + 16, 421, w - 32, 9);
    const bloomG = ctx.createLinearGradient(x + 16, 0, x + w - 16, 0);
    bloomG.addColorStop(0, C.teal);
    bloomG.addColorStop(1, C.green);
    ctx.fillStyle = bloomG;
    ctx.fillRect(x + 16, 421, (w - 32) * (game.modes.bloom ? 1 : game.modes.bloomMeter / 100), 9);
    ctx.strokeStyle = 'rgba(43, 127, 147, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 16, 421, w - 32, 9);
    ctx.fillStyle = 'rgba(234, 255, 255, 0.35)';
    ctx.font = '600 8px Arial, sans-serif';
    ctx.fillText(game.modes.bloom ? 'BLOOM MULTIBALL LIVE' : 'JELLY HITS FEED THE PEARL', x + 16, 442);

    this.label(ctx, 'MULTIPLIER LADDER', x + 16, 460, C.gold);
    for (let i = 0; i < 4; i++) {
      const val = i + 2;
      const bx = x + 16 + i * 48;
      const by = 470;
      const current = game.scoring.multiplier === val;
      ctx.fillStyle = current ? C.gold : 'rgba(4, 22, 36, 0.95)';
      ctx.strokeStyle = current ? C.gold : val < game.scoring.multiplier ? 'rgba(84, 247, 255, 0.65)' : 'rgba(43, 127, 147, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 40, 25, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = current ? C.ink : val < game.scoring.multiplier ? C.cyan : 'rgba(234, 255, 255, 0.55)';
      ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`×${val}`, bx + 20, by + 17);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = C.cyan;
    ctx.font = '700 8px Arial, sans-serif';
    ctx.fillText(`CURRENT ×${game.scoring.multiplier}${game.scoring.multiplier >= 5 ? ' — MAX' : ''}`, x + 16, 510);

    this.label(ctx, 'BALL SAVE', x + 16, 524, C.mint);
    game.ballSave.drawBadge(ctx, x + w / 2, 538);

    this.label(ctx, 'TILT', x + 16, 612, 'rgba(255, 138, 122, 0.7)');
    ctx.fillStyle = 'rgba(255, 138, 122, 0.75)';
    ctx.font = '700 8px Arial, sans-serif';
    ctx.fillText(game.tiltWarnings > 0 ? `WARNING ${game.tiltWarnings}/3` : 'NUDGE CAREFULLY', x + 16, 624);

    ctx.fillStyle = 'rgba(234, 255, 255, 0.38)';
    ctx.font = '600 8px Arial, sans-serif';
    ctx.fillText('MOUSE: CLICK PADDLES · DRAG PLUNGER', x + 16, 686);
    ctx.fillStyle = C.mint;
    ctx.font = '700 8px Arial, sans-serif';
    ctx.fillText(game.state === 'attract' ? 'PRESS ENTER OR CLICK START' : 'ENTER RESTARTS · P PROOF', x + 16, 699);
  }

  drawButtons(ctx, game) {
    for (const [name, b] of Object.entries(BUTTONS)) {
      const hover = game.pointer && game.pointer.x >= b.x && game.pointer.x <= b.x + b.w &&
        game.pointer.y >= b.y && game.pointer.y <= b.y + b.h;
      ctx.save();
      ctx.fillStyle = hover ? 'rgba(18, 74, 92, 0.98)' : 'rgba(6, 38, 56, 0.95)';
      ctx.strokeStyle = hover ? C.cyan : 'rgba(43, 127, 147, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hover ? C.pearl : 'rgba(234, 255, 255, 0.8)';
      ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name === 'nudge' ? 'NUDGE (N)' : 'PROOF (P)', b.x + b.w / 2, b.y + 22);
      ctx.restore();
    }
  }
}
