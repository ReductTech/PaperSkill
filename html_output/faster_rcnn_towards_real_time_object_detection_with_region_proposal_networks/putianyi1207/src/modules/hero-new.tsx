// hero-new 路 封面右栏（520×140，无控件，2.6 s 循环）
// 本文方法：一只声呐浮标把整片水域一次扫完，候选框同时冒出来；绿色耗时条很短。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, buoy, box, label, ripple, clamp } from './fishKit';

const W = 520;
const H = 140;
const LOOP = 2600;
const BAND = { x: 16, y: 14, w: 488, h: 72 };
const CX = 260;
const CY = 50;

const FISH: [number, number][] = [
  [70, 38],
  [152, 62],
  [250, 34],
  [332, 66],
  [420, 40],
  [470, 64],
];

export const HeroNew: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(39, 68, 110, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(BAND.x, BAND.y, BAND.w, BAND.h);
    ctx.restore();

    FISH.forEach(([fx, fy]) => fish(ctx, fx, fy, 0.7, 1, P.fish, 0.85));

    // 声呐从中心扩散，覆盖到哪里，哪里就当场给出候选框。
    const sweep = clamp(p / 0.62, 0, 1);
    const radius = 12 + 300 * sweep;
    for (let k = 0; k < 3; k += 1) {
      const rr = radius - k * 34;
      if (rr > 4) ripple(ctx, CX, CY, rr, P.green, 0.22 - k * 0.05);
    }
    buoy(ctx, CX, BAND.y + BAND.h + 4, 0.9, P.green);

    FISH.forEach(([fx, fy]) => {
      const d = Math.hypot(fx - CX, (fy - CY) * 1.4);
      if (d < radius) {
        const a = clamp((radius - d) / 26, 0, 1);
        box(ctx, fx - 24, fy - 15, 48, 30, P.green, { width: 1.8, alpha: 0.85 * a });
      }
    });
    label(ctx, '300', CX + 10, CY + 4, { size: 12, color: P.green, bold: true, alpha: clamp((p - 0.55) / 0.2, 0, 1) });

    label(ctx, '本文方法：一次扫完', 16, 104, { size: 11.5, color: P.green, bold: true });
    label(ctx, '198 ms · 300 候选', 504, 104, { size: 11.5, color: P.green, align: 'right', bold: true });

    ctx.fillStyle = 'rgba(39, 68, 110, 0.12)';
    ctx.fillRect(16, 110, 488, 12);
    ctx.fillStyle = P.green;
    ctx.fillRect(16, 110, 488 * 0.16, 12);
  });
  return <canvas ref={ref} />;
};

export default HeroNew;
