import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

type Group = { name: string; items: { n: string; v: number }[]; use: string };

const GROUPS: Group[] = [
  {
    name: 'REC / REG',
    items: [
      { n: 'Visual Genome', v: 3600000 },
      { n: 'RefCOCO / + / g', v: 288000 },
    ],
    use: '一句描述对一个框：指代与反向描述的主粮。',
  },
  {
    name: '目标检测',
    items: [
      { n: 'Objects365', v: 1700000 },
      { n: 'MSCOCO', v: 118000 },
    ],
    use: '多类别、多实例：让模型学会一次吐出整串框。',
  },
  {
    name: '视觉 / 短语定位',
    items: [
      { n: 'V3Det', v: 638000 },
      { n: 'Flickr30K Entities', v: 427000 },
      { n: 'LVIS', v: 361000 },
    ],
    use: '类别极多、场景杂：撑开放词表的泛化。',
  },
  {
    name: '目标计数',
    items: [
      { n: 'OpenImages v4', v: 416000 },
      { n: '自采数据', v: 266000 },
      { n: 'CA-44', v: 22000 },
    ],
    use: '唯一用视觉指代（截图）的一组，覆盖多个行业场景。',
  },
  {
    name: '非存在判断',
    items: [{ n: 'LVIS', v: 96000 }],
    use: '图里没有这个东西时，要学会说没有。',
  },
];

const fmtV = (v: number) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${Math.round(v / 1000)}K`);

export function GvDataMix() {
  const [sel, setSel] = useState(2);
  const g = GROUPS[sel];

  const ref = useCanvas(
    (ctx) => {
      // ---- group list
      GROUPS.forEach((it, i) => {
        const y = 10 + i * 92;
        const on = i === sel;
        card(ctx, 44, y, 452, 84, {
          fill: on ? '#fff' : '#fbfcfe',
          stroke: on ? C.blue : C.line,
          width: on ? 2.6 : 1.4,
          radius: 10,
        });
        text(ctx, it.name, 68, y + 40, { size: 28, tone: on ? C.ink : C.ink2, weight: on ? 700 : 500 });
        const total = it.items.reduce((a, b) => a + b.v, 0);
        text(ctx, `${it.items.length} 个数据集 · ${fmtV(total)}`, 68, y + 68, {
          size: 20,
          tone: C.muted,
        });
      });

      // ---- bars for the selected group
      card(ctx, 540, 6, 892, 466, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, g.name, 568, 52, { size: 30, tone: C.ink, weight: 700 });
      text(ctx, '按数量级画（对数）：线性轴会把小数据集压成一条线', 568, 84, {
        size: 20,
        tone: C.muted,
      });

      const lo = 4; // 10K
      const hi = 6.6; // ~4M
      const bw = 560;
      g.items.forEach((it, i) => {
        const y = 120 + i * 92;
        const len = Math.max(10, ((Math.log10(it.v) - lo) / (hi - lo)) * bw);
        text(ctx, it.n, 568, y + 18, { size: 24, tone: C.ink });
        ctx.fillStyle = i === 0 ? C.blue : 'rgba(39,68,110,0.42)';
        ctx.fillRect(568, y + 30, len, 22);
        text(ctx, fmtV(it.v), 568 + len + 12, y + 48, { size: 22, tone: C.ink2, weight: 600 });
      });

      // ticks
      [4, 5, 6].forEach((v) => {
        const x = 568 + ((v - lo) / (hi - lo)) * bw;
        ctx.save();
        ctx.strokeStyle = 'rgba(104,119,143,0.25)';
        ctx.beginPath();
        ctx.moveTo(x, 110);
        ctx.lineTo(x, 408);
        ctx.stroke();
        ctx.restore();
        text(ctx, v === 4 ? '10K' : v === 5 ? '100K' : '1M', x, 416, {
          size: 18,
          tone: C.muted,
          align: 'center',
        });
      });

      const ul = wrap(ctx, g.use, 820, 22, 500).slice(0, 1);
      ul.forEach((ln, i) => text(ctx, ln, 568, 452 + i * 28, { size: 22, tone: C.ink2 }));

      // ---- bottom: totals and the honest caveat
      card(ctx, 44, 486, 1392, 100, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, '阶段 I 另有 558K 图文对；阶段 II 汇总称为近 12M，阶段 III 近 900K 指令。', 68, 524, {
        size: 24,
        tone: C.ink2,
      });
      text(ctx, '注意：分项相加约 7.9M，与近 12M 口径不同；正文称六类任务（REC 与 REG 分计），本页按 Table 8 列五族。', 68, 562, {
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
        const y = ((e.clientY - box.top) / box.height) * CH;
        const x = ((e.clientX - box.left) / box.width) * CW;
        if (x < 500) {
          const i = Math.floor((y - 10) / 92);
          if (i >= 0 && i < GROUPS.length) setSel(i);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
