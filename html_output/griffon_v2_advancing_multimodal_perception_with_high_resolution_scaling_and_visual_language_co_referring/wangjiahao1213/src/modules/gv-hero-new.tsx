import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, arrow, dot, useCanvas } from './gv-kit';

const CW = 664;
const CH = 380;

/** New side: keep one full sheet, shrink it with a strided conv, and accept a sample photo. */
export function GvHeroNew() {
  const { progress } = useCoverPlayback();
  const ref = useCanvas(
    (ctx) => {
      const t = Math.min(1, Math.max(0, progress));
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      // --- full sheet
      const sx = 22;
      const sy = 18;
      const sw = 186;
      const sh = 158;
      card(ctx, sx, sy, sw, sh, { fill: C.paper, stroke: C.line });
      ctx.save();
      for (let i = 0; i < 6; i += 1) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(39,68,110,0.30)' : 'rgba(104,119,143,0.18)';
        const w2 = 30 + ((i * 41) % 78);
        ctx.fillRect(sx + 12 + ((i * 29) % 30), sy + 14 + i * 25, w2, 8);
      }
      ctx.fillStyle = C.red;
      ctx.beginPath();
      ctx.arc(sx + 128, sy + 104, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(ctx, '整张 1022', sx + sw / 2, sy + sh + 24, { size: 19, tone: C.ink, align: 'center', weight: 600 });

      // --- shrink press
      const px = 236;
      const py = 44;
      card(ctx, px, py, 156, 124, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.45)', radius: 12 });
      for (let k = 0; k < 2; k += 1) {
        const cy = py + 42 + k * 34;
        ctx.save();
        ctx.translate(px + 38, cy);
        ctx.rotate(ease * Math.PI * 1.6 + k);
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.stroke();
        for (let a = 0; a < 8; a += 1) {
          const ang = (a / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 10, Math.sin(ang) * 10);
          ctx.lineTo(Math.cos(ang) * 14, Math.sin(ang) * 14);
          ctx.stroke();
        }
        ctx.restore();
      }
      text(ctx, '3×3 步长 2', px + 64, py + 46, { size: 17, tone: C.green, weight: 600 });
      text(ctx, '1024→5120', px + 64, py + 72, { size: 17, tone: C.green });
      text(ctx, '卷积缩一次', px + 78, py + 146, { size: 19, tone: C.green, align: 'center', weight: 600 });

      arrow(ctx, sx + sw + 2, sy + sh / 2, px - 4, py + 62, C.green, 2.2, 8);
      arrow(ctx, px + 160, py + 62, px + 190, py + 62, C.green, 2.2, 8);

      // --- token grid
      const gx = 440;
      const gy = 18;
      const gs = 184;
      card(ctx, gx, gy, gs, gs, { fill: '#fff', stroke: C.line });
      const n = 7;
      for (let r = 0; r < n; r += 1) {
        for (let c2 = 0; c2 < n; c2 += 1) {
          const idx = r * n + c2;
          const on = ease * (n * n) >= idx;
          dot(
            ctx,
            gx + 24 + c2 * ((gs - 48) / (n - 1)),
            gy + 24 + r * ((gs - 48) / (n - 1)),
            5,
            on ? C.blue : 'rgba(39,68,110,0.16)',
          );
        }
      }
      text(ctx, '1369 token', gx + gs / 2, gy + gs + 24, {
        size: 19,
        tone: C.blue,
        align: 'center',
        weight: 600,
      });

      // --- sample photo -> one token
      const qy = 246;
      card(ctx, 22, qy, 76, 76, { fill: C.paper, stroke: 'rgba(232,116,60,0.5)', radius: 8 });
      ctx.save();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(22 + 18, qy + 22, 40, 34);
      ctx.restore();
      text(ctx, '样品照', 60, qy + 100, { size: 18, tone: C.orange, align: 'center', weight: 600 });

      arrow(ctx, 104, qy + 36, 144, qy + 36, C.orange, 2.2, 8);
      dot(ctx, 162, qy + 36, 10, C.orange);
      text(ctx, '[CLS]', 182, qy + 28, { size: 20, tone: C.orange, weight: 600 });
      text(ctx, '只取一个', 182, qy + 56, { size: 18, tone: C.muted });

      text(ctx, '句子里留一个 <region>', 316, qy + 28, { size: 20, tone: C.ink, weight: 600 });
      text(ctx, '真正的位置塞进嵌入', 316, qy + 56, { size: 18, tone: C.muted });
    },
    [progress],
    { w: CW, h: CH },
  );
  return <canvas ref={ref} />;
}
