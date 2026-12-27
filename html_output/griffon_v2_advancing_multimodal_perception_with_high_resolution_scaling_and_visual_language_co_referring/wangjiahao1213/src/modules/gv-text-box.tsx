import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

// Coordinates are read off the paper's Figure 1 output string for the living-room scene.
const BOXES = [
  { k: 'potted plant', b: [0.37, 0.335, 0.409, 0.498], tone: C.green },
  { k: 'tv', b: [0.011, 0.394, 0.244, 0.617], tone: C.blue },
  { k: 'tv', b: [0.871, 0.491, 0.998, 0.676], tone: C.blue },
  { k: 'chair', b: [0.561, 0.512, 0.648, 0.753], tone: C.purple },
  { k: 'chair', b: [0.454, 0.512, 0.551, 0.743], tone: C.purple },
  { k: 'chair', b: [0.646, 0.523, 0.693, 0.714], tone: C.purple },
  { k: 'chair', b: [0.496, 0.515, 0.53, 0.542], tone: C.purple },
  { k: 'person', b: [0.645, 0.37, 0.728, 0.694], tone: C.orange },
];

const fmt = (b: number[]) => `[${b.map((v) => v.toFixed(3)).join(', ')}]`;

export function GvTextBox() {
  const [sel, setSel] = useState(3);
  const ref = useCanvas(
    (ctx) => {
      // ---- the answer string, one line per instance
      card(ctx, 40, 6, 668, 470, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '模型吐出来的一整串', 64, 46, { size: 24, tone: C.muted });
      BOXES.forEach((it, i) => {
        const y = 84 + i * 44;
        const on = i === sel;
        if (on) {
          ctx.fillStyle = it.tone === C.purple ? C.purpleSoft : it.tone === C.orange ? C.orangeSoft : C.blueSoft;
          ctx.fillRect(56, y - 28, 636, 38);
        }
        text(ctx, `${i > 0 ? '& ' : ''}${it.k}-`, 64, y, {
          size: 22,
          tone: on ? C.ink : C.ink2,
          weight: on ? 700 : 500,
        });
        text(ctx, fmt(it.b), 236, y, { size: 22, tone: on ? it.tone : C.muted, weight: on ? 600 : 400 });
      });
      text(ctx, '……一直到最后一个框', 64, 452, { size: 22, tone: C.muted });

      // ---- the scene, boxes drawn from the same numbers
      const sx = 762;
      const sy = 8;
      const ss = 452;
      card(ctx, sx, sy, ss, ss, { fill: C.paper, stroke: C.line, radius: 8 });
      // room
      ctx.fillStyle = 'rgba(166,152,120,0.28)';
      ctx.fillRect(sx, sy + ss * 0.62, ss, ss * 0.38);
      ctx.fillStyle = 'rgba(39,68,110,0.06)';
      ctx.fillRect(sx, sy, ss, ss * 0.62);

      BOXES.forEach((it, i) => {
        const [x1, y1, x2, y2] = it.b;
        const bx = sx + x1 * ss;
        const by = sy + y1 * ss;
        const bw = (x2 - x1) * ss;
        const bh = (y2 - y1) * ss;
        const on = i === sel;
        ctx.fillStyle = on ? 'rgba(232,116,60,0.22)' : 'rgba(39,68,110,0.08)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.save();
        ctx.strokeStyle = on ? it.tone : 'rgba(104,119,143,0.55)';
        ctx.lineWidth = on ? 3.4 : 1.6;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.restore();
        if (on) {
          const lx = Math.min(Math.max(bx + 4, sx + 6), sx + ss - 90);
          const ly = by < sy + 30 ? by + 22 : by - 8;
          text(ctx, it.k, lx, ly, { size: 20, tone: it.tone, weight: 700 });
        }
      });


      // ---- bottom note
      card(ctx, 40, 494, 1392, 92, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, '没有特殊 token，也没有检测头：框就是句子里的四个数，和类别名连在一起自回归写出来。', 64, 534, {
        size: 24,
        tone: C.ink2,
      });
      text(ctx, '坐标按 0–1 归一化到图宽图高，所以换分辨率不用换表示。', 64, 566, {
        size: 22,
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
        const x = ((e.clientX - box.left) / box.width) * CW;
        if (x < 740) {
          const i = Math.floor((y - 84 + 28) / 44);
          if (i >= 0 && i < BOXES.length) setSel(i);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
