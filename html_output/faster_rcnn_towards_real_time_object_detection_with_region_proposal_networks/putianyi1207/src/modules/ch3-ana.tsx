// ch3-ana 路 类比动画（560×140，3.6 s 循环）
// 把水面划成一格一格，浮标每跳一格就是往前走 16 像素；右侧放大镜显示
// 「一格」在原图上对应多大一块水域。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, buoy, line, footer, label, ripple, rr, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3600;
const X0 = 12;
const Y0 = 22;
const CW = 61;
const CH = 28;
const COLS = 6;
const ROWS = 3;
const CELLS = 12;
const HOP = LOOP / CELLS;

const cellX = (i: number) => X0 + (i % COLS) * CW;
const cellY = (i: number) => Y0 + (Math.floor(i / COLS) % ROWS) * CH;

export const Ch3Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    // 粗格：一格 = 16 像素的步幅。
    ctx.save();
    ctx.strokeStyle = 'rgba(39, 68, 110, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let c = 0; c <= COLS; c += 1) {
      ctx.moveTo(X0 + c * CW + 0.5, Y0);
      ctx.lineTo(X0 + c * CW + 0.5, Y0 + ROWS * CH);
    }
    for (let r = 0; r <= ROWS; r += 1) {
      ctx.moveTo(X0, Y0 + r * CH + 0.5);
      ctx.lineTo(X0 + COLS * CW, Y0 + r * CH + 0.5);
    }
    ctx.stroke();
    ctx.restore();

    const slot = clamp(p / 0.9, 0, 1) * (CELLS - 1);
    const i = Math.min(CELLS - 2, Math.floor(slot));
    const f = ease(clamp(slot - i, 0, 1));
    const cx = lerp(cellX(i) + CW / 2, cellX(i + 1) + CW / 2, f);
    const cy = lerp(cellY(i) + CH / 2, cellY(i + 1) + CH / 2, f);
    const hi = f > 0.5 ? i + 1 : i;

    ctx.fillStyle = 'rgba(39, 68, 110, 0.1)';
    ctx.fillRect(cellX(hi), cellY(hi), CW, CH);
    ctx.strokeStyle = P.blue;
    ctx.lineWidth = 2;
    ctx.strokeRect(cellX(hi) + 1, cellY(hi) + 1, CW - 2, CH - 2);

    buoy(ctx, cx, cy, 0.92, P.blue);
    ripple(ctx, cx, cy, 10 + 14 * (slot - Math.floor(slot)), P.blue, 0.22);

    // 放大镜：这一格在原图上对应的那 16×16 块。
    const mx = 400;
    const my = 22;
    const mw = 146;
    const mh = 84;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = 'rgba(39, 68, 110, 0.24)';
    ctx.lineWidth = 1.4;
    rr(ctx, mx, my, mw, mh, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    line(ctx, cellX(hi) + CW, cellY(hi) + CH / 2, mx, my + 34, 'rgba(39, 68, 110, 0.3)', 1, [4, 4]);

    ctx.save();
    ctx.strokeStyle = P.blue;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(mx + 27, my + 14, 40, 40);
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = P.orange;
    ctx.beginPath();
    ctx.moveTo(mx + 47, my + 14);
    ctx.lineTo(mx + 47, my + 54);
    ctx.moveTo(mx + 27, my + 34);
    ctx.lineTo(mx + 67, my + 34);
    ctx.stroke();
    ctx.restore();
    label(ctx, '16', mx + 71, my + 34, { size: 11, color: P.orange, bold: true });
    label(ctx, '一格 = 16 px', mx + 12, my + 70, { size: 11, color: P.ink, bold: true });
    label(ctx, '原图约 10 px', mx + 12, my + 82, { size: 10, color: P.muted });

    footer(ctx, W, H, '水面划格：一格就是一步', '步幅 16 · 感受野 228', 'blue', 0.1 + 0.82 * p);
  });
  return <canvas ref={ref} />;
};

export default Ch3Ana;
