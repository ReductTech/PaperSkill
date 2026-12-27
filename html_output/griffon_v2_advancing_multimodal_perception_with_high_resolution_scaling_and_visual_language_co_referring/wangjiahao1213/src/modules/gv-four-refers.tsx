import React, { useState } from 'react';
import { C, text, card, arrow, wrap, useCanvas, dot } from './gv-kit';

const CW = 1472;
const CH = 600;

const WAYS = [
  {
    key: 'text',
    name: '说名字',
    sub: '文本描述',
    input: 'Locate a chair with towel and seat.',
    output: 'chair-[0.561, 0.512, 0.648, 0.753]',
    note: '最自然，但在密集场景里说不清"哪一个"。',
    tone: C.blue,
    kind: 'text',
  },
  {
    key: 'coord',
    name: '报门牌',
    sub: '文本坐标',
    input: 'What is in [0.349,0.209,0.546,0.744]?',
    output: 'An orange container holding a type of\nfood that is shaped like a triangle.',
    note: '指得最准，可坐标是人给的，机器不会自己写。',
    tone: C.purple,
    kind: 'coord',
  },
  {
    key: 'shot',
    name: '递样品',
    sub: '同图截图',
    input: 'Find all objects similar to <region>.',
    output: 'tv-[0.011, 0.394, 0.244, 0.617] & …',
    note: '截一块给模型看，比形容"那个灰盒子"可靠。',
    tone: C.orange,
    kind: 'shot',
  },
  {
    key: 'cross',
    name: '拿别处的样品',
    sub: '跨图指代',
    input: 'In this image find all objects similar to <region>.',
    output: 'potted plant-[0.37, 0.335, …] & …',
    note: '样例来自另一张图：同一个东西换个场景还认得。',
    tone: C.green,
    kind: 'cross',
  },
];

export function GvFourRefers() {
  const [sel, setSel] = useState(2);
  const ref = useCanvas(
    (ctx) => {
      // ---- 2 x 2 cards
      WAYS.forEach((w, i) => {
        const x = 40 + (i % 2) * 344;
        const y = 6 + Math.floor(i / 2) * 200;
        const cw = 320;
        const chh = 190;
        const on = i === sel;
        card(ctx, x, y, cw, chh, {
          fill: on ? '#fff' : '#fbfcfe',
          stroke: on ? w.tone : C.line,
          width: on ? 3 : 1.4,
          radius: 12,
          shadow: on,
        });
        // small glyph limited to x+20 .. x+116
        const gx = x + 22;
        const gy = y + 20;
        if (w.kind === 'text') {
          text(ctx, '「', gx, gy + 44, { size: 38, tone: w.tone, weight: 700 });
          text(ctx, '」', gx + 78, gy + 44, { size: 38, tone: w.tone, weight: 700 });
          text(ctx, 'chair', gx + 26, gy + 40, { size: 20, tone: w.tone });
        } else if (w.kind === 'coord') {
          ctx.save();
          ctx.strokeStyle = w.tone;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.strokeRect(gx + 4, gy + 8, 88, 46);
          ctx.restore();
          text(ctx, '.21, .74', gx + 16, gy + 40, { size: 18, tone: w.tone });
        } else if (w.kind === 'shot') {
          ctx.save();
          ctx.strokeStyle = w.tone;
          ctx.lineWidth = 2.4;
          ctx.strokeRect(gx + 18, gy + 12, 56, 40);
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.4;
          ctx.strokeRect(gx + 8, gy + 4, 76, 56);
          ctx.restore();
        } else {
          ctx.save();
          ctx.strokeStyle = w.tone;
          ctx.lineWidth = 2;
          ctx.strokeRect(gx + 2, gy + 8, 40, 48);
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.4;
          ctx.strokeRect(gx + 56, gy + 8, 40, 48);
          ctx.restore();
          arrow(ctx, gx + 44, gy + 32, gx + 54, gy + 32, w.tone, 1.6, 6);
        }

        text(ctx, w.name, x + 128, y + 52, { size: 30, tone: C.ink, weight: 700 });
        text(ctx, w.sub, x + 128, y + 82, { size: 22, tone: on ? w.tone : C.muted, weight: 600 });
        const ln = wrap(ctx, w.note, cw - 44, 21, 500).slice(0, 2);
        ln.forEach((s, k) => text(ctx, s, x + 22, y + 132 + k * 26, { size: 21, tone: C.muted }));
      });

      // ---- detail panel
      const w = WAYS[sel];
      const px = 736;
      card(ctx, px, 6, 696, 396, { fill: '#fff', stroke: w.tone, width: 2, radius: 12 });
      text(ctx, `${w.name} · ${w.sub}`, px + 28, 52, { size: 30, tone: w.tone, weight: 700 });

      // input
      card(ctx, px + 28, 78, 640, 92, { fill: '#f7f9fc', stroke: C.line, radius: 10 });
      text(ctx, '输入', px + 48, 108, { size: 20, tone: C.muted });
      const il = wrap(ctx, w.input, 560, 24, 500).slice(0, 2);
      il.forEach((s, k) => text(ctx, s, px + 104, 108 + k * 30, { size: 24, tone: C.ink }));

      arrow(ctx, px + 348, 182, px + 348, 214, w.tone, 2.4, 9);

      // output
      card(ctx, px + 28, 220, 640, 88, { fill: w.tone === C.blue ? C.blueSoft : 'rgba(232,116,60,0.08)', stroke: 'transparent', radius: 10 });
      text(ctx, '输出', px + 48, 250, { size: 20, tone: C.muted });
      const ol = wrap(ctx, w.output, 556, 24, 500).slice(0, 2);
      ol.forEach((s, k) => text(ctx, s, px + 104, 250 + k * 30, { size: 24, tone: C.ink, weight: 600 }));

      const dl = wrap(ctx, w.note, 620, 24, 500).slice(0, 2);
      dl.forEach((s, k) => text(ctx, s, px + 28, 344 + k * 30, { size: 24, tone: C.muted }));

      // ---- bottom takeaway
      card(ctx, 40, 424, 1392, 148, { fill: C.faint, stroke: C.line, radius: 12 });
      text(ctx, '四种问法，共用一句输出格式', 64, 464, { size: 24, tone: C.muted });
      text(ctx, 'expression-[x1, y1, x2, y2] & expression-[…] & …', 64, 508, {
        size: 32,
        tone: C.ink,
        weight: 700,
      });
      text(ctx, '不管你怎么指，回答都是"名字 + 四个归一化坐标"，像句子一样自回归写出来。', 64, 552, {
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
        if (y < 400 && x < 700) {
          const col = x < 384 ? 0 : 1;
          const row = y < 200 ? 0 : 1;
          setSel(row * 2 + col);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
