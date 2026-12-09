// TIDELIGHT — proof.js: the full-screen audit sheet.  It exists to make the run
// checkable at a glance: every shot count, the endurance numbers, the exact
// bonus arithmetic, the multiplier and depth ladders, and the high-score table
// with the current score inserted where it actually ranks.

import { C, HIGH_SCORE, HIGH_TARGET, ZONE_BANDS } from './table-geometry.js';
import { formatScore, formatTime } from './scoring.js';
import { bonusArithmetic } from './bonus.js';
import { ZONES } from './modes.js';

const PANEL = { x: 56, y: 48, w: 1168, h: 704 };
const ORDINALS = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];
const ROSTER = [
  { name: 'SABLE', score: 2480000 },
  { name: 'KAI', score: 1650000 },
  { name: 'NERI', score: 640000 },
  { name: 'ODA', score: 310000 },
  { name: 'RHEA', score: 96000 },
];

export class Proof {
  constructor() {
    this.visible = false;
    this.scoreAtOpen = 0;
  }

  toggle(game) {
    this.visible = !this.visible;
    this.scoreAtOpen = game.scoring.score;
    if (game.audio) game.audio.button();
  }

  tableFor(score) {
    const rows = ROSTER.map((r) => ({ ...r, you: false }));
    rows.push({ name: 'YOU', score: Math.round(score), you: true });
    rows.sort((a, b) => b.score - a.score || (a.you ? 1 : -1));
    return rows;
  }

  draw(ctx, game) {
    const stats = game.stats;
    const calc = bonusArithmetic(stats, game.scoring.multiplier);
    const table = this.tableFor(game.scoring.score);
    const youIndex = table.findIndex((r) => r.you);
    const rank = youIndex > 4
      ? `6TH — ${formatScore(table[4].score)} TO ENTER`
      : youIndex === 0 ? '1ST — TABLE LEADER' : `${ORDINALS[youIndex]} — CHASING ${ORDINALS[youIndex - 1]}`;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 4, 10, 0.82)';
    ctx.fillRect(0, 0, 1280, 800);

    const bg = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x + PANEL.w, PANEL.y + PANEL.h);
    bg.addColorStop(0, 'rgba(5, 30, 47, 0.99)');
    bg.addColorStop(0.55, 'rgba(3, 19, 33, 0.99)');
    bg.addColorStop(1, 'rgba(2, 12, 23, 0.99)');
    ctx.fillStyle = bg;
    ctx.strokeStyle = 'rgba(84, 247, 255, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(84, 247, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(PANEL.x + 6, PANEL.y + 6, PANEL.w - 12, PANEL.h - 12, 10);
    ctx.stroke();

    // header
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(84, 247, 255, 0.75)';
    ctx.font = '800 10px "Arial Narrow", Arial, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('PROOF OF PLAY — TIDELIGHT · THE ABYSS TABLE', 84, 82);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = C.pearl;
    ctx.font = '900 62px "Arial Narrow", Arial, sans-serif';
    ctx.shadowColor = 'rgba(84, 247, 255, 0.45)';
    ctx.shadowBlur = 18;
    ctx.fillText(formatScore(game.scoring.score), 82, 146);
    ctx.shadowBlur = 0;
    const scoreWidth = ctx.measureText(formatScore(game.scoring.score)).width;
    ctx.fillStyle = C.mint;
    ctx.font = '800 22px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`BALL ${game.ballNumber}/3`, 94 + scoreWidth, 144);

    ctx.fillStyle = C.cyan;
    ctx.font = '800 12px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(game.modes.depthLabel, 86, 170);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 212, 121, 0.75)';
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('HIGH SCORE', PANEL.x + PANEL.w - 44, 82);
    ctx.fillStyle = C.gold;
    ctx.font = '800 24px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(formatScore(HIGH_SCORE), PANEL.x + PANEL.w - 43, 108);
    ctx.fillStyle = 'rgba(141, 255, 198, 0.7)';
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('TARGET', PANEL.x + PANEL.w - 44, 128);
    ctx.fillStyle = C.mint;
    ctx.font = '800 15px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(formatScore(HIGH_TARGET), PANEL.x + PANEL.w - 43, 147);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(43, 127, 147, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(84, 188);
    ctx.lineTo(PANEL.x + PANEL.w - 84, 188);
    ctx.stroke();

    this.drawTelemetry(ctx, game, stats);
    this.drawArithmetic(ctx, calc);
    this.drawCrownArithmetic(ctx, game);
    this.drawLadders(ctx, game);
    this.drawHighScores(ctx, game, table, youIndex, rank);

    ctx.fillStyle = 'rgba(234, 255, 255, 0.35)';
    ctx.font = '600 9px Arial, sans-serif';
    ctx.fillText('ALL COUNTS READ FROM LIVE COLLISIONS · BONUS PAID AT END OF BALL', 84, PANEL.y + PANEL.h - 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(84, 247, 255, 0.5)';
    ctx.fillText('P / ESC TO CLOSE PROOF', PANEL.x + PANEL.w - 44, PANEL.y + PANEL.h - 22);
    ctx.restore();
  }

  section(ctx, text, x, y) {
    ctx.fillStyle = 'rgba(84, 247, 255, 0.72)';
    ctx.font = '800 9px "Arial Narrow", Arial, sans-serif';
    ctx.letterSpacing = '2.2px';
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
  }

  drawTelemetry(ctx, game, stats) {
    const x = 86;
    const w = 544;
    this.section(ctx, 'SHOT TELEMETRY', x, 210);

    const cells = [
      ['SPIRAL RIDES', stats.spiral, C.gold],
      ['CURRENT LAPS', stats.current, C.cyan],
      ['JELLY HITS', stats.jellies, C.mint],
      ['DROP TARGETS', stats.targets, C.coral],
      ['WHIRL SPINS', stats.spins, C.teal],
      ['CROWN SHARDS', stats.crown || 0, C.green],
    ];
    const cw = w / 3;
    cells.forEach(([label, value, color], i) => {
      const cx = x + (i % 3) * cw;
      const cy = 228 + Math.floor(i / 3) * 76;
      ctx.fillStyle = 'rgba(4, 24, 38, 0.72)';
      ctx.strokeStyle = 'rgba(43, 127, 147, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw - 10, 62, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = '900 32px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(String(value), cx + 12, cy + 41);
      ctx.fillStyle = 'rgba(234, 255, 255, 0.55)';
      ctx.font = '700 8px Arial, sans-serif';
      ctx.fillText(label, cx + 12, cy + 54);
    });

    this.section(ctx, 'ENDURANCE', x, 404);
    const end = [
      ['LONGEST BALL', formatTime(stats.longestBall)],
      ['BALLS SAVED', String(stats.saves)],
      ['BEST COMBO', `×${stats.maxCombo || 0}`],
      ['SNAP BONUSES', String(stats.snaps)],
    ];
    end.forEach(([label, value], i) => {
      const cx = x + i * (w / 4);
      ctx.fillStyle = C.pearl;
      ctx.font = '800 22px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(value, cx, 436);
      ctx.fillStyle = 'rgba(234, 255, 255, 0.5)';
      ctx.font = '700 8px Arial, sans-serif';
      ctx.fillText(label, cx, 450);
    });
    ctx.strokeStyle = 'rgba(43, 127, 147, 0.35)';
    ctx.beginPath();
    ctx.moveTo(x, 464);
    ctx.lineTo(x + w, 464);
    ctx.stroke();
  }

  drawArithmetic(ctx, calc) {
    const x = 86;
    const y = 478;
    const w = 544;
    ctx.fillStyle = 'rgba(30, 25, 10, 0.55)';
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 78, 8);
    ctx.fill();
    ctx.stroke();
    this.section(ctx, 'BONUS ARITHMETIC — AUDITABLE', x + 16, y + 19);
    ctx.fillStyle = 'rgba(234, 255, 255, 0.82)';
    ctx.font = '700 11px "Courier New", monospace';
    ctx.fillText(`${calc.formula.split(') = ')[0]})`, x + 16, y + 40);
    ctx.fillStyle = C.mint;
    ctx.fillText(`= ${calc.formula.split(') = ')[1]}`, x + 16, y + 55);
    ctx.fillStyle = C.gold;
    ctx.font = '900 22px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`BONUS ${formatScore(calc.total)}`, x + 16, y + 74);
  }

  drawCrownArithmetic(ctx, game) {
    const x = 86;
    const y = 564;
    const w = 544;
    const shards = game.modes.crownComplete ? 3 : game.modes.crownShards;
    ctx.fillStyle = 'rgba(34, 24, 8, 0.72)';
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 90, 8);
    ctx.fill();
    ctx.stroke();
    this.section(ctx, 'FIFTH RUNG — CROWN SHARD ARITHMETIC', x + 16, y + 20);
    ctx.fillStyle = C.gold;
    ctx.font = '800 11px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(`${shards}/3 SHARDS CLAIMED · BANK ${game.modes.crownLit ? 'LIVE' : 'LOCKED'}`, x + 16, y + 42);
    ctx.fillStyle = C.pearl;
    ctx.font = '700 13px "Courier New", monospace';
    ctx.fillText('3 × 150,000 + 750,000 = 1,200,000', x + 16, y + 64);
    ctx.fillStyle = 'rgba(255, 236, 178, 0.68)';
    ctx.font = '700 8px Arial, sans-serif';
    ctx.fillText('THIRD SHARD PAYS 750,000 AND STARTS AN 18s ×5 CROWN RUN', x + 16, y + 81);
  }

  drawLadders(ctx, game) {
    const x = 686;
    this.section(ctx, 'MULTIPLIER LADDER', x, 210);
    for (let i = 0; i < 4; i++) {
      const val = i + 2;
      const bx = x + i * 118;
      const current = game.scoring.multiplier === val;
      ctx.fillStyle = current ? C.gold : 'rgba(4, 24, 38, 0.85)';
      ctx.strokeStyle = current ? C.gold : val < game.scoring.multiplier ? 'rgba(84, 247, 255, 0.65)' : 'rgba(43, 127, 147, 0.55)';
      ctx.lineWidth = current ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(bx, 222, 96, 42, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = current ? C.ink : val < game.scoring.multiplier ? C.cyan : 'rgba(234, 255, 255, 0.45)';
      ctx.font = '900 19px "Arial Narrow", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`×${val}`, bx + 48, 250);
      if (i < 3) {
        ctx.fillStyle = 'rgba(84, 247, 255, 0.35)';
        ctx.font = '700 13px Arial, sans-serif';
        ctx.fillText('›', bx + 108, 249);
      }
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = C.gold;
    ctx.font = '700 9px Arial, sans-serif';
    ctx.fillText(`CURRENT ×${game.scoring.multiplier}${game.scoring.multiplier >= 5 ? ' — MAXIMUM' : ''}`, x, 282);

    this.section(ctx, 'DEPTH LADDER — FIVE ZONES', x, 308);
    ZONES.forEach((zone, i) => {
      const yy = 322 + i * 25;
      const current = i === game.modes.zoneIndex;
      const passed = i < game.modes.zoneIndex;
      ctx.fillStyle = current ? C.cyan : passed ? 'rgba(84, 247, 255, 0.55)' : 'rgba(43, 127, 147, 0.55)';
      ctx.beginPath();
      ctx.arc(x + 8, yy - 4, current ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = current ? C.pearl : passed ? 'rgba(234, 255, 255, 0.7)' : 'rgba(234, 255, 255, 0.38)';
      ctx.font = current ? '800 12px Arial, sans-serif' : '600 11px Arial, sans-serif';
      ctx.fillText(`${i + 1}  ${ZONE_BANDS[i].name}`, x + 22, yy);
      ctx.textAlign = 'right';
      ctx.font = '700 8px Arial, sans-serif';
      ctx.fillStyle = current ? C.gold : passed ? 'rgba(141, 255, 198, 0.55)' : 'rgba(234, 255, 255, 0.25)';
      ctx.fillText(current ? 'CURRENT' : passed ? 'CLEARED' : 'LOCKED', x + 500, yy);
      ctx.textAlign = 'left';
    });
  }

  drawHighScores(ctx, game, table, youIndex, rank) {
    const x = 686;
    const w = 500;
    const shown = table.slice(0, 5);
    this.section(ctx, 'HIGH SCORES — TOP 5', x, 448);
    shown.forEach((row, i) => {
      const yy = 466 + i * 24;
      ctx.fillStyle = row.you ? 'rgba(255, 212, 121, 0.1)' : 'rgba(3, 18, 30, 0.5)';
      ctx.fillRect(x - 4, yy - 15, w, 21);
      if (row.you) {
        ctx.strokeStyle = 'rgba(255, 212, 121, 0.7)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 4, yy - 15, w, 21);
      }
      ctx.fillStyle = row.you ? C.gold : 'rgba(234, 255, 255, 0.38)';
      ctx.font = '700 9px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(ORDINALS[i], x + 4, yy);
      ctx.fillStyle = row.you ? C.pearl : 'rgba(234, 255, 255, 0.72)';
      ctx.font = row.you ? '800 12px Arial, sans-serif' : '600 11px Arial, sans-serif';
      ctx.fillText(row.name, x + 44, yy);
      ctx.textAlign = 'right';
      ctx.fillStyle = row.you ? C.gold : 'rgba(141, 255, 198, 0.72)';
      ctx.font = row.you ? '800 12px Arial, sans-serif' : '600 11px Arial, sans-serif';
      ctx.fillText(formatScore(row.score), x + w - 6, yy);
      ctx.textAlign = 'left';
    });

    const you = table[youIndex];
    ctx.fillStyle = C.cyan;
    ctx.font = '800 16px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(rank, x, 590);
    ctx.fillStyle = 'rgba(234, 255, 255, 0.62)';
    ctx.font = '700 9px Arial, sans-serif';
    if (youIndex > 4) {
      ctx.fillText(`BEHIND 5TH ${table[4].name} BY ${formatScore(table[4].score - you.score)}`, x, 606);
    } else {
      const ahead = table[youIndex - 1];
      const behind = table[youIndex + 1];
      if (ahead && behind) {
        ctx.fillText(`PASSED ${behind.name} — ${formatScore(behind.score)} · ${formatScore(ahead.score - you.score)} TO ${ahead.name}`, x, 606);
      } else if (ahead) {
        ctx.fillText(`${formatScore(ahead.score - you.score)} TO ${ahead.name}`, x, 606);
      }
    }
    ctx.fillStyle = 'rgba(255, 212, 121, 0.65)';
    ctx.font = '700 9px Arial, sans-serif';
    ctx.fillText(`TARGET ${formatScore(HIGH_TARGET)} — ${formatScore(Math.max(0, HIGH_TARGET - game.scoring.score))} TO GO`, x, 624);
  }
}
