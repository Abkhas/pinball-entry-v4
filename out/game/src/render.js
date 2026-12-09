// TIDELIGHT — render.js: the only module that knows what the game looks like.
// It paints the trench, the rails, every illuminated device, the ball and the
// overlays, then hands the frame to the two HUD decks.

import {
  VIEW_W, VIEW_H, TABLE, PF, C, WALLS, SLINGS, SLING_TRI, ZONE_BANDS, DRAIN,
} from './table-geometry.js';

const MOTE_COUNT = 74;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(0x71de11);
const MOTES = Array.from({ length: MOTE_COUNT }, () => ({
  x: PF.left + 14 + rng() * (PF.right - PF.left - 28),
  y: PF.top + 8 + rng() * (PF.bottom - PF.top - 16),
  r: 0.7 + rng() * 1.8,
  phase: rng() * Math.PI * 2,
  speed: 0.25 + rng() * 0.5,
  drift: 6 + rng() * 18,
  hue: rng(),
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.rayGrad = null;
  }

  render(game) {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.void;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    this.drawBackdrop(ctx, game);

    const shake = game.shake || 0;
    const sx = Math.sin(game.clock * 81) * shake * 5;
    const sy = Math.cos(game.clock * 67) * shake * 3;
    ctx.save();
    ctx.translate(sx, sy);
    this.drawFrame(ctx, game);
    this.drawPlayfield(ctx, game);
    this.drawRailSet(ctx);
    this.drawSlings(ctx, game);
    this.drawZoneMarks(ctx);
    game.ramps.draw(ctx, game);
    game.bumpers.draw(ctx, game);
    game.targets.drawRollovers(ctx);
    game.targets.drawBank(ctx);
    game.targets.drawCrown(ctx, game);
    game.spinner.draw(ctx);
    game.plunger.draw(ctx, game);
    game.drain.draw(ctx, game);
    game.flippers.draw(ctx);
    game.ramps.drawRiders(ctx, game);
    this.drawBalls(ctx, game);
    game.scoreboardDraw(ctx);
    ctx.restore();

    this.drawGlass(ctx);
    game.hud.draw(ctx, game);
    if (game.proofVisible) game.proof.draw(ctx, game);
    this.drawVignette(ctx);
    if (game.flash > 0) {
      ctx.fillStyle = `rgba(180, 255, 245, ${game.flash * 0.12})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  drawBackdrop(ctx, game) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#061a2a');
    g.addColorStop(0.28, '#041422');
    g.addColorStop(0.75, '#020a15');
    g.addColorStop(1, '#01050c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const top = ctx.createRadialGradient(640, -120, 40, 640, 140, 720);
    top.addColorStop(0, 'rgba(42, 198, 196, 0.2)');
    top.addColorStop(0.5, 'rgba(16, 98, 124, 0.08)');
    top.addColorStop(1, 'rgba(2, 8, 18, 0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, VIEW_W, 520);

    // slow caustic bands in the outer margin
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 300 + Math.sin(game.clock * 0.18 + i) * 30;
      const grad = ctx.createLinearGradient(x, 0, x + 90, 0);
      grad.addColorStop(0, 'rgba(84, 247, 255, 0)');
      grad.addColorStop(0.5, `rgba(84, 247, 255, ${0.012 + i * 0.003})`);
      grad.addColorStop(1, 'rgba(84, 247, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 90, 0);
      ctx.lineTo(x + 190, VIEW_H);
      ctx.lineTo(x - 40, VIEW_H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawFrame(ctx, game) {
    ctx.save();
    ctx.fillStyle = '#03101c';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 26;
    roundRect(ctx, TABLE.x - 10, TABLE.y - 10, TABLE.w + 20, TABLE.h + 20, 18);
    ctx.fill();
    ctx.shadowBlur = 0;

    const rim = ctx.createLinearGradient(TABLE.x, TABLE.y, TABLE.x + TABLE.w, TABLE.y + TABLE.h);
    rim.addColorStop(0, 'rgba(84, 247, 255, 0.7)');
    rim.addColorStop(0.35, 'rgba(26, 79, 99, 0.9)');
    rim.addColorStop(0.7, 'rgba(20, 62, 82, 0.9)');
    rim.addColorStop(1, 'rgba(84, 247, 255, 0.35)');
    ctx.strokeStyle = rim;
    ctx.lineWidth = 3;
    roundRect(ctx, TABLE.x - 8, TABLE.y - 8, TABLE.w + 16, TABLE.h + 16, 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(2, 8, 16, 0.95)';
    ctx.lineWidth = 7;
    roundRect(ctx, TABLE.x - 3, TABLE.y - 3, TABLE.w + 6, TABLE.h + 6, 12);
    ctx.stroke();

    // bolts
    for (let i = 0; i < 9; i++) {
      const yy = TABLE.y + 30 + i * 84;
      for (const xx of [TABLE.x - 4, TABLE.x + TABLE.w + 4]) {
        ctx.fillStyle = 'rgba(126, 214, 224, 0.35)';
        ctx.beginPath();
        ctx.arc(xx, yy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawPlayfield(ctx, game) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(TABLE.x + 2, TABLE.y + 2, TABLE.w - 4, TABLE.h - 4);
    ctx.clip();

    // base water column
    const depth = ctx.createLinearGradient(0, PF.top, 0, PF.bottom);
    depth.addColorStop(0, '#0a7f86');
    depth.addColorStop(0.16, '#086575');
    depth.addColorStop(0.34, '#086176');
    depth.addColorStop(0.58, '#07455f');
    depth.addColorStop(0.8, '#052f49');
    depth.addColorStop(1, '#042137');
    ctx.fillStyle = depth;
    ctx.fillRect(PF.left, PF.top, PF.right - PF.left, PF.bottom - PF.top);

    for (const band of ZONE_BANDS) {
      const g = ctx.createLinearGradient(0, band.y0, 0, band.y1);
      g.addColorStop(0, 'rgba(2, 16, 28, 0)');
      g.addColorStop(1, 'rgba(2, 8, 18, 0.2)');
      ctx.fillStyle = g;
      ctx.fillRect(PF.left, band.y0, PF.right - PF.left, band.y1 - band.y0);
    }

    this.drawWater(ctx, game);
    this.drawTopArt(ctx, game);
    this.drawRockArt(ctx, game);
    this.drawLowerReef(ctx, game);
    this.drawMotes(ctx, game);
    this.drawDepthLines(ctx);

    ctx.restore();
  }

  drawWater(ctx, game) {
    ctx.save();
    // moving surface light near the top
    const surface = ctx.createRadialGradient(640, PF.top + 10, 10, 640, PF.top, 400);
    surface.addColorStop(0, 'rgba(210, 255, 244, 0.24)');
    surface.addColorStop(0.4, 'rgba(84, 247, 255, 0.08)');
    surface.addColorStop(1, 'rgba(84, 247, 255, 0)');
    ctx.fillStyle = surface;
    ctx.fillRect(PF.left, PF.top, PF.right - PF.left, 300);

    // caustic lozenges
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 9; i++) {
      const t = game.clock * 0.22 + i * 1.9;
      const x = 320 + ((i * 97 + Math.sin(t) * 44 + 600) % 660);
      const y = 80 + ((i * 61 + Math.cos(t * 1.3) * 20) % 300);
      const rx = 34 + Math.sin(t * 0.7 + i) * 14;
      const ry = 10 + Math.cos(t * 0.9 + i) * 5;
      ctx.strokeStyle = `rgba(160, 255, 248, ${0.035 + 0.025 * Math.sin(t + i)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.25 + Math.sin(i) * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // fang-like reef shelves at the top corners
    ctx.save();
    ctx.fillStyle = 'rgba(2, 17, 27, 0.55)';
    ctx.beginPath();
    ctx.moveTo(PF.left, 232);
    ctx.lineTo(PF.left + 26, 190);
    ctx.lineTo(PF.left + 44, 212);
    ctx.lineTo(PF.left + 66, 168);
    ctx.lineTo(PF.left + 90, 208);
    ctx.lineTo(PF.left + 96, 244);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(PF.right, 232);
    ctx.lineTo(PF.right - 26, 190);
    ctx.lineTo(PF.right - 46, 214);
    ctx.lineTo(PF.right - 70, 176);
    ctx.lineTo(PF.right - 94, 214);
    ctx.lineTo(PF.right - 98, 244);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawTopArt(ctx, game) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(234, 255, 255, 0.3)';
    ctx.font = '700 11px "Arial Narrow", Arial, sans-serif';
    ctx.letterSpacing = '8px';
    ctx.fillText('TIDELIGHT', 640, 88);
    ctx.letterSpacing = '3px';
    ctx.fillStyle = 'rgba(141, 255, 198, 0.25)';
    ctx.font = '600 7px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('THE ABYSS TABLE', 640, 101);
    ctx.letterSpacing = '0px';
    ctx.restore();

    // tall kelp silhouettes at the margins, behind the rails
    ctx.save();
    ctx.lineCap = 'round';
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < 4; i++) {
        const baseX = side === 0 ? PF.left + 8 + i * 7 : PF.right - 8 - i * 7;
        const height = 150 + i * 36;
        const sway = Math.sin(game.clock * 0.5 + i + side) * 10;
        ctx.strokeStyle = `rgba(30, 186, 148, ${0.10 + i * 0.02})`;
        ctx.lineWidth = 3 - i * 0.3;
        ctx.beginPath();
        ctx.moveTo(baseX, PF.bottom - 12);
        ctx.bezierCurveTo(baseX + sway, PF.bottom - height * 0.4, baseX - sway, PF.bottom - height * 0.75, baseX + sway * 0.4, PF.bottom - height);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawRockArt(ctx, game) {
    ctx.save();
    ctx.fillStyle = 'rgba(1, 10, 19, 0.72)';
    ctx.beginPath();
    ctx.moveTo(PF.left, 520);
    ctx.lineTo(PF.left + 22, 508);
    ctx.lineTo(PF.left + 30, 532);
    ctx.lineTo(PF.left + 16, 604);
    ctx.lineTo(PF.left, 640);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(PF.right, 500);
    ctx.lineTo(PF.right - 24, 486);
    ctx.lineTo(PF.right - 33, 522);
    ctx.lineTo(PF.right - 18, 590);
    ctx.lineTo(PF.right, 636);
    ctx.closePath();
    ctx.fill();

    // faint spiral engraving behind the spiral ramp
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.055)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const a = t * Math.PI * 4.2;
      const r = 8 + t * 120;
      const x = 640 + Math.cos(a) * r * 0.7;
      const y = 300 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // abyssal glow under the drain
    const abyss = ctx.createRadialGradient(640, DRAIN.y, 10, 640, DRAIN.y - 30, 220);
    abyss.addColorStop(0, 'rgba(255, 138, 122, 0.14)');
    abyss.addColorStop(1, 'rgba(255, 138, 122, 0)');
    ctx.fillStyle = abyss;
    ctx.fillRect(PF.left, 560, PF.right - PF.left, 200);
    ctx.restore();
  }

  drawLowerReef(ctx, game) {
    ctx.save();

    // the lower table is the lit reef floor, not a void: three broad pools of
    // current light carry the eye from the spinner down to the crown gems.
    for (const p of [
      { x: 404, y: 628, rx: 190, ry: 108, a: 0.16, hue: '84, 247, 255' },
      { x: 876, y: 628, rx: 190, ry: 108, a: 0.14, hue: '141, 255, 198' },
      { x: 640, y: 688, rx: 250, ry: 82, a: 0.12, hue: '255, 212, 121' },
    ]) {
      const g = ctx.createRadialGradient(p.x, p.y, 8, p.x, p.y, Math.max(p.rx, p.ry));
      g.addColorStop(0, `rgba(${p.hue}, ${p.a})`);
      g.addColorStop(0.55, `rgba(${p.hue}, ${p.a * 0.35})`);
      g.addColorStop(1, `rgba(${p.hue}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // current ridges fanning across the floor
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 7; i++) {
      const y = 566 + i * 25 + Math.sin(game.clock * 0.4 + i) * 4;
      ctx.strokeStyle = `rgba(120, 240, 240, ${0.045 - i * 0.003})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(PF.left + 38, y + 12);
      ctx.bezierCurveTo(430, y - 8, 830, y + 16, PF.right - 34, y - 2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    // rock shelves hugging both lower rails
    for (const side of [0, 1]) {
      const s = side === 0 ? 1 : -1;
      const edge = side === 0 ? PF.left : PF.right;
      ctx.fillStyle = 'rgba(2, 17, 28, 0.7)';
      ctx.beginPath();
      ctx.moveTo(edge, 548);
      ctx.lineTo(edge + s * 34, 570);
      ctx.lineTo(edge + s * 22, 610);
      ctx.lineTo(edge + s * 58, 640);
      ctx.lineTo(edge + s * 30, 686);
      ctx.lineTo(edge + s * 46, 730);
      ctx.lineTo(edge + s * 12, PF.bottom - 6);
      ctx.lineTo(edge, PF.bottom - 6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(84, 247, 255, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(edge + s * 34, 570);
      ctx.lineTo(edge + s * 22, 610);
      ctx.lineTo(edge + s * 58, 640);
      ctx.stroke();

      // coral fans, thicker and brighter than the old abyss silhouettes
      for (let i = 0; i < 4; i++) {
        const bx = edge + s * (58 + i * 14);
        const by = 626 + i * 24;
        const h = 40 + i * 13;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(141, 255, 198, 0.27)' : 'rgba(84, 247, 255, 0.24)';
        ctx.lineWidth = 2 - i * 0.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx - s * 10, by - h * 0.55, bx + s * 6, by - h);
        ctx.moveTo(bx, by - h * 0.35);
        ctx.quadraticCurveTo(bx + s * 18, by - h * 0.55, bx + s * 22, by - h * 0.86);
        ctx.moveTo(bx, by - h * 0.2);
        ctx.quadraticCurveTo(bx - s * 16, by - h * 0.34, bx - s * 24, by - h * 0.58);
        ctx.stroke();
      }
    }

    // anemone beds: deterministic clusters either side of the drain
    const BEDS = [
      [356, 700, 5, '84, 247, 255'], [396, 726, 4, '141, 255, 198'],
      [462, 712, 3, '255, 212, 121'], [878, 708, 5, '141, 255, 198'],
      [922, 682, 4, '84, 247, 255'], [834, 730, 3, '255, 212, 121'],
      [566, 724, 4, '84, 247, 255'], [714, 724, 4, '141, 255, 198'],
    ];
    for (const [bx, by, n, hue] of BEDS) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + game.clock * 0.15;
        const x = bx + Math.cos(a) * (10 + i * 3);
        const y = by + Math.sin(a) * 6;
        ctx.fillStyle = `rgba(${hue}, ${0.4 + 0.16 * Math.sin(game.clock * 1.4 + i)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + (i % 2) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // etched depth numerals between the rails, faint but continuous
    ctx.fillStyle = 'rgba(141, 255, 198, 0.13)';
    ctx.font = '700 8px Arial, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 6; i++) {
      ctx.fillText(`${180 + i * 40}m`, 300 + i * 136, 738);
    }
    ctx.restore();
  }

  drawMotes(ctx, game) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const m of MOTES) {
      const t = game.clock * m.speed + m.phase;
      const x = m.x + Math.sin(t) * m.drift;
      const y = m.y + Math.cos(t * 0.7) * m.drift * 0.5;
      const a = (0.18 + 0.18 * Math.sin(t * 2.1)) * (m.y < 400 ? 1 : 1.15);
      ctx.fillStyle = m.hue > 0.8
        ? `rgba(255, 212, 121, ${a})`
        : m.hue > 0.4
          ? `rgba(84, 247, 255, ${a})`
          : `rgba(141, 255, 198, ${a})`;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawDepthLines(ctx) {
    ctx.save();
    ZONE_BANDS.forEach((band, i) => {
      if (i === 0) return;
      ctx.strokeStyle = 'rgba(84, 247, 255, 0.08)';
      ctx.setLineDash([3, 11]);
      ctx.beginPath();
      ctx.moveTo(PF.left + 4, band.y0);
      ctx.lineTo(PF.right - 4, band.y0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(84, 247, 255, 0.28)';
      ctx.font = '600 7px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`−${i * 110 + 20}m`, PF.right - 8, band.y0 - 5);
    });
    ctx.restore();
  }

  drawRailSet(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const w of WALLS) {
      ctx.strokeStyle = 'rgba(1, 9, 17, 0.95)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(w.a.x, w.a.y);
      ctx.lineTo(w.b.x, w.b.y);
      ctx.stroke();
      ctx.strokeStyle = C.rail;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w.a.x, w.a.y);
      ctx.lineTo(w.b.x, w.b.y);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(127, 233, 242, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(w.a.x, w.a.y);
      ctx.lineTo(w.b.x, w.b.y);
      ctx.stroke();
    }
    // anchor bolts where rails meet
    for (const w of WALLS) {
      ctx.fillStyle = 'rgba(127, 233, 242, 0.55)';
      ctx.beginPath();
      ctx.arc(w.a.x, w.a.y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSlings(ctx, game) {
    ctx.save();
    SLING_TRI.forEach((tri, i) => {
      const s = SLINGS[i];
      const grad = ctx.createLinearGradient(tri[0].x, tri[0].y, tri[2].x, tri[2].y);
      grad.addColorStop(0, 'rgba(18, 82, 96, 0.95)');
      grad.addColorStop(0.55, 'rgba(8, 44, 62, 0.98)');
      grad.addColorStop(1, 'rgba(4, 24, 40, 0.98)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = i === 0 ? 'rgba(84, 247, 255, 0.75)' : 'rgba(141, 255, 198, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tri[0].x, tri[0].y);
      ctx.lineTo(tri[1].x, tri[1].y);
      ctx.lineTo(tri[2].x, tri[2].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // kicker face, the edge the ball actually hits
      ctx.strokeStyle = i === 0 ? C.cyan : C.mint;
      ctx.lineWidth = 3;
      ctx.shadowColor = i === 0 ? C.cyan : C.mint;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(s.a.x, s.a.y);
      ctx.lineTo(s.b.x, s.b.y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // lightning glyph
      const cx = s.cx;
      const cy = s.cy;
      ctx.strokeStyle = 'rgba(234, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 12);
      ctx.lineTo(cx + 3, cy - 1);
      ctx.lineTo(cx - 2, cy + 1);
      ctx.lineTo(cx + 6, cy + 13);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawZoneMarks(ctx) {
    ctx.save();
    ctx.font = '700 9px "Arial Narrow", Arial, sans-serif';
    ctx.letterSpacing = '5px';
    ctx.textAlign = 'center';
    ZONE_BANDS.forEach((band, i) => {
      const mid = (band.y0 + band.y1) / 2;
      ctx.save();
      ctx.translate(PF.left + 14, mid);
      ctx.rotate(-Math.PI / 2);
      const alpha = [0.45, 0.38, 0.33, 0.3, 0.36][i] || 0.3;
      ctx.fillStyle = i === 0 ? 'rgba(234, 255, 255, 0.45)' : `rgba(141, 255, 198, ${alpha})`;
      ctx.fillText(band.name, 0, 0);
      ctx.restore();
    });
    ctx.letterSpacing = '0px';
    ctx.restore();
  }

  drawBalls(ctx, game) {
    for (const ball of game.balls) {
      if (ball.mode === 'held' || ball.mode === 'spiral' || ball.mode === 'current') continue;
      this.drawBall(ctx, ball);
    }
  }

  drawBall(ctx, ball) {
    ctx.save();
    for (let i = ball.trail.length - 1; i >= 0; i--) {
      const t = ball.trail[i];
      const f = 1 - i / (ball.trail.length + 1);
      ctx.fillStyle = `rgba(170, 255, 255, ${0.62 * f})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, ball.r * (0.3 + f * 0.52), 0, Math.PI * 2);
      ctx.fill();
    }
    // the ball's shadow sits displaced down-right, so height above the playfield reads
    ctx.fillStyle = 'rgba(1, 8, 16, 0.45)';
    ctx.beginPath();
    ctx.ellipse(ball.x + 5, ball.y + 8, ball.r * 0.95, ball.r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'rgba(210, 255, 250, 0.9)';
    ctx.shadowBlur = 20;
    const g = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 1, ball.x, ball.y, ball.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, '#e8ffff');
    g.addColorStop(0.62, '#9fdbe0');
    g.addColorStop(0.85, '#5f9eac');
    g.addColorStop(1, '#2b5b6e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(ball.x - ball.r * 0.35, ball.y - ball.r * 0.4, ball.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawGlass(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(TABLE.x, TABLE.y, TABLE.w, TABLE.h);
    ctx.clip();
    const g = ctx.createLinearGradient(TABLE.x, TABLE.y, TABLE.x + TABLE.w, TABLE.y + TABLE.h);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.045)');
    g.addColorStop(0.32, 'rgba(255, 255, 255, 0.008)');
    g.addColorStop(0.34, 'rgba(255, 255, 255, 0.03)');
    g.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(TABLE.x, TABLE.y, TABLE.w, TABLE.h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.035)';
    for (let y = TABLE.y; y < TABLE.y + TABLE.h; y += 3) ctx.fillRect(TABLE.x, y, TABLE.w, 1);
    ctx.restore();
  }

  drawVignette(ctx) {
    const g = ctx.createRadialGradient(640, 390, 220, 640, 400, 780);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.75, 'rgba(0, 3, 9, 0.2)');
    g.addColorStop(1, 'rgba(0, 2, 6, 0.52)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
