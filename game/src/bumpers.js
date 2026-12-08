// TIDELIGHT — bumpers.js: three glow-jelly pop bumpers.  A hit kicks the ball
// away, flashes the bell, feeds the BLOOM meter and pays the jelly value.

import { BUMPERS, BUMPER_VALUE, C } from './table-geometry.js';
import { collideCircle } from './physics.js';

export const JELLY_KICK = 235;
export const JELLY_COOLDOWN = 0.11;
export const BLOOM_PER_HIT = 4;

export class Bumpers {
  constructor() {
    this.items = BUMPERS.map((b, i) => ({
      ...b,
      index: i,
      flash: 0,
      pulse: i * 1.7,
      cooldown: 0,
      wobble: 0,
    }));
  }

  update(dt) {
    this.items.forEach((b) => {
      b.flash = Math.max(0, b.flash - dt * 3.4);
      b.cooldown = Math.max(0, b.cooldown - dt);
      b.pulse += dt * (1.2 + b.flash * 5);
      b.wobble = Math.max(0, b.wobble - dt * 3);
    });
  }

  collide(ball, game) {
    this.items.forEach((b) => {
      const hit = collideCircle(ball, b.x, b.y, b.r, 0.94, JELLY_KICK);
      if (hit && b.cooldown <= 0) {
        b.cooldown = JELLY_COOLDOWN;
        b.flash = 1;
        b.wobble = 1;
        game.scoring.add(BUMPER_VALUE, b.x, b.y - b.r - 8, `+${Math.round(BUMPER_VALUE * game.scoring.multiplier)}`, game);
        game.stats.jellies += 1;
        game.modes.addBloom(BLOOM_PER_HIT, game);
        if (game.audio) game.audio.jelly();
      }
    });
  }

  draw(ctx, game) {
    this.items.forEach((b) => {
      const flash = b.flash;
      const r = b.r;
      ctx.save();
      ctx.translate(b.x, b.y);

      // tentacles first, behind the bell
      const tentacles = 9;
      for (let i = 0; i < tentacles; i++) {
        const a = (i / tentacles) * Math.PI * 2 + 0.2;
        const sway = Math.sin(b.pulse * 1.3 + i) * 4;
        const len = 15 + Math.sin(b.pulse + i * 0.8) * 4 + flash * 6;
        const ex = Math.cos(a) * (r + len * 0.25) + sway;
        const ey = Math.sin(a) * (r + len * 0.25) + 10;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(70, 243, 155, 0.55)' : 'rgba(84, 247, 255, 0.45)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.45);
        ctx.quadraticCurveTo(Math.cos(a) * (r + 8), Math.sin(a) * (r + 4), ex, ey);
        ctx.stroke();
        ctx.fillStyle = 'rgba(141, 255, 198, 0.5)';
        ctx.beginPath();
        ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.1);
      halo.addColorStop(0, `rgba(84, 247, 255, ${0.26 + flash * 0.45})`);
      halo.addColorStop(0.6, `rgba(70, 243, 155, ${0.12 + flash * 0.2})`);
      halo.addColorStop(1, 'rgba(70, 243, 155, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      const dome = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      dome.addColorStop(0, '#ffffff');
      dome.addColorStop(0.25, flash > 0.2 ? '#c8fff0' : '#74ffe0');
      dome.addColorStop(0.7, flash > 0.2 ? '#39e7c4' : '#169a9d');
      dome.addColorStop(1, '#065366');
      ctx.fillStyle = dome;
      ctx.shadowColor = C.cyan;
      ctx.shadowBlur = 18 + flash * 30;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = flash > 0.1 ? '#eaffff' : 'rgba(84, 247, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
      ctx.stroke();

      // the jelly's inner light and four bright facets
      ctx.fillStyle = `rgba(234, 255, 255, ${0.6 + flash * 0.4})`;
      ctx.beginPath();
      ctx.arc(-r * 0.18, -r * 0.22, 3.2, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + b.pulse * 0.3;
        ctx.strokeStyle = `rgba(141, 255, 198, ${0.22 + flash * 0.4})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25);
        ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    });
  }
}
