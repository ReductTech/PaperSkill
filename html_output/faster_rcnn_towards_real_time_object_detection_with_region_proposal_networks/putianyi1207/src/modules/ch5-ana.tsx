// ch5-ana 路 类比动画（560×140，3.4 s 循环）
// 钩先落在原处，然后提线把它往右下挪一点、再放大一点，正好套住鱼。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, buoy, hook, box, line, footer, label, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3400;

export const Ch5Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    const a = ease(clamp((p - 0.12) / 0.62, 0, 1));
    scene(ctx, W, H);

    fish(ctx, 344, 96, 1.05, 1, P.fish, 0.92);

    // 原来的锚框位置：虚线留在原地当参照。
    box(ctx, 130, 78, 40, 28, P.blue, { dash: true, width: 1.6, alpha: 0.5 });
    label(ctx, '原锚框', 150, 74, { size: 10, color: P.blue, align: 'center', alpha: 0.7 });

    const hx = lerp(150, 330, a);
    const hy = lerp(92, 100, a);
    const s = lerp(1, 1.3, a);

    buoy(ctx, 150, 26, 1, P.blue);
    line(ctx, 150, 32, hx, hy - 22 * s, P.blue, 2);
    hook(ctx, hx, hy, s, a > 0.5 ? P.orange : P.blue);

    if (a > 0.04) {
      line(ctx, 170, 92, hx - 16, hy - 2, P.orange, 1.4, [5, 4]);
      label(ctx, '+Δx, +Δy', (170 + hx) / 2 + 8, 80, { size: 10.5, color: P.orange, bold: true });
      label(ctx, `×${(1 + 0.3 * a).toFixed(2)}`, hx + 22, hy - 30 * s, { size: 10.5, color: P.orange });
    }

    if (a > 0.82) {
      const f = (a - 0.82) / 0.18;
      box(ctx, 312, 72, 64, 36, P.green, { width: 2.4, alpha: f, dash: f < 0.6 });
    }

    footer(ctx, W, H, '提线：往右下挪一点，再放大', '4 个数：Δx Δy ×w ×h', 'orange', 0.1 + 0.82 * a);
  });
  return <canvas ref={ref} />;
};

export default Ch5Ana;
