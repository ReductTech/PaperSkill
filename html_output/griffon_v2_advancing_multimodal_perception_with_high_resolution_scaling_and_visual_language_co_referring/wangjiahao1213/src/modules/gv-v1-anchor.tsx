import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

const CARDS = [
  {
    k: '① 归一化：0–1 的小数',
    body: '0.561 = 图宽的 56.1%。换一张尺寸不同的图，这串数照样对得上。',
    lose: '不做归一化：同一串数字换张图就失效，坐标必须和图尺寸绑在一起。',
    tone: C.green,
  },
  {
    k: '② & 串接：一句顶一串',
    body: '框与框之间只用普通字符 & 连接，没有任何特殊 token。多个目标写成一句话。',
    lose: '不串接：多目标只能拆成多轮问答，一次只能说一个框。',
    tone: C.orange,
  },
  {
    k: '③ 没有分数：句子里放不下',
    body: '句子只写了“是什么、在哪里”。“有多确定”没有位置可放，得靠外部机制补。',
    lose: '不给分数：只能按生成顺序信任，越靠后的框越没有“有多确定”可查。',
    tone: C.blue,
  },
];

export function GvV1Anchor() {
  const [sel, setSel] = useState(0);
  const ref = useCanvas(
    (ctx) => {
      // ---- the output string
      card(ctx, 40, 6, 880, 204, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '模型吐出来的一整串（坐标取自 Fig.1 的客厅场景）', 64, 44, { size: 21, tone: C.muted });
      const lines = [
        'potted plant-[0.370, 0.335, 0.409, 0.498] & tv-[0.011, 0.394, 0.244, 0.617] &',
        'tv-[0.871, 0.491, 0.998, 0.676] & chair-[0.561, 0.512, 0.648, 0.753] &',
        'chair-[0.454, 0.512, 0.551, 0.743] & chair-[0.496, 0.515, 0.53, 0.542] & …',
      ];
      lines.forEach((ln, i) => text(ctx, ln, 64, 92 + i * 30, { size: 20, tone: C.ink }));
      text(ctx, '八个框，一句话，中间没有换行、没有分号、没有分数。', 64, 188, {
        size: 20,
        tone: C.ink2,
      });

      // ---- why it matters
      card(ctx, 952, 6, 480, 204, { fill: C.faint, stroke: C.line, radius: 12 });
      text(ctx, '这条写法定下了三件事', 976, 44, { size: 21, tone: C.muted });
      ['① 坐标是比例，不是像素', '② 多目标靠 & 串成一句', '③ 置信度不在句子里'].forEach((s, i) =>
        text(ctx, s, 976, 90 + i * 38, { size: 21, tone: C.ink2 }),
      );
      text(ctx, 'v2 原样沿用，只换了输入侧。', 976, 196, { size: 19, tone: C.green, weight: 600 });

      // ---- three cards
      CARDS.forEach((c, i) => {
        const x = 40 + i * 472;
        const y = 236;
        const on = i === sel;
        card(ctx, x, y, 448, 196, {
          fill: on ? '#fff' : '#fbfcfe',
          stroke: on ? c.tone : C.line,
          width: on ? 2.6 : 1.4,
          radius: 12,
          shadow: on,
        });
        text(ctx, c.k, x + 26, y + 44, { size: 26, tone: on ? c.tone : C.ink, weight: 700 });
        const bl = wrap(ctx, c.body, 396, 21, 500).slice(0, 3);
        bl.forEach((ln, k) => text(ctx, ln, x + 26, y + 84 + k * 28, { size: 21, tone: C.ink2 }));
      });

      // ---- takeaway
      const cur = CARDS[sel];
      card(ctx, 40, 452, 1392, 84, { fill: C.faint, stroke: C.line, radius: 12 });
      text(ctx, cur.lose, 64, 492, { size: 24, tone: C.ink2 });
      text(ctx, '点卡片切换：看少掉这一条约定的代价', 64, 520, { size: 19, tone: C.muted });

      text(ctx, '出处：v1 的统一表示见 Griffon（ECCV 2024）§3.2；v2 在 Suppl §3 明确“building upon Griffon-13B”，输出格式未改。', 64, 572, {
        size: 18,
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
        if (y > 230 && y < 436) {
          const i = Math.floor((x - 40) / 472);
          if (i >= 0 && i < 3) setSel(i);
        }
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
