import React, { useState } from 'react';
import { C, text, card, dot, arrow, line, useCanvas, W, H } from './mv-kit';

const FULL_LAYERS = [7, 15, 23, 31];

/** s02 — cross-window communication: how far a target spans vs where windows can meet. */
export function MvWindow() {
  const [span, setSpan] = useState(2);

  const ref = useCanvas(
    (ctx) => {
      const wx0 = 60;
      const wy = 122;
      const ww = 192;
      const gap = 22;

      // four windows, each an 8x8 patch grid
      for (let i = 0; i < 4; i += 1) {
        const x = wx0 + i * (ww + gap);
        card(ctx, x, wy, ww, 168, { fill: C.paper, stroke: i < span ? C.orange : C.line, radius: 8, width: i < span ? 2.4 : 1.4 });
        for (let g = 1; g < 8; g += 1) {
          line(ctx, x + (ww / 8) * g, wy, x + (ww / 8) * g, wy + 168, 'rgba(104,119,143,0.22)', 1);
          line(ctx, x, wy + (168 / 8) * g, x + ww, wy + (168 / 8) * g, 'rgba(104,119,143,0.22)', 1);
        }
        text(ctx, `窗口 ${i + 1}`, x + ww / 2, wy + 168 + 26, { size: 18, tone: i < span ? C.orange : C.muted, align: 'center', weight: 600 });
      }

      // target spanning `span` windows
      const tx1 = wx0 + 24;
      const tx2 = wx0 + (span - 1) * (ww + gap) + ww - 24;
      const ty = 156;
      const th = 100;
      card(ctx, tx1, ty, tx2 - tx1, th, { fill: 'rgba(240,126,71,0.13)', stroke: C.orange, radius: 8, width: 2.6 });
      text(ctx, `目标横跨 ${span} 个窗口`, (tx1 + tx2) / 2, ty + th / 2 + 1, { size: 20, tone: C.support, align: 'center', baseline: 'middle', weight: 700 });
      // right boundary marker
      line(ctx, tx2, ty - 16, tx2, ty + th + 16, C.red, 4);
      text(ctx, '右边界', tx2 + 10, ty - 22, { size: 18, tone: C.red, weight: 700 });
      // left edge marker
      dot(ctx, tx1, ty + th / 2, 6, C.blue);
      text(ctx, '左边缘', tx1 - 6, ty + th + 30, { size: 16, tone: C.blue, align: 'left' });

      // cross-window merge arrow above the windows (only exists at full-attention layers)
      if (span > 1) {
        arrow(ctx, tx1 + 8, 96, tx2 - 4, 96, C.orange, 3.5, 11);
        text(ctx, '全注意力层（第 7/15/23/31 层）：一次看全图，跨窗合流', (tx1 + tx2) / 2, 82, { size: 17, tone: C.support, align: 'center', weight: 600 });
      } else {
        text(ctx, '只在一个窗口里：窗口内就能看全，不需要跨窗', wx0, 90, { size: 17, tone: C.green, weight: 600 });
      }

      // in-window layers note under windows
      text(ctx, '其余 28 层窗口注意力：每个 patch 只看自己所在 8×8 窗口，跨不过窗口边界', wx0, 356, { size: 18, tone: C.ink2 });
      text(ctx, `每个窗口 = 8×8 patch（112×112 px）；小于窗口的区域不补边（§2.1.1）`, wx0, 388, { size: 16, tone: C.muted });
      // path-length bar
      card(ctx, wx0, 410, 860, 62, { fill: C.faint, stroke: 'transparent', radius: 10 });
      text(ctx, '信息路径：', wx0 + 18, 447, { size: 18, tone: C.muted });
      for (let i = 0; i < span; i += 1) {
        const px = wx0 + 128 + i * 118;
        card(ctx, px, 428, 86, 28, { fill: i === 0 ? C.blueSoft : C.orangeSoft, stroke: i === 0 ? C.blue : C.orange, radius: 14, width: 1.5 });
        text(ctx, i === 0 ? '窗口 1' : `窗口 ${i + 1}`, px + 43, 447, { size: 15, tone: i === 0 ? C.blue : C.support, align: 'center', weight: 600 });
        if (i < span - 1) arrow(ctx, px + 88, 442, px + 114, 442, C.red, 2.4, 7);
      }
      text(ctx, `跨过 ${Math.max(0, span - 1)} 条窗口边界`, wx0 + 128 + span * 118 + 6, 447, { size: 17, tone: C.red, weight: 600 });

      // right panel: layer ladder
      const rx = 966;
      text(ctx, '32 层怎么分工', rx, 56, { size: 22, tone: C.ink, weight: 700 });
      const cw = 50;
      const chh = 24;
      for (let i = 0; i < 32; i += 1) {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const cx = rx + col * (cw + 8);
        const cy = 78 + row * (chh + 8);
        const isFull = FULL_LAYERS.includes(i + 1);
        card(ctx, cx, cy, cw, chh, {
          fill: isFull ? C.orange : C.blueSoft,
          stroke: isFull ? C.support : 'rgba(39,68,110,0.25)',
          radius: 5,
          width: 1.2,
        });
        text(ctx, String(i + 1), cx + cw / 2, cy + chh / 2 + 1, { size: 13, tone: isFull ? '#fff' : C.blue, align: 'center', baseline: 'middle', weight: 600 });
      }
      card(ctx, rx, 220, 16, 16, { fill: C.orange, stroke: C.support, radius: 4 });
      text(ctx, '全注意力层（第 7 / 15 / 23 / 31 层）', rx + 24, 234, { size: 16, tone: C.ink2 });
      card(ctx, rx, 246, 16, 16, { fill: C.blueSoft, stroke: 'rgba(39,68,110,0.25)', radius: 4 });
      text(ctx, '窗口注意力层（其余 28 层）', rx + 24, 260, { size: 16, tone: C.ink2 });

      // right panel: readouts
      text(ctx, `目标横跨 ${span} 个窗口`, rx, 300, { size: 26, tone: span > 1 ? C.orange : C.green, weight: 700 });
      text(ctx, span > 1 ? '最早跨窗合流：第 7 层（全注意力）' : '无需跨窗：窗口内就能看全', rx, 336, { size: 19, tone: C.ink, weight: 600 });
      text(ctx, '跨度只决定路径跨过几个窗口；', rx, 368, { size: 16, tone: C.muted });
      text(ctx, '全注意力层一开，任意窗口一次合流。', rx, 390, { size: 16, tone: C.muted });
      card(ctx, rx, 412, 456, 78, { fill: C.purpleSoft, stroke: 'rgba(124,58,237,0.3)', radius: 10 });
      text(ctx, '对定位的含义（作者推理，非论文结论）：', rx + 14, 438, { size: 16, tone: C.purple, weight: 700 });
      text(ctx, '右边界若落在另一个窗口，得等全注意力层', rx + 14, 462, { size: 16, tone: C.ink2 });
      text(ctx, '才能看到左边缘的像素。', rx + 14, 482, { size: 16, tone: C.ink2 });
    },
    [span],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px' }}>
        <span style={{ fontSize: 20, color: C.ink2 }}>目标横跨几个窗口</span>
        <input type="range" min={1} max={4} step={1} value={span} onChange={(e) => setSpan(Number(e.target.value))} style={{ flex: 1, accentColor: C.orange }} />
        <span style={{ fontSize: 20, color: C.ink, fontWeight: 600, width: 60 }}>{span} 个</span>
      </div>
    </div>
  );
}
