import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

const ITEMS = [
  {
    k: '小目标没赢',
    one: 'APS 19.4，低于 Faster RCNN-FPN 的 20.4',
    detail:
      '高分辨率保住了整张版面，但缩印把比一格更细的东西抹平了。论文正文没有讨论这一点，表里有。',
    ev: 'Table 2 · p6',
    tone: C.red,
  },
  {
    k: '短语定位不是全面第一',
    one: 'MERGE-BOXES 83.1，低于 Ferret-13B 的 84.8',
    detail:
      'ANY-BOX 84.8 是表内最高，但换成"合并成一个框"的评测协议，它并不领先。论文用的是 surpasses most，措辞是准的。',
    ev: 'Table 12 · p14',
    tone: C.orange,
  },
  {
    k: '训练成本不低',
    one: '约 40 张 A800 天，原文称与分区式 Monkey 相近',
    detail:
      '这是整篇最容易被忽略的一句：单卡推理快，不代表训得起。原文只写"similar to ... with more data"，没给可比的具体倍数。',
    ev: '§4 Implementation · p14',
    tone: C.purple,
  },
  {
    k: '两处口径要留意',
    one: '合计称 12M，表内分项相加约 7.9M；计数领域数正文 10、附录 11',
    detail:
      '两处都不影响主结论，但引用具体数字时容易出错。读到这类汇总数，先看它和分项是不是同一种计数。',
    ev: 'Table 8 · §3.4 vs §1.1',
    tone: C.blue,
  },
];

export function GvLimits() {
  const [sel, setSel] = useState(0);
  const ref = useCanvas(
    (ctx) => {
      ITEMS.forEach((it, i) => {
        const y = 6 + i * 108;
        const on = i === sel;
        card(ctx, 40, y, 852, 98, {
          fill: on ? '#fff' : '#fbfcfe',
          stroke: on ? it.tone : C.line,
          width: on ? 2.6 : 1.4,
          radius: 10,
        });
        text(ctx, it.k, 64, y + 40, { size: 28, tone: on ? it.tone : C.ink, weight: 700 });
        const ol = wrap(ctx, it.one, 490, 21, 500).slice(0, 2);
        ol.forEach((ln, k) => text(ctx, ln, 384, y + 36 + k * 26, { size: 21, tone: C.ink2 }));
        text(ctx, it.ev, 64, y + 78, { size: 17, tone: C.muted });
      });

      const it = ITEMS[sel];
      const px = 930;
      card(ctx, px, 6, 502, 440, { fill: '#fff', stroke: it.tone, width: 2, radius: 12 });
      text(ctx, it.k, px + 28, 56, { size: 30, tone: it.tone, weight: 700 });
      text(ctx, it.ev, px + 28, 92, { size: 20, tone: C.muted });

      card(ctx, px + 28, 112, 446, 128, { fill: C.faint, stroke: 'transparent', radius: 8 });
      const ol = wrap(ctx, it.one, 400, 24, 600);
      ol.slice(0, 3).forEach((ln, i) => text(ctx, ln, px + 48, 152 + i * 32, { size: 24, tone: C.ink }));

      const dl = wrap(ctx, it.detail, 446, 22, 500);
      dl.slice(0, 5).forEach((ln, i) => text(ctx, ln, px + 28, 272 + i * 30, { size: 22, tone: C.ink2 }));

      text(ctx, '点左侧任意一条，看它的证据位置', 40, 486, { size: 21, tone: C.muted });

      // closing
      card(ctx, 40, 512, 1392, 80, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, '它把"看得清"和"听得懂指认"装进了同一个模型，代价写在表里，不在摘要里。', 64, 552, {
        size: 26,
        tone: C.ink2,
      });
      text(ctx, '读这类论文，先看它赢在哪些列、输在哪些列。', 64, 582, { size: 21, tone: C.muted });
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
        const i = Math.floor((y - 6) / 108);
        if (i >= 0 && i < ITEMS.length) setSel(i);
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
