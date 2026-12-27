import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, arrow, dot, rrect, useCanvas, W, H } from './gv-kit';

const CW = 664;
const CH = 388;

/** Old side: partition the sheet into patches and encode each patch alone. */
export function GvHeroOld() {
  const { progress } = useCoverPlayback();
  const ref = useCanvas(
    (ctx) => {
      const t = Math.min(1, Math.max(0, progress));
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const sx = 54;
      const sy = 30;
      const sw = 500;
      const sh = 250;

      // the sheet itself
      card(ctx, sx, sy, sw, sh, { fill: C.paper, stroke: C.line, width: 1.2 });
      // faint content lines so the sheet reads as an image
      ctx.save();
      for (let i = 0; i < 7; i += 1) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(39,68,110,0.28)' : 'rgba(104,119,143,0.16)';
        const w2 = 60 + ((i * 71) % 180);
        ctx.fillRect(sx + 26 + ((i * 53) % 60), sy + 26 + i * 31, w2, 11);
      }
      ctx.restore();

      // the cut lines
      const gap = 6 + ease * 12;
      const cells = [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 },
        { x: 1, y: 1 },
      ];
      cells.forEach((c, i) => {
        const px = sx + c.x * (sw / 2) + gap * (c.x ? 1 : -1) * ease * 0.9;
        const py = sy + c.y * (sh / 2) + gap * (c.y ? 1 : -1) * ease * 0.9;
        const pw = sw / 2 - gap * 0.6;
        const ph = sh / 2 - gap * 0.6;
        ctx.save();
        ctx.beginPath();
        ctx.rect(px, py, pw, ph);
        ctx.clip();
        // shift the underlying art so the gap feels torn
        ctx.translate(px - (sx + c.x * (sw / 2)), py - (sy + c.y * (sh / 2)));
        for (let k = 0; k < 7; k += 1) {
          ctx.fillStyle = k % 3 === 0 ? 'rgba(39,68,110,0.30)' : 'rgba(104,119,143,0.18)';
          const w2 = 60 + ((k * 71) % 180);
          ctx.fillRect(sx + 26 + ((k * 53) % 60), sy + 26 + k * 31, w2, 11);
        }
        ctx.restore();
        card(ctx, px, py, pw, ph, {
          fill: 'rgba(255,255,255,0.04)',
          stroke: `rgba(196,63,82,${0.22 + ease * 0.5})`,
          width: 1.6,
          dash: [7, 5],
          radius: 4,
        });
        text(ctx, ['A', 'B', 'C', 'D'][i], px + 10, py + 24, { size: 20, tone: C.red, weight: 700 });
      });

      // seam warning
      ctx.save();
      ctx.strokeStyle = `rgba(196,63,82,${0.25 + ease * 0.55})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(sx + sw / 2, sy - 8);
      ctx.lineTo(sx + sw / 2, sy + sh + 8);
      ctx.stroke();
      ctx.restore();

      text(ctx, '一张图切成四块，各自编码', 54, 320, { size: 26, tone: C.ink, weight: 600 });
      const lines = ['每块自带一份位置，块与块之间', '谁挨着谁、边界在哪，只能靠猜。'];
      lines.forEach((ln, i) => text(ctx, ln, 54, 352 + i * 28, { size: 22, tone: C.muted }));

      // patch token cost
      card(ctx, 470, 300, 150, 62, { fill: C.redSoft, stroke: 'rgba(196,63,82,0.3)', radius: 10 });
      text(ctx, '4 × 1024 token', 545, 328, { size: 22, tone: C.red, align: 'center', weight: 600 });
      text(ctx, '正好 4096，顶满', 545, 350, { size: 19, tone: C.red, align: 'center' });
    },
    [progress],
    { w: CW, h: CH },
  );
  return <canvas ref={ref} />;
}
