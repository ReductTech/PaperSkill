import React, { useState } from 'react';
import { C, text, card, arrow, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

const PARTS = [
  {
    key: 'enc',
    name: '高分辨率编码器',
    num: '73 × 73 × 1024',
    detail:
      '把 EVA2-CLIP-L/14@336 的位置嵌入插值放大，直接吃 1022 的整张图；不改结构，只改位置编码的尺度。',
    tone: C.blue,
  },
  {
    key: 'conv',
    name: '步长卷积',
    num: '3×3 · s2 · p1',
    detail:
      '每 2 格并 1 格，通道从 1024 升到 5120：空间缩一半，宽度对齐语言模型的词向量。73 格进，37 格出。',
    tone: C.green,
  },
  {
    key: 'linear',
    name: '线性投影',
    num: '5120 → 5120',
    detail: '逐 token 做一次线性变换，把卷积输出送进 Llama2-13B 的词嵌入空间。参数量 5120²，比整机小得多。',
    tone: C.orange,
  },
];

export function GvProjector() {
  const [sel, setSel] = useState(1);
  const ref = useCanvas(
    (ctx) => {
      const top = 20;
      const h = 296;

      // ---- encoder
      const ax = 56;
      card(ctx, ax, top, 288, h, {
        fill: sel === 0 ? '#fff' : '#fbfcfe',
        stroke: sel === 0 ? C.blue : C.line,
        width: sel === 0 ? 3 : 1.4,
        radius: 12,
      });
      // layered feature cube
      for (let k = 3; k >= 0; k -= 1) {
        ctx.fillStyle = k === 0 ? 'rgba(39,68,110,0.16)' : 'rgba(39,68,110,0.07)';
        ctx.fillRect(ax + 34 + k * 8, top + 58 + k * 8, 200, 148);
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.55)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(ax + 34, top + 58, 200, 148);
      const gg = 10;
      for (let i = 1; i < gg; i += 1) {
        ctx.beginPath();
        ctx.moveTo(ax + 34 + (i * 200) / gg, top + 58);
        ctx.lineTo(ax + 34 + (i * 200) / gg, top + 206);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax + 34, top + 58 + (i * 148) / gg);
        ctx.lineTo(ax + 234, top + 58 + (i * 148) / gg);
        ctx.stroke();
      }
      ctx.restore();
      text(ctx, '整张 1022', ax + 134, top + 44, { size: 22, tone: C.blue, align: 'center', weight: 600 });
      text(ctx, '73 × 73 × 1024', ax + 144, top + 240, { size: 24, tone: C.ink, align: 'center', weight: 600 });

      arrow(ctx, ax + 292, top + 130, ax + 330, top + 130, C.ink2, 2.6, 9);

      // ---- conv
      const bx = 390;
      card(ctx, bx, top, 296, h, {
        fill: sel === 1 ? '#fff' : '#fbfcfe',
        stroke: sel === 1 ? C.green : C.line,
        width: sel === 1 ? 3 : 1.4,
        radius: 12,
      });
      // 3x3 kernel sliding over a small grid
      const kgx = bx + 40;
      const kgy = top + 54;
      const kcell = 26;
      for (let i = 0; i < 5; i += 1) {
        for (let j = 0; j < 5; j += 1) {
          ctx.fillStyle = 'rgba(39,68,110,0.12)';
          ctx.fillRect(kgx + i * kcell, kgy + j * kcell, kcell - 2, kcell - 2);
        }
      }
      ctx.save();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 3;
      ctx.strokeRect(kgx + 2 * kcell, kgy + 1 * kcell, 3 * kcell - 2, 3 * kcell - 2);
      ctx.fillStyle = 'rgba(34,141,92,0.16)';
      ctx.fillRect(kgx + 2 * kcell, kgy + 1 * kcell, 3 * kcell - 2, 3 * kcell - 2);
      ctx.restore();

      // stride brackets
      ctx.save();
      ctx.strokeStyle = 'rgba(104,119,143,0.7)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      for (let k = 0; k <= 3; k += 1) {
        ctx.beginPath();
        ctx.moveTo(kgx + k * 2 * kcell, kgy - 6);
        ctx.lineTo(kgx + k * 2 * kcell, kgy + 5 * kcell);
        ctx.stroke();
      }
      ctx.restore();
      text(ctx, '每 2 格取 1 个', kgx + 3 * kcell, kgy - 6, { size: 19, tone: C.muted, align: 'center' });

      // channel change
      text(ctx, '1024 → 5120 通道', bx + 148, top + 238, { size: 24, tone: C.green, align: 'center', weight: 600 });
      text(ctx, '73 格 → 37 格', bx + 148, top + 270, { size: 24, tone: C.ink, align: 'center' });

      arrow(ctx, bx + 300, top + 130, bx + 338, top + 130, C.ink2, 2.6, 9);

      // ---- linear
      const cx2 = 736;
      card(ctx, cx2, top, 268, h, {
        fill: sel === 2 ? '#fff' : '#fbfcfe',
        stroke: sel === 2 ? C.orange : C.line,
        width: sel === 2 ? 3 : 1.4,
        radius: 12,
      });
      // tokens as small vectors
      for (let r = 0; r < 5; r += 1) {
        for (let c2 = 0; c2 < 5; c2 += 1) {
          ctx.fillStyle = 'rgba(232,116,60,0.18)';
          ctx.fillRect(cx2 + 30 + c2 * 26, top + 52 + r * 26, 20, 20);
        }
      }
      ctx.save();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx2 + 26, top + 48);
      ctx.lineTo(cx2 + 30 + 5 * 26 - 4, top + 48);
      ctx.stroke();
      ctx.restore();
      text(ctx, '每个 token 过一次线性层', cx2 + 134, top + 208, {
        size: 22,
        tone: C.orange,
        align: 'center',
        weight: 600,
      });
      text(ctx, '5120 → 5120', cx2 + 134, top + 244, { size: 24, tone: C.ink, align: 'center' });

      arrow(ctx, cx2 + 272, top + 130, cx2 + 310, top + 130, C.ink2, 2.6, 9);

      // ---- output
      const dx = 1054;
      card(ctx, dx, top, 380, h, { fill: C.faint, stroke: C.line, radius: 12 });
      text(ctx, '送进 Llama2-13B', dx + 190, top + 46, { size: 22, tone: C.muted, align: 'center' });
      // 37 x 37 grid drawn as 10 x 10
      const n = 8;
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          ctx.fillStyle = 'rgba(39,68,110,0.55)';
          ctx.beginPath();
          ctx.arc(dx + 90 + i * 26, top + 76 + j * 12, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      text(ctx, '1369 个 token', dx + 190, top + 200, { size: 30, tone: C.blue, align: 'center', weight: 700 });
      text(ctx, '占 4096 的 33%', dx + 190, top + 250, { size: 22, tone: C.muted, align: 'center' });

      // ---- detail panel
      const p = PARTS[sel];
      card(ctx, 40, 336, 1392, 188, { fill: '#fff', stroke: p.tone, width: 2, radius: 12 });
      text(ctx, p.name, 72, 380, { size: 34, tone: p.tone, weight: 700 });
      text(ctx, p.num, 400, 380, { size: 28, tone: C.ink, weight: 600 });
      const lines = wrap(ctx, p.detail, 1290, 28, 500);
      lines.slice(0, 2).forEach((ln, i) => text(ctx, ln, 72, 424 + i * 36, { size: 28, tone: C.ink2 }));

      text(ctx, '点上面三块中的任意一块，看这一步在做什么', 72, 508, { size: 22, tone: C.muted });

      // ---- honest note about what the shrink costs
      text(ctx, '缩印是有损的：1022 → 37 格之后，比一格还细的纹理就没了', 72, 560, {
        size: 22,
        tone: C.orange,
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
        if (y > 330) return;
        if (x < 380) setSel(0);
        else if (x < 720) setSel(1);
        else if (x < 1040) setSel(2);
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
