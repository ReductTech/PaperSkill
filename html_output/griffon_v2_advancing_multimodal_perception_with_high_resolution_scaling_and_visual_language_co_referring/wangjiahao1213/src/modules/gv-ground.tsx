import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

// Table 4, ODINW columns in order. Column alignment re-checked against the PDF.
const SETS = [
  { n: 'AerialDrone', g: 5.4, q: 7.8 },
  { n: 'Aquarium', g: 18.2, q: 20.3 },
  { n: 'Rabbits', g: 75.1, q: 73.5 },
  { n: 'EgoHands', g: 25.7, q: 32.2 },
  { n: 'Mushrooms', g: 63.7, q: 7.0 },
  { n: 'Packages', g: 62.1, q: 57.6 },
  { n: 'PascalVOC', g: 62.0, q: 49.8 },
  { n: 'pistols', g: 43.1, q: 48.5 },
  { n: 'pothole', g: 6.4, q: 7.4 },
  { n: 'Raccoon', g: 39.8, q: 40.1 },
  { n: 'Shellfish', g: 44.1, q: 42.7 },
  { n: 'thermal', g: 43.1, q: 38.0 },
  { n: 'Vehicles', g: 57.6, q: 56.3 },
];

export function GvGround() {
  const [sel, setSel] = useState(4);
  const ref = useCanvas(
    (ctx) => {
      // ---- REC card
      card(ctx, 40, 4, 640, 226, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, 'REC：RefCOCO / + / g', 64, 46, { size: 24, tone: C.muted });
      text(ctx, '90.0', 64, 132, { size: 76, tone: C.green, weight: 700 });
      text(ctx, '平均 ACC@0.5', 300, 130, { size: 24, tone: C.ink2 });
      text(ctx, 'InternVL2.5-8B 87.6 · Qwen2.5-VL-7B 86.6 · Griffon-13B 84.0', 64, 178, {
        size: 20,
        tone: C.muted,
      });
      text(ctx, '单目标、给定一句描述找框——这是 LVLM 的传统强项。', 64, 208, {
        size: 21,
        tone: C.ink2,
      });

      // ---- ODINW averages
      card(ctx, 700, 4, 732, 226, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, 'ODINW：13 个野外数据集平均', 724, 46, { size: 24, tone: C.muted });
      const bars = [
        { n: 'G-DINO-L（专家）', v: 52.4, t: '#4f7fb5' },
        { n: 'Griffon v2', v: 42.0, t: C.green },
        { n: 'Qwen2.5-VL-7B', v: 37.0, t: '#7c3aed' },
      ];
      bars.forEach((b, i) => {
        const y = 76 + i * 42;
        text(ctx, b.n, 724, y + 18, { size: 21, tone: C.ink2 });
        ctx.fillStyle = 'rgba(104,119,143,0.12)';
        ctx.fillRect(960, y, 340, 22);
        ctx.fillStyle = b.t;
        ctx.fillRect(960, y, (b.v / 60) * 340, 22);
        text(ctx, b.v.toFixed(1), 1310, y + 20, { size: 22, tone: b.t, weight: 700 });
      });
      text(ctx, '比 Qwen 高 5.0，离专家还差 10.4', 724, 212, { size: 21, tone: C.orange });

      // ---- per-set comparison
      text(ctx, '拆到 13 个子集看：绿是 Griffon v2，紫是 Qwen2.5-VL-7B', 64, 268, {
        size: 22,
        tone: C.muted,
      });
      const gx = 64;
      const gy = 300;
      const gh = 190;
      const gw = 1330;
      const max = 80;
      const step = gw / SETS.length;
      [0, 20, 40, 60, 80].forEach((v) => {
        const y = gy + gh - (v / max) * gh;
        ctx.save();
        ctx.strokeStyle = 'rgba(104,119,143,0.16)';
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + gw, y);
        ctx.stroke();
        ctx.restore();
        text(ctx, String(v), gx - 10, y + 7, { size: 17, tone: C.muted, align: 'right' });
      });

      SETS.forEach((s, i) => {
        const x = gx + i * step + 8;
        const on = i === sel;
        const hg = (s.g / max) * gh;
        const hq = (s.q / max) * gh;
        if (on) {
          ctx.fillStyle = 'rgba(39,68,110,0.06)';
          ctx.fillRect(x - 6, gy - 4, step - 4, gh + 8);
        }
        ctx.fillStyle = on ? C.green : 'rgba(34,141,92,0.55)';
        ctx.fillRect(x, gy + gh - hg, 34, hg);
        ctx.fillStyle = on ? '#7c3aed' : 'rgba(124,58,237,0.35)';
        ctx.fillRect(x + 38, gy + gh - hq, 34, hq);
        text(ctx, s.n, x + 36, gy + gh + 30, {
          size: 17,
          tone: on ? C.ink : C.muted,
          align: 'center',
          weight: on ? 600 : 500,
        });
      });

      // ---- detail
      const s = SETS[sel];
      const d = s.g - s.q;
      card(ctx, 64, 534, 1330, 58, { fill: d >= 0 ? C.greenSoft : C.redSoft, stroke: 'transparent', radius: 10 });
      text(ctx, `${s.n}：${s.g.toFixed(1)} 对 ${s.q.toFixed(1)}`, 88, 570, {
        size: 24,
        tone: C.ink,
        weight: 600,
      });
      text(ctx, `${d >= 0 ? '领先' : '落后'} ${Math.abs(d).toFixed(1)}`, 620, 570, {
        size: 24,
        tone: d >= 0 ? C.green : C.red,
        weight: 700,
      });
      text(ctx, '7 个领先 / 6 个落后：平均分被 Mushrooms 这类子集拉高', 860, 570, {
        size: 20,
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
        const x = ((e.clientX - box.left) / box.width) * CW;
        const y = ((e.clientY - box.top) / box.height) * CH;
        if (y > 290 && y < 520) {
          const i = Math.floor((x - 64) / (1330 / SETS.length));
          if (i >= 0 && i < SETS.length) setSel(i);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
