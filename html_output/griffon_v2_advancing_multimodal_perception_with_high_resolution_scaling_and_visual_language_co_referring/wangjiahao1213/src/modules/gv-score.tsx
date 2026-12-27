import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 500;

export function GvScore() {
  const [pl, setPl] = useState(0.9);
  const [pc, setPc] = useState(0.35);
  const geo = Math.sqrt(pl * pc);
  const ari = (pl + pc) / 2;

  const ref = useCanvas(
    (ctx) => {
      // ---------------- left: where the score comes from
      card(ctx, 40, 4, 660, 476, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '公式：两项各自连乘，再开方', 64, 44, { size: 22, tone: C.muted });

      text(ctx, 'score = √( p_label × p_loc )', 64, 122, { size: 34, tone: C.ink, weight: 700 });
      text(ctx, 'q = 0.5', 64, 154, { size: 20, tone: C.muted });

      card(ctx, 64, 176, 612, 122, { fill: C.faint, stroke: 'transparent', radius: 8 });
      text(ctx, 'p_label = 标签那几个 token 的概率连乘', 84, 210, { size: 20, tone: C.ink2 });
      text(ctx, 'p_loc = 四个坐标 token 的概率连乘', 84, 240, { size: 20, tone: C.ink2 });
      text(ctx, 'q = 0.5：两项相乘再开方，就是几何平均', 84, 274, { size: 20, tone: C.green, weight: 600 });

      wrap(ctx, '两个连乘长度不一样（标签若干 token、坐标固定四个），分数不是校准概率，只用来排序。', 590, 20, 500)
        .slice(0, 3)
        .forEach((ln, i) => text(ctx, ln, 64, 322 + i * 25, { size: 20, tone: C.orange }));
      text(ctx, 'Griffon v1 §3.4 提出这套免训练打分。', 64, 384, { size: 18, tone: C.muted });
      text(ctx, 'v2 §4.2 只有一句 following [53]，直接沿用。', 64, 406, { size: 18, tone: C.muted });
      text(ctx, 'v1 的消融里，加上它检测 mAP +2.3（v1 Table 5）。', 64, 432, { size: 18, tone: C.muted });
      text(ctx, '注意：v2 没有自己的打分消融，这里借的是 v1 的证据。', 64, 458, {
        size: 18,
        tone: C.red,
      });

      // ---------------- right: what the combination does
      card(ctx, 724, 4, 708, 476, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '两项分数怎么合，结果差很多', 748, 44, { size: 22, tone: C.muted });

      text(ctx, geo.toFixed(3), 748, 132, { size: 64, tone: geo > 0.6 ? C.green : C.orange, weight: 700 });
      text(ctx, '几何平均（论文用的）', 946, 112, { size: 21, tone: C.ink2 });
      text(ctx, `算术平均 ${ari.toFixed(3)}`, 946, 146, { size: 21, tone: C.muted });

      const bar = (x: number, y: number, v: number, tone: string, label: string) => {
        text(ctx, label, x, y, { size: 20, tone: C.ink2 });
        ctx.save();
        ctx.fillStyle = 'rgba(104,119,143,0.12)';
        ctx.fillRect(x + 92, y - 16, 400, 20);
        ctx.fillStyle = tone;
        ctx.fillRect(x + 92, y - 16, Math.max(6, 400 * v), 20);
        ctx.restore();
        text(ctx, v.toFixed(2), x + 504, y, { size: 21, tone, weight: 600 });
      };
      bar(748, 214, pl, C.green, '标签分');
      bar(748, 254, pc, C.purple, '定位分');

      card(ctx, 748, 288, 660, 168, { fill: C.faint, stroke: 'transparent', radius: 10 });
      text(ctx, '为什么不用算术平均', 768, 320, { size: 21, tone: C.ink, weight: 600 });
      const lines = [
        '一项 0.90、一项 0.35：算术给 0.63，几何只给 0.56。',
        '差得越悬殊，几何平均掉得越狠——这正好挡住“类别念得很顺、位置却糊”的框。',
      ];
      let ty = 352;
      lines.forEach((ln) => {
        wrap(ctx, ln, 620, 20, 500)
          .slice(0, 3)
          .forEach((t) => {
            text(ctx, t, 768, ty, { size: 20, tone: C.ink2 });
            ty += 26;
          });
      });
    },
    [pl, pc],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px' }}>
        <span style={{ fontSize: 22, color: C.ink2, minWidth: 76 }}>标签分</span>
        <input
          type="range"
          min={0.3}
          max={1}
          step={0.01}
          value={pl}
          onChange={(e) => setPl(Number(e.target.value))}
          style={{ width: 340, accentColor: C.green }}
        />
        <span style={{ fontSize: 22, color: C.green, fontWeight: 600, minWidth: 56 }}>{pl.toFixed(2)}</span>
        <span style={{ fontSize: 22, color: C.ink2, minWidth: 76 }}>定位分</span>
        <input
          type="range"
          min={0.3}
          max={1}
          step={0.01}
          value={pc}
          onChange={(e) => setPc(Number(e.target.value))}
          style={{ width: 340, accentColor: C.purple }}
        />
        <span style={{ fontSize: 22, color: C.purple, fontWeight: 600, minWidth: 56 }}>{pc.toFixed(2)}</span>
      </div>
    </div>
  );
}
