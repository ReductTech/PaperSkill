import React, { useState } from 'react';
import { C, text, card, box, useCanvas, W, H } from './mv-kit';

const GROUPS = [
  { name: '大圆偏右', gt: [120, 150, 360, 390], d: 240, delta: 123, note: '重跑 1.0 档：完整预测框 [119,145,483,386]' },
  { name: '大圆居中', gt: [200, 150, 440, 390], d: 240, delta: 127, note: '仅报告右边界差值；其余三边按真值绘示' },
  { name: '大圆偏左', gt: [20, 150, 260, 390], d: 240, delta: 120, note: '仅报告右边界差值；其余三边按真值绘示' },
  { name: '小圆居中', gt: [270, 270, 330, 330], d: 60, delta: 6, note: '仅报告右边界差值；其余三边按真值绘示' },
];

/** s05 — four controlled groups: size vs position, all on an 800x600 test image. */
export function MvFour() {
  const [sel, setSel] = useState(0);

  const ref = useCanvas(
    (ctx) => {
      const pw = 336;
      const gap = 16;
      const x0 = 36;
      const iw = 320;
      const s = iw / 800;

      GROUPS.forEach((g, i) => {
        const x = x0 + i * (pw + gap);
        const active = i === sel;
        card(ctx, x, 22, pw, 384, {
          fill: active ? '#fffdf8' : '#fff',
          stroke: active ? C.blue : C.line,
          radius: 12,
          width: active ? 3 : 1.4,
        });
        text(ctx, g.name, x + 16, 56, { size: 20, tone: active ? C.blue : C.ink, weight: 700 });
        text(ctx, `直径 ${g.d}px`, x + pw - 16, 56, { size: 16, tone: C.muted, align: 'right' });

        // image
        const ix = x + 8;
        const iy = 70;
        const ih = 240;
        card(ctx, ix, iy, iw, ih, { fill: '#fbfbf9', stroke: C.line, radius: 6, width: 1.2 });
        // red circle
        const [gx1, gy1, gx2, gy2] = g.gt;
        const cx = ix + ((gx1 + gx2) / 2) * s;
        const cy = iy + ((gy1 + gy2) / 2) * s;
        ctx.save();
        ctx.fillStyle = 'rgba(196,63,82,0.8)';
        ctx.beginPath();
        ctx.arc(cx, cy, (g.d / 2) * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // GT box
        box(ctx, ix + gx1 * s, iy + gy1 * s, (gx2 - gx1) * s, (gy2 - gy1) * s, {
          tone: C.green,
          width: 2,
          dash: [6, 4],
        });
        // predicted: right edge = GT right + delta
        box(ctx, ix + gx1 * s, iy + gy1 * s, (gx2 - gx1 + g.delta) * s, (gy2 - gy1) * s, {
          tone: active ? C.red : 'rgba(196,63,82,0.6)',
          width: active ? 2.8 : 1.8,
        });
        if (active) {
          // extra band
          ctx.save();
          ctx.fillStyle = 'rgba(196,63,82,0.18)';
          ctx.fillRect(ix + gx2 * s, iy + gy1 * s, g.delta * s, (gy2 - gy1) * s);
          ctx.restore();
        }

        // delta readout
        text(ctx, `+${g.delta} px`, x + 16, 348, { size: 30, tone: C.red, weight: 700 });
        text(ctx, `右边界 ${gx2} → ${gx2 + g.delta}`, x + 150, 346, { size: 15, tone: C.ink2 });
        // error bar
        card(ctx, x + 16, 364, 304, 12, { fill: C.faint, stroke: 'transparent', radius: 6 });
        card(ctx, x + 16, 364, Math.max(6, (g.delta / 130) * 304), 12, { fill: active ? C.red : 'rgba(196,63,82,0.7)', stroke: 'transparent', radius: 6 });
        text(ctx, '0', x + 16, 392, { size: 13, tone: C.muted });
        text(ctx, '右边界外扩（px）', x + 170, 392, { size: 13, tone: C.muted, align: 'center' });
      });

      // bottom note strip
      card(ctx, 36, 422, 1400, 62, { fill: C.paper, stroke: C.line, radius: 10 });
      text(ctx, `${GROUPS[sel].name}：${GROUPS[sel].note}`, 56, 460, { size: 19, tone: C.ink, weight: 600 });
      text(ctx, '虚线 = 真值框　实线 = 预测框　（作者实测，非论文数据）', 1418, 460, { size: 15, tone: C.muted, align: 'right' });
    },
    [sel],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px' }}>
        {GROUPS.map((g, i) => (
          <button
            key={g.name}
            onClick={() => setSel(i)}
            style={{
              fontSize: 19,
              padding: '6px 20px',
              borderRadius: 18,
              border: `1.5px solid ${sel === i ? C.blue : C.line}`,
              background: sel === i ? C.blue : '#fff',
              color: sel === i ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: sel === i ? 600 : 500,
            }}
          >
            {g.name}
          </button>
        ))}
        <span style={{ fontSize: 17, color: C.muted, marginLeft: 8 }}>同一张 800×600 测试图，只换圆的位置或直径</span>
      </div>
    </div>
  );
}
