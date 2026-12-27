import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

type Row = { name: string; mae: number; nae: number; kind: 'spec' | 'gen' | 'ours'; note: string };

const ROWS: Row[] = [
  { name: 'FamNet', mae: 68.5, nae: 2.3, kind: 'spec', note: '早期专用计数网络，密集场景误差很大。' },
  { name: 'FSDetView', mae: 29.0, nae: 0.8, kind: 'spec', note: '小样本检测路线。' },
  { name: 'Counting-DETR', mae: 23.5, nae: 0.6, kind: 'spec', note: '此前最好的专用计数模型，MAE 23.5。' },
  { name: 'Qwen2.5-VL-7B', mae: 33.0, nae: 0.9, kind: 'gen', note: '按它自己的训练设置提问，数不准。' },
  { name: 'InternVL2.5-8B', mae: 28.5, nae: 0.9, kind: 'gen', note: '同上，密集小目标时更吃力。' },
  { name: 'Griffon v2', mae: 20.3, nae: 0.5, kind: 'ours', note: 'MAE 20.3，比最好的专家还低 3.2；而且它同时给框。' },
];

const TONE: Record<Row['kind'], string> = { spec: '#4f7fb5', gen: '#7c3aed', ours: C.green };

export function GvCount() {
  const [sel, setSel] = useState(5);
  const ref = useCanvas(
    (ctx) => {
      const gx = 330;
      const gw = 700;
      const max = 72;
      const top = 40;
      const rh = 62;

      text(ctx, '平均绝对误差 MAE（越低越好）→', gx, top - 14, { size: 20, tone: C.muted });
      [0, 20, 40, 60].forEach((v) => {
        const x = gx + (v / max) * gw;
        ctx.save();
        ctx.strokeStyle = 'rgba(104,119,143,0.2)';
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + ROWS.length * rh - 10);
        ctx.stroke();
        ctx.restore();
        text(ctx, String(v), x, top + ROWS.length * rh + 16, { size: 18, tone: C.muted, align: 'center' });
      });

      ROWS.forEach((r, i) => {
        const y = top + i * rh;
        const on = i === sel;
        if (on) {
          ctx.fillStyle = 'rgba(39,68,110,0.06)';
          ctx.fillRect(40, y - 6, 1392, rh - 8);
        }
        text(ctx, r.name, 48, y + 26, { size: 22, tone: on ? C.ink : C.ink2, weight: on ? 700 : 500 });
        const len = (r.mae / max) * gw;
        ctx.fillStyle = TONE[r.kind];
        ctx.fillRect(gx, y + 8, len, 24);
        text(ctx, r.mae.toFixed(1), gx + len + 12, y + 28, {
          size: 22,
          tone: on ? TONE[r.kind] : C.ink2,
          weight: 700,
        });
        text(ctx, `NAE ${r.nae}`, 1390, y + 28, { size: 20, tone: C.muted, align: 'right' });
      });

      // reference line at the best expert
      ctx.save();
      ctx.strokeStyle = 'rgba(79,127,181,0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      const xr = gx + (23.5 / max) * gw;
      ctx.beginPath();
      ctx.moveTo(xr, top - 4);
      ctx.lineTo(xr, top + ROWS.length * rh - 12);
      ctx.stroke();
      ctx.restore();
      text(ctx, '此前最好 23.5', xr + 10, top + ROWS.length * rh - 2, { size: 18, tone: '#4f7fb5', weight: 600 });

      // ---- detail
      const r = ROWS[sel];
      card(ctx, 48, 468, 1376, 118, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, r.name, 72, 506, { size: 26, tone: TONE[r.kind], weight: 700 });
      text(ctx, `MAE ${r.mae.toFixed(1)} · NAE ${r.nae}`, 380, 506, { size: 24, tone: C.ink, weight: 600 });
      const nl = wrap(ctx, r.note, 990, 22, 500).slice(0, 2);
      nl.forEach((ln, i) => text(ctx, ln, 72, 542 + i * 28, { size: 22, tone: C.ink2 }));

      text(ctx, 'FSCD-LVIS 的 unseen 类别：测试集里的类在训练时没见过', 72, 452, {
        size: 19,
        tone: C.muted,
      });
    },
    [sel],
    { w: CW, h: CH },
  );

  return (
    <canvas
      ref={ref}
      onClick={(e) => {
        const box = (e.target as HTMLCanvasElement).getBoundingClientRect();
        const y = ((e.clientY - box.top) / box.height) * CH;
        const i = Math.floor((y - 40) / 62);
        if (i >= 0 && i < ROWS.length) setSel(i);
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
