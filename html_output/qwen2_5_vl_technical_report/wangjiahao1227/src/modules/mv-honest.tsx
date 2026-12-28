import React, { useState } from 'react';
import { C, text, card, line, useCanvas, W, H } from './mv-kit';

const KNOWN = [
  ['论文机制：MRoPE 分 T/H/W 三个分量（§2.1.3）', '窗口注意力 28 层窗口 + 4 层全注意力（§2.1.1）'],
  ['重跑 1.0 档：真值 [120,150,360,390]', '→ 预测 [119,145,483,386]，右边界 +123px，重跑一致'],
  ['四组对照：大圆三组 +120 / +123 / +127', '→ 换位置方向不变；小圆只 +6px'],
  ['合成评测 12 条：命中 10/12，0 类别错', '→ 2 条位置错，都是右边界外扩 ≈100px'],
];

const UNKNOWN = [
  ['四个候选机制没有严格消融：', 'MRoPE / 窗口 / 合并器 / 自回归，谁是主因？'],
  ['方向性来源分不清：', '是列的从左到右，还是窗口从左到右切？'],
  ['左侧为什么不动、阈值落在哪（60 与 240 之间）？'],
  ['其他尺寸、分辨率、模型版本、更多样本：本篇未覆盖。'],
];

/** s10 — the honest ending: what is known (measured), what is still unknown, and the cheapest next test. */
export function MvHonest() {
  const [view, setView] = useState<'both' | 'known' | 'unknown'>('both');
  const showK = view !== 'unknown';
  const showU = view !== 'known';

  const ref = useCanvas(
    (ctx) => {
      const topH = showU ? 336 : 464;

      // center divider when both columns are visible
      if (showK && showU) line(ctx, 738, 18, 738, topH + 8, C.line, 2, [8, 6]);

      if (showK) {
        const kw = showU ? 696 : 1412;
        card(ctx, 30, 16, kw, topH, { fill: C.paper, stroke: showU ? C.line : C.green, radius: 14, width: showU ? 1.5 : 2 });
        text(ctx, '已知：有实证', 58, 56, { size: 24, tone: C.green, weight: 700 });
        text(ctx, '论文原文 + 作者实测', 30 + kw - 24, 56, { size: 15, tone: C.muted, align: 'right' });
        const step = showU ? 60 : 84;
        let y = 92;
        KNOWN.forEach(([l1, l2], i) => {
          text(ctx, `${i + 1}`, 58, y, { size: 17, tone: C.green, weight: 700 });
          text(ctx, l1, 82, y, { size: 17, tone: C.ink, weight: 600 });
          text(ctx, l2, 82, y + 26, { size: 17, tone: C.ink2 });
          y += step;
        });
        text(ctx, '（第 2–4 条为作者实测，非论文数据）', 58, 16 + topH - 16, { size: 15, tone: C.purple, weight: 600 });
      }

      if (showU) {
        const ux = showK ? 756 : 30;
        const uw = showK ? 686 : 1412;
        card(ctx, ux, 16, uw, topH, { fill: '#fff', stroke: showK ? C.line : C.blue, radius: 14, width: showK ? 1.5 : 2, dash: [9, 6] });
        text(ctx, '未知：待验证', ux + 28, 56, { size: 24, tone: C.blue, weight: 700 });
        text(ctx, '没有消融，不能当定论', ux + uw - 24, 56, { size: 15, tone: C.muted, align: 'right' });
        const ys = [90, 158, 226, 268];
        UNKNOWN.forEach((arr, i) => {
          const y = ys[i];
          text(ctx, `${i + 1}`, ux + 28, y, { size: 17, tone: C.blue, weight: 700 });
          arr.forEach((l, k) => text(ctx, l, ux + 52, y + k * 26, { size: 17, tone: C.ink2, weight: k === 0 ? 600 : 500 }));
        });
        // the closing statement inside the unknown card
        card(ctx, ux + 22, 294, uw - 44, 42, { fill: C.blueSoft, stroke: 'rgba(39,68,110,0.3)', radius: 9 });
        text(ctx, '所以：右边界方向性外扩是「最合理解释」，不是定论。', ux + 40, 321, { size: 18, tone: C.blue, weight: 700 });

        // cheapest next test, full-width strip at the bottom
        card(ctx, 30, 358, 1412, 124, { fill: C.blueSoft, stroke: 'rgba(39,68,110,0.4)', radius: 12, width: 1.6, dash: [8, 5] });
        text(ctx, '成本最低的下一步验证（不用跑新模型）', 54, 386, { size: 18, tone: C.blue, weight: 700 });
        text(ctx, '画一张「目标放在正中央、左右对称」的图（圆心对齐图像中线），看右漂还出不出现在右侧：', 54, 414, { size: 16, tone: C.ink });
        text(ctx, '· 右漂消失 → 方向性编码 / 窗口从左到右切分导致（候选 ① 或 ②）', 54, 440, { size: 16, tone: C.green, weight: 600 });
        text(ctx, '· 右漂仍在 → 目标尺寸本身导致，跟位置方向无关', 812, 440, { size: 16, tone: C.orange, weight: 600 });
        text(ctx, '只需在现有对照实验框架里再加一个「居中大目标」用例。', 54, 466, { size: 15, tone: C.muted });
      }
    },
    [view],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px' }}>
        {([
          ['both', '已知 / 未知并置'],
          ['known', '只看已知（实证）'],
          ['unknown', '只看未知（待验证）'],
        ] as Array<['both' | 'known' | 'unknown', string]>).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setView(k)}
            style={{
              fontSize: 18,
              padding: '5px 18px',
              borderRadius: 17,
              border: `1.5px solid ${view === k ? C.blue : C.line}`,
              background: view === k ? C.blue : '#fff',
              color: view === k ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: view === k ? 600 : 500,
            }}
          >
            {label}
          </button>
        ))}
        <span style={{ fontSize: 17, color: C.muted, marginLeft: 8 }}>把边界画清楚：哪些量过，哪些还没验</span>
      </div>
    </div>
  );
}
