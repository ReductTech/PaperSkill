import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

type P = { id: string; l: number; c: number; why: string; where: string; tone: string };

const PTS: P[] = [
  { id: 'A', l: 0.86, c: 0.31, why: '类别念得顺，坐标没落准', where: '先查坐标那段：坐标系、缩印粒度、有没有截断', tone: C.blue },
  { id: 'B', l: 0.31, c: 0.86, why: '位置对了，类别念错', where: '先查类别侧：类别集提示、同义名、词表覆盖', tone: C.orange },
  { id: 'C', l: 0.92, c: 0.88, why: '两项都高，正常交付', where: '可以只看总分', tone: C.green },
  { id: 'D', l: 0.42, c: 0.45, why: '两项都低，这个框基本没用', where: '先看它是不是本来就难：遮挡、极小、罕见类', tone: C.red },
  { id: 'E', l: 0.55, c: 0.62, why: '中等偏上，典型的边界样本', where: '适合拿来看阈值取多少合适', tone: C.muted },
];

export function GvSplitScore() {
  const [sel, setSel] = useState(0);
  const ref = useCanvas(
    (ctx) => {
      // ---------------- scatter
      card(ctx, 40, 4, 690, 520, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '把总分拆成两根轴：标签分 × 定位分', 64, 44, { size: 21, tone: C.muted });

      const x0 = 96;
      const y0 = 80;
      const w = 596;
      const h = 400;

      // quadrants
      const mid = 0.6;
      const region = (rx: number, ry: number, rw: number, rh: number, fill: string, label: string, lx: number, ly: number) => {
        ctx.save();
        ctx.fillStyle = fill;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.restore();
        text(ctx, label, lx, ly, { size: 19, tone: 'rgba(33,50,74,0.55)' });
      };
      region(x0, y0, w * mid, h * (1 - mid), 'rgba(232,116,60,0.07)', '类别错', x0 + 20, y0 + 30);
      region(x0 + w * mid, y0, w * (1 - mid), h * (1 - mid), 'rgba(34,141,92,0.08)', '都对', x0 + w * mid + 16, y0 + 30);
      region(x0, y0 + h * (1 - mid), w * mid, h * mid, 'rgba(196,63,82,0.06)', '都错', x0 + 20, y0 + h - 18);
      region(x0 + w * mid, y0 + h * (1 - mid), w * (1 - mid), h * mid, 'rgba(39,68,110,0.06)', '框偏', x0 + w - 60, y0 + h - 18);

      // axes
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.4)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + h);
      ctx.lineTo(x0 + w, y0 + h);
      ctx.moveTo(x0, y0 + h);
      ctx.lineTo(x0, y0);
      ctx.stroke();
      ctx.restore();
      [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((v) => {
        text(ctx, v.toFixed(1), x0 + v * w, y0 + h + 26, { size: 16, tone: C.muted, align: 'center' });
        text(ctx, v.toFixed(1), x0 - 12, y0 + h - v * h + 6, { size: 16, tone: C.muted, align: 'right' });
      });
      text(ctx, '标签分 →', x0 + w - 6, y0 + h + 52, { size: 19, tone: C.muted, align: 'right' });
      text(ctx, '定位分 ↑', x0, y0 - 10, { size: 19, tone: C.muted });

      PTS.forEach((p, i) => {
        const px = x0 + p.l * w;
        const py = y0 + h - p.c * h;
        const on = i === sel;
        ctx.save();
        ctx.fillStyle = on ? p.tone : 'rgba(104,119,143,0.35)';
        ctx.beginPath();
        ctx.arc(px, py, on ? 11 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        text(ctx, p.id, px + 14, py - 10, {
          size: on ? 22 : 18,
          tone: on ? p.tone : C.muted,
          weight: on ? 700 : 500,
        });
      });

      text(ctx, '点任意一点：看它的两项分、总分和病因', 64, 556, { size: 19, tone: C.muted });

      // ---------------- detail
      const p = PTS[sel];
      card(ctx, 760, 4, 672, 520, { fill: '#fff', stroke: p.tone, width: 2, radius: 12 });
      text(ctx, `样本 ${p.id}`, 788, 48, { size: 24, tone: p.tone, weight: 700 });

      const score = Math.sqrt(p.l * p.c);
      text(ctx, '总分（几何平均）', 788, 84, { size: 19, tone: C.muted });
      text(ctx, score.toFixed(2), 788, 156, { size: 62, tone: p.tone, weight: 700 });
      text(ctx, `标签分 ${p.l.toFixed(2)} · 定位分 ${p.c.toFixed(2)}`, 950, 150, { size: 22, tone: C.ink });

      card(ctx, 788, 188, 616, 132, { fill: C.faint, stroke: 'transparent', radius: 10 });
      text(ctx, '病因判定', 812, 220, { size: 19, tone: C.muted });
      wrap(ctx, p.why, 568, 24, 500)
        .slice(0, 2)
        .forEach((ln, i) => text(ctx, ln, 812, 256 + i * 30, { size: 24, tone: C.ink }));
      wrap(ctx, p.where, 568, 20, 500)
        .slice(0, 2)
        .forEach((ln, i) => text(ctx, ln, 812, 306 + i * 24, { size: 20, tone: C.ink2 }));

      card(ctx, 788, 336, 616, 130, { fill: C.faint, stroke: 'transparent', radius: 10 });
      text(ctx, 'A 与 B：总分一样，病因相反', 812, 368, { size: 19, tone: C.muted });
      text(ctx, '√(0.86×0.31) = √(0.31×0.86) = 0.52', 812, 404, { size: 22, tone: C.ink, weight: 600 });
      text(ctx, '只看总分，这两个框会被当成同一类错误。', 812, 438, { size: 20, tone: C.ink2 });

      text(ctx, '论文没有做这个拆分；这是我的延伸问题，', 788, 488, { size: 18, tone: C.red });
      text(ctx, '分数是示意的、不是实测。', 788, 510, { size: 18, tone: C.red });
    },
    [sel],
    { w: CW, h: CH },
  );

  return (
    <canvas
      ref={ref}
      onClick={(e) => {
        const box = (e.target as HTMLCanvasElement).getBoundingClientRect();
        const x = ((e.clientX - box.left) / box.width) * CW;
        const y = ((e.clientY - box.top) / box.height) * CH;
        if (x > 730) return;
        const px = (x - 96) / 596;
        const py = 1 - (y - 80) / 400;
        let best = -1;
        let bestD = 1;
        PTS.forEach((p, i) => {
          const d = Math.hypot(p.l - px, p.c - py);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        if (best >= 0 && bestD < 0.18) setSel(best);
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
