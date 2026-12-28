import React, { useState } from 'react';
import { C, text, card, dot, line, useCanvas, W, H } from './mv-kit';

const AX0 = 130;
const AX1 = 1330;
const XMAX = 140;
const sx = (v: number) => AX0 + (v / XMAX) * (AX1 - AX0);

/** s08 — overlay both batches on one right-edge-error axis: same direction, same pathology. */
export function MvSameBug() {
  const [view, setView] = useState<'both' | 'ctrl' | 'eval'>('both');
  const showCtrl = view !== 'eval';
  const showEval = view !== 'ctrl';

  const ref = useCanvas(
    (ctx) => {
      text(ctx, '把两批数据放到同一把尺子上', 48, 50, { size: 22, tone: C.ink, weight: 700 });
      text(ctx, '横轴：右边界相对真值的偏差（px）', 48, 80, { size: 16, tone: C.muted });

      // axis
      line(ctx, AX0, 256, AX1, 256, C.muted, 2);
      for (let v = 0; v <= XMAX; v += 20) {
        const x = sx(v);
        line(ctx, x, 256, x, 264, C.muted, 2);
        text(ctx, String(v), x, 286, { size: 15, tone: C.muted, align: 'center' });
      }
      line(ctx, sx(0), 86, sx(0), 300, 'rgba(104,119,143,0.45)', 1.5, [5, 5]);
      text(ctx, '不偏', sx(0) + 8, 102, { size: 15, tone: C.muted });
      text(ctx, '右边界外扩 →', AX1, 304, { size: 16, tone: C.red, align: 'right', weight: 600 });

      // Row A: control experiment
      if (showCtrl) {
        text(ctx, '对照实验（4 组）', 48, 148, { size: 18, tone: C.ink, weight: 600 });
        const bigs: Array<[number, number]> = [
          [120, 140],
          [123, 148],
          [127, 156],
        ];
        bigs.forEach(([v, y]) => {
          dot(ctx, sx(v), y, 8, C.blue, '#fff');
        });
        text(ctx, '三个大圆：+120 / +123 / +127', sx(120) - 122, 106, { size: 17, tone: C.blue, weight: 700, align: 'right' });
        line(ctx, sx(120) - 112, 112, sx(120) - 10, 138, 'rgba(39,68,110,0.5)', 1.2);
        // small circle
        dot(ctx, sx(6), 176, 9, C.green, '#fff');
        text(ctx, '小圆 +6', sx(6) + 16, 174, { size: 15, tone: C.green, weight: 600 });
      }

      // Row B: synthetic eval errors
      if (showEval) {
        const yb = showCtrl ? 222 : 168;
        text(ctx, '合成评测 2 条位置错', 48, yb + 2, { size: 18, tone: C.ink, weight: 600 });
        dot(ctx, sx(100) - 6, yb - 8, 9, C.red, '#fff');
        dot(ctx, sx(100) + 6, yb + 8, 9, C.red, '#fff');
        text(ctx, '错例 A、B：≈ +100（两条都外扩）', sx(100) + 24, yb + 2, { size: 17, tone: C.red, weight: 700 });
      }

      // insight card
      card(ctx, 48, 318, 1376, 158, { fill: C.paper, stroke: C.line, radius: 12 });
      text(ctx, '方向一致：两批数据只往右偏，没有一条往左偏', 72, 356, { size: 21, tone: C.red, weight: 700 });
      text(ctx, '• 对照实验：大圆 +120 ~ +127 px，小圆只 +6 px；换位置不改变方向。', 72, 396, { size: 18, tone: C.ink });
      text(ctx, '• 合成评测：2 条位置错都是右边界外扩 ≈ +100 px，类别 0 错。', 72, 428, { size: 18, tone: C.ink });
      text(ctx, '• 样本很少（4 组对照 + 2 条错例），不能当统计分布；只能说明「右边界外扩」在两种场景里方向一致。', 72, 460, { size: 16, tone: C.muted });
      text(ctx, '作者实测，非论文数据', 1404, 356, { size: 15, tone: C.purple, align: 'right', weight: 600 });
      text(ctx, '同一个病根？', 1404, 396, { size: 18, tone: C.purple, align: 'right', weight: 700 });
    },
    [view],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px' }}>
        {([
          ['ctrl', '只看对照实验'],
          ['eval', '只看合成评测'],
          ['both', '两批并置'],
        ] as Array<['ctrl' | 'eval' | 'both', string]>).map(([k, label]) => (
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
        <span style={{ fontSize: 17, color: C.muted, marginLeft: 8 }}>看「右边界偏大」这个方向是否一致</span>
      </div>
    </div>
  );
}
