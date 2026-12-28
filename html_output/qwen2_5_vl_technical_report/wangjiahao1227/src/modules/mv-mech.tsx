import React, { useState } from 'react';
import { C, text, card, useCanvas, W, H } from './mv-kit';

const CANDS = [
  {
    sym: '①',
    name: 'MRoPE 右边界对齐',
    flag: '能解释方向性',
    tone: C.orange,
    verdict: '方向吻合：W 分量按列从左往右递增',
    support: ['W（宽度）分量按列从左到右递增，', '右边界列在序列里靠后，偏差天然朝右。', '与「只往右偏、左边几乎不动」吻合。'],
    counter: ['论文只说 MRoPE 三分量与绝对时间对齐，', '从未报告“右边界偏置”。', '没做消融，无法确认；', '也解释不了小圆为什么只偏 +6px。'],
  },
  {
    sym: '②',
    name: '窗口注意力跨窗通信不足',
    flag: '能解释方向性',
    tone: C.orange,
    verdict: '方向吻合：窗口按 8×8 patch 从左往右切',
    support: ['窗口按 8×8 patch 从左到右切分；', '大圆右边界更可能落在另一个窗口，', '要等到下一个全注意力层（7/15/23/31 之一）才能合流。', '「目标越大越偏」与「只偏右」都说得通。'],
    counter: ['全注意力层一次看全图，任意跨度只需等', '最近的一个全注意力层（最早第 7 层），', '跨度并不增加等待的层数。', '论文没有跨窗定位误差的消融。'],
  },
  {
    sym: '③',
    name: 'MLP 合并器右侧池化',
    flag: '只说了一半',
    tone: C.purple,
    verdict: '缺少「向右」的方向性机制',
    support: ['2×2 patch 拼 1 组后过两层 MLP；', '右边界若落在组边界上，合并特征可能', '把右缘“算出去”，表现为右边界外扩。', '大目标右边界更长，更常落在组边界。'],
    counter: ['4 个 patch 是对称拼组，本身没有方向；', '为什么只影响右边界、不影响左边界，', '没有机制支撑。', '合并器只改表示、不改 token 数量。'],
  },
  {
    sym: '④',
    name: '自回归坐标 token 累积误差',
    flag: '能部分解释，但缺一半',
    tone: C.orange,
    verdict: '能解释「右边界偏大」，解释不了「左边不动」',
    support: ['框坐标逐个生成：先 x1、y1，最后才是 x2；', 'x2（右边界）是最后一个数，误差逐 token 累积，', '到最后一位最大——能解释「右边界偏大」。'],
    counter: ['但纯累积误差会让左边 x1 也偏，把框往左外扩；', '实测 左 −1、上 −5、下 −4、右 +123：', '只有右边外扩、左边几乎不动——这个「不对称」', '它解释不了，还得回到带方向性的 ① MRoPE / ② 窗口切分。'],
  },
];

/** s09 — four candidate mechanisms for the one-sided drift, each with support and counter-evidence. */
export function MvMech() {
  const [sel, setSel] = useState(0);
  const c = CANDS[sel];

  const ref = useCanvas(
    (ctx) => {
      // four cards
      CANDS.forEach((cd, i) => {
        const x = 36 + i * (332 + 16);
        const on = i === sel;
        card(ctx, x, 22, 332, 122, {
          fill: on ? '#fffdf8' : '#fff',
          stroke: on ? C.blue : C.line,
          radius: 12,
          width: on ? 3 : 1.4,
        });
        text(ctx, cd.sym, x + 18, 62, { size: 26, tone: cd.tone, weight: 700 });
        text(ctx, cd.name, x + 18, 96, { size: 19, tone: C.ink, weight: 700 });
        text(ctx, cd.flag, x + 18, 126, { size: 15, tone: cd.tone, weight: 600 });
      });

      // detail
      card(ctx, 36, 160, 1400, 318, { fill: C.paper, stroke: C.line, radius: 14 });
      text(ctx, `候选 ${c.sym}：${c.name}`, 62, 200, { size: 23, tone: C.ink, weight: 700 });
      text(ctx, c.verdict, 1410, 200, { size: 17, tone: c.tone, align: 'right', weight: 700 });

      // support box
      card(ctx, 62, 218, 694, 214, { fill: '#fff', stroke: C.line, radius: 10 });
      text(ctx, '支持它的理由', 82, 250, { size: 17, tone: C.green, weight: 700 });
      c.support.forEach((l, i) => text(ctx, l, 82, 284 + i * 30, { size: 17, tone: C.ink }));

      // counter box
      card(ctx, 774, 218, 636, 214, { fill: '#fff', stroke: C.line, radius: 10 });
      text(ctx, '反例 / 不足', 794, 250, { size: 17, tone: C.red, weight: 700 });
      c.counter.forEach((l, i) => text(ctx, l, 794, 284 + i * 30, { size: 17, tone: C.ink }));

      text(ctx, '四个候选都是作者的推理判断，不是论文结论；论文全文 0 个消融实验。', 62, 462, { size: 16, tone: C.purple, weight: 600 });
    },
    [sel],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 48px' }}>
        {CANDS.map((cd, i) => (
          <button
            key={cd.sym}
            onClick={() => setSel(i)}
            style={{
              fontSize: 17,
              padding: '5px 16px',
              borderRadius: 17,
              border: `1.5px solid ${sel === i ? C.blue : C.line}`,
              background: sel === i ? C.blue : '#fff',
              color: sel === i ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: sel === i ? 600 : 500,
            }}
          >
            {cd.sym} {cd.name}
          </button>
        ))}
      </div>
    </div>
  );
}
