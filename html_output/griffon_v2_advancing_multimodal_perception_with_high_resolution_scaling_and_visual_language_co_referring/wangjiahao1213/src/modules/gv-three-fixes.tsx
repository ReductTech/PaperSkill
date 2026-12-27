import React, { useState } from 'react';
import { C, text, card, wrap, arrow, dot, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

type Route = {
  key: string;
  name: string;
  tag: string;
  res: string;
  cost: string;
  verdict: string;
  tone: string;
};

const ROUTES: Route[] = [
  {
    key: 'progressive',
    name: '一路往上放大',
    tag: '渐进提分辨率',
    res: '448 → 700 → 784',
    cost: 'token 顶到 4096 上限，长输出没地方放',
    verdict: '能涨，但天花板就在输入长度上',
    tone: C.orange,
  },
  {
    key: 'partition',
    name: '切成小块分别看',
    tag: '分区式高分辨率',
    res: '总分辨率 762 / 896',
    cost: '块与块之间的上下文、接缝处的边界细节会丢',
    verdict: '分辨率上去了，版面关系没了',
    tone: C.red,
  },
  {
    key: 'direct',
    name: '整张一次看完再缩印',
    tag: '本文：直接高分辨率',
    res: '1022，1369 token',
    cost: '缩印这一步本身有损：太细的纹理仍会被抹平',
    verdict: '版面完整，token 还降下来了',
    tone: C.green,
  },
];

export function GvThreeFixes() {
  const [sel, setSel] = useState(2);
  const ref = useCanvas(
    (ctx) => {
      const cw = 456;
      const ch = 384;
      ROUTES.forEach((r, i) => {
        const x = 40 + i * 478;
        const y = 2;
        const on = i === sel;
        card(ctx, x, y, cw, ch, {
          fill: on ? '#fff' : '#fbfcfe',
          stroke: on ? r.tone : C.line,
          width: on ? 3 : 1.4,
          radius: 14,
          shadow: on,
        });

        text(ctx, r.tag, x + 26, y + 34, { size: 22, tone: on ? r.tone : C.muted, weight: 600 });
        text(ctx, r.name, x + 26, y + 76, { size: 34, tone: C.ink, weight: 700 });
        text(ctx, r.res, x + 26, y + 110, { size: 24, tone: r.tone, weight: 600 });

        // diagram area
        const dx = x + 26;
        const dy = y + 134;
        const dw = cw - 52;
        const dh = 120;

        if (r.key === 'progressive') {
          [0.56, 0.76, 0.96].forEach((s, k) => {
            const w2 = dw * s;
            const h2 = dh * s;
            card(ctx, dx + (dw - w2) / 2, dy + (dh - h2) / 2, w2, h2, {
              fill: k === 2 ? 'rgba(232,116,60,0.14)' : 'rgba(232,116,60,0.05)',
              stroke: 'rgba(232,116,60,0.55)',
              radius: 6,
              dash: k === 2 ? undefined : [6, 5],
            });
            text(ctx, ['448', '700', '784'][k], dx + (dw - w2) / 2 + 10, dy + (dh - h2) / 2 + 22, {
              size: 18,
              tone: C.orange,
              weight: 600,
            });
          });
          text(ctx, '700 是本文消融档，784 才是上限', dx + dw / 2, dy + dh + 22, {
            size: 20,
            tone: C.muted,
            align: 'center',
          });
        } else if (r.key === 'partition') {
          const half = dw / 2 - 8;
          [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1],
          ].forEach(([cx2, cy2], k) => {
            const px = dx + cx2 * (half + 8) + (cx2 ? 5 : -5);
            const py = dy + cy2 * (dh / 2 - 6) + (cy2 ? 5 : -5);
            card(ctx, px, py, half, dh / 2 - 14, {
              fill: '#f1eef7',
              stroke: 'rgba(196,63,82,0.42)',
              radius: 5,
            });
            text(ctx, ['A', 'B', 'C', 'D'][k], px + 8, py + 20, { size: 16, tone: C.red, weight: 700 });
          });
          ctx.save();
          ctx.strokeStyle = 'rgba(196,63,82,0.8)';
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 6]);
          ctx.beginPath();
          ctx.moveTo(dx + dw / 2, dy - 4);
          ctx.lineTo(dx + dw / 2, dy + dh + 4);
          ctx.stroke();
          ctx.restore();
          text(ctx, '接缝处没有上下文', dx + dw / 2, dy + dh + 22, {
            size: 20,
            tone: C.red,
            align: 'center',
          });
        } else {
          card(ctx, dx, dy, dw, dh, { fill: C.paper, stroke: 'rgba(34,141,92,0.5)', radius: 6 });
          for (let a = 0; a < 9; a += 1) {
            for (let b = 0; b < 5; b += 1) {
              dot(ctx, dx + 20 + a * ((dw - 40) / 8), dy + 18 + b * ((dh - 36) / 4), 3.4, 'rgba(39,68,110,0.45)');
            }
          }
          ctx.save();
          ctx.strokeStyle = C.green;
          ctx.lineWidth = 2;
          ctx.strokeRect(dx + 8, dy + 8, dw - 16, dh - 16);
          ctx.restore();
          text(ctx, '整张 1022，缩一次到 1369 token', dx + dw / 2, dy + dh + 22, {
            size: 20,
            tone: C.green,
            align: 'center',
            weight: 600,
          });
        }

        // cost line
        const costLines = wrap(ctx, r.cost, cw - 52, 22, 500);
        costLines.slice(0, 2).forEach((ln, k) => {
          text(ctx, ln, x + 26, y + ch - 74 + k * 27, { size: 22, tone: C.muted });
        });
      });

      // bottom verdict
      const r = ROUTES[sel];
      card(ctx, 40, 400, 1392, 96, { fill: C.faint, stroke: C.line, radius: 12 });
      text(ctx, '选中的这条', 64, 434, { size: 20, tone: C.muted });
      text(ctx, r.verdict, 64, 474, { size: 32, tone: r.tone, weight: 700 });
      const tail =
        sel === 2
          ? '本文选它：不再切图，也不再靠堆 token 换分辨率。'
          : sel === 1
            ? 'Qwen2.5-VL、Monkey 一类走这条路，检测上吃亏就吃在接缝。'
            : '提升有限，而且越往上越挤占输出空间。';
      const tl = wrap(ctx, tail, 1240, 24, 500);
      tl.forEach((ln, i) => text(ctx, ln, 720, 440 + i * 30, { size: 24, tone: C.ink2 }));

      text(ctx, '点上面任意一张卡，看这条路的代价', 40, 556, { size: 22, tone: C.muted });
    },
    [sel],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <canvas
        ref={ref}
        onClick={(e) => {
          const box = (e.target as HTMLCanvasElement).getBoundingClientRect();
          const x = ((e.clientX - box.left) / box.width) * CW;
          const y = ((e.clientY - box.top) / box.height) * CH;
          if (y < 396) {
            const i = Math.floor((x - 40) / 478);
            if (i >= 0 && i < 3) setSel(i);
          }
        }}
        style={{ cursor: 'pointer' }}
      />
    </div>
  );
}
