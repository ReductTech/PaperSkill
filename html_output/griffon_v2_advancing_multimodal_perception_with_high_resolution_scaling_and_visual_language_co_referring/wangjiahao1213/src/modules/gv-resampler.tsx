import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 560;

const OPTIONS = [
  {
    key: 'resampler',
    name: 'Flamingo 式 resampler',
    mAP: 9.6,
    mem: '416G',
    memLog: Math.log10(416),
    why: [
      '用可学习 query 做交叉注意力，压成固定长度',
      '细粒度细节抓不住；同设置 mAP 只有 9.6',
      '训练激活很大，论文记为 416G',
    ],
    tone: C.red,
  },
  {
    key: 'conv',
    name: '本文的步长卷积',
    mAP: 28.4,
    mem: '461M',
    memLog: Math.log10(0.461),
    why: [
      '每 2 格并 1 格，只有卷积加一次线性投影',
      '同设置 mAP 28.4，比 resampler 高 18.8 个点',
      '显存 461M；单位与上一条不同（M 对 G）',
    ],
    tone: C.green,
  },
];

export function GvResampler() {
  const [sel, setSel] = useState(1);
  const ref = useCanvas(
    (ctx) => {
      // ---------- bar chart of mAP
      const gx = 72;
      const gy = 30;
      const gw = 596;
      const gh = 224;
      const maxY = 32;
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      ctx.restore();

      [0, 10, 20, 30].forEach((v) => {
        const y = gy + gh - (v / maxY) * gh;
        ctx.save();
        ctx.strokeStyle = 'rgba(39,68,110,0.12)';
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + gw, y);
        ctx.stroke();
        ctx.restore();
        text(ctx, String(v), gx - 14, y + 8, { size: 20, tone: C.muted, align: 'right' });
      });
      text(ctx, 'COCO mAP', gx - 8, gy - 12, { size: 20, tone: C.muted });

      OPTIONS.forEach((o, i) => {
        const bw = 150;
        const x = gx + 110 + i * 300;
        const hh = (o.mAP / maxY) * gh;
        const on = i === sel;
        ctx.fillStyle = on ? o.tone : 'rgba(104,119,143,0.35)';
        ctx.fillRect(x, gy + gh - hh, bw, hh);
        text(ctx, o.mAP.toFixed(1), x + bw / 2, gy + gh - hh - 14, {
          size: 34,
          tone: on ? o.tone : C.muted,
          align: 'center',
          weight: 700,
        });
        text(ctx, o.key === 'conv' ? '步长卷积' : 'resampler', x + bw / 2, gy + gh + 34, {
          size: 24,
          tone: on ? C.ink : C.muted,
          align: 'center',
          weight: on ? 600 : 500,
        });
      });
      text(ctx, '同一训练设置，只换投影器', gx + gw / 2, gy + gh + 72, {
        size: 22,
        tone: C.muted,
        align: 'center',
      });

      // ---------- memory comparison, log axis
      const mx = 72;
      const my = 372;
      const mw = 560;
      text(ctx, '这块的显存（训练时，对数刻度）', mx, my - 18, { size: 22, tone: C.muted });
      // log scale from -0.5 to 3
      const lo = -0.5;
      const hi = 3;
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.2)';
      ctx.beginPath();
      ctx.moveTo(mx, my + 76);
      ctx.lineTo(mx + mw, my + 76);
      ctx.stroke();
      ctx.restore();
      OPTIONS.forEach((o, i) => {
        const y = my + i * 38;
        const len = ((o.memLog - lo) / (hi - lo)) * mw;
        text(ctx, o.key === 'conv' ? '步长卷积' : 'resampler', mx, y + 18, {
          size: 20,
          tone: i === sel ? C.ink : C.muted,
        });
        ctx.fillStyle = i === sel ? o.tone : 'rgba(104,119,143,0.35)';
        ctx.fillRect(mx + 150, y, Math.max(16, len), 22);
        text(ctx, o.mem, mx + 150 + Math.max(16, len) + 12, y + 18, {
          size: 22,
          tone: i === sel ? o.tone : C.muted,
          weight: 600,
        });
      });
      text(ctx, '416G 与 461M 不是同一个单位，约差 900 倍', mx, my + 92, { size: 22, tone: C.orange });

      // ---------- detail
      const o = OPTIONS[sel];
      const dx = 760;
      card(ctx, dx, 16, 672, 316, { fill: '#fff', stroke: o.tone, width: 2, radius: 12 });
      text(ctx, o.name, dx + 28, 60, { size: 34, tone: o.tone, weight: 700 });
      text(ctx, `mAP ${o.mAP.toFixed(1)} · 显存 ${o.mem}`, dx + 28, 98, { size: 24, tone: C.ink, weight: 600 });
      o.why.forEach((w, i) => {
        const lines = wrap(ctx, w, 612, 24, 500);
        lines.slice(0, 2).forEach((ln, k) => {
          text(ctx, ln, dx + 28, 150 + i * 54 + k * 30, { size: 24, tone: C.ink2 });
        });
      });

      // ---------- takeaway
      card(ctx, 72, 484, 1360, 58, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, '同一个位置换一种压法，精度差 18.8 个点：投影器不是随手接的转接头。', 96, 520, {
        size: 24,
        tone: C.ink2,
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
        const x = ((e.clientX - box.left) / box.width) * CW;
        const y = ((e.clientY - box.top) / box.height) * CH;
        if (y < 300) {
          if (x < 400) setSel(0);
          else if (x < 700) setSel(1);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
