import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas, dot } from './gv-kit';

const CW = 1472;
const CH = 600;

const WAYS = [
  {
    name: '格里芬 v2',
    tag: '百分比（相对坐标）',
    sample: 'chair-[0.561, 0.512, 0.648, 0.753]',
    pros: '不加特殊 token、不改词表；缩图不失效',
    cons: '不知道真实尺寸；三位小数就是天花板',
    cost: '什么都不用改：坐标就是普通字符',
    tone: C.green,
  },
  {
    name: '千问 2.5-VL',
    tag: '真实像素（绝对坐标）',
    sample: '<|box_start|>(561,435),(648,640)<|box_end|>',
    pros: '精度到像素，自带真实尺寸信息',
    cons: '换分辨率要重算；依赖专用边界符',
    cost: '要加边界符，还要按像素重做训练数据',
    tone: C.purple,
  },
  {
    name: '优图系',
    tag: '专用坐标 token · 未核原文',
    sample: '[COORD_512] [COORD_1024] …（示意）',
    pros: '坐标是词表里的一员，输出更规整',
    cons: '词表要扩，分辨率被 token 数限死',
    cost: '词表要扩，坐标分辨率被 token 数限死',
    tone: C.orange,
  },
];

export function GvCoordWays() {
  const [sel, setSel] = useState(0);
  const ref = useCanvas(
    (ctx) => {
      WAYS.forEach((w, i) => {
        const x = 40 + i * 472;
        const y = 6;
        const on = i === sel;
        card(ctx, x, y, 448, 404, {
          fill: on ? '#fff' : '#fbfcfe',
          stroke: on ? w.tone : C.line,
          width: on ? 2.6 : 1.4,
          radius: 12,
          shadow: on,
        });
        text(ctx, w.name, x + 26, y + 44, { size: 28, tone: on ? w.tone : C.ink, weight: 700 });
        text(ctx, w.tag, x + 26, y + 76, { size: 20, tone: C.muted });

        card(ctx, x + 22, y + 96, 404, 62, { fill: C.faint, stroke: 'transparent', radius: 8 });
        const sl = wrap(ctx, w.sample, 372, 17, 500).slice(0, 2);
        sl.forEach((ln, k) => text(ctx, ln, x + 38, y + 122 + k * 22, { size: 17, tone: C.ink2 }));

        text(ctx, '好处', x + 26, y + 196, { size: 18, tone: C.muted });
        const pl = wrap(ctx, w.pros, 384, 21, 500).slice(0, 2);
        pl.forEach((ln, k) => text(ctx, ln, x + 26, y + 226 + k * 28, { size: 21, tone: C.ink2 }));

        text(ctx, '代价', x + 26, y + 292, { size: 18, tone: C.muted });
        const cl = wrap(ctx, w.cons, 384, 21, 500).slice(0, 2);
        cl.forEach((ln, k) => text(ctx, ln, x + 26, y + 322 + k * 28, { size: 21, tone: C.ink2 }));
      });

      // ---- the weight axis
      const ax0 = 120;
      const ax1 = 1300;
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax0, 502);
      ctx.lineTo(ax1, 502);
      ctx.stroke();
      ctx.restore();
      const pos = [300, 760, 1190];
      pos.forEach((p, i) => {
        const on = i === sel;
        dot(ctx, p, 502, on ? 11 : 7, on ? WAYS[i].tone : 'rgba(104,119,143,0.45)');
        text(ctx, WAYS[i].name, p, 472, {
          size: 19,
          tone: on ? WAYS[i].tone : C.muted,
          align: 'center',
          weight: on ? 700 : 500,
        });
        text(ctx, i === 0 ? '零结构改动' : i === 1 ? '改数据与分隔符' : '改词表', p, 532, {
          size: 17,
          tone: C.muted,
          align: 'center',
        });
      });

      text(ctx, `选中这条路 → ${WAYS[sel].cost}`, 40, 562, {
        size: 23,
        tone: WAYS[sel].tone,
        weight: 600,
      });

      text(ctx, '格里芬的写法出自本文 Fig.1 / Fig.7 与 Suppl §3；千问格式出自其技术报告与官方实现；优图案按课堂口径记录，本次未核到原文，仅作记法对照。', 40, 596, {
        size: 16,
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
        if (y < 420) {
          const i = Math.floor((x - 40) / 472);
          if (i >= 0 && i < 3) setSel(i);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
