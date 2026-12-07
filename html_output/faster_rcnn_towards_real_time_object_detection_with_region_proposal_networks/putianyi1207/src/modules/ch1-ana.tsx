// ch1-ana 路 类比动画（560×140，无控件，3.6 s 循环）
// 一条小船拖着拖网从左到右刮过整片水域，底部的红色耗时条一路涨满。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, boat, net, footer, label, ripple, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3600;

const FISH: [number, number][] = [
  [104, 92],
  [238, 100],
  [386, 78],
  [316, 58],
  [468, 94],
];

export const Ch1Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    const sweep = ease(clamp(p / 0.88, 0, 1));
    scene(ctx, W, H);

    // 拖网始终挂在船尾，覆盖已经刮过的水域。
    const bx = lerp(86, 470, sweep);
    net(ctx, Math.max(2, bx - 168), 30, bx - 6, 104, 7, 4, P.muted, 0.42);

    FISH.forEach(([fx, fy]) => {
      const caught = fx < bx - 12;
      fish(ctx, fx, fy, 0.85, -1, caught ? '#a3b7a6' : P.fish, caught ? 0.6 : 0.95);
      if (caught) label(ctx, '✓', fx + 4, fy - 9, { color: P.green, size: 11, bold: true });
    });

    ripple(ctx, bx, 26, 26 + 8 * Math.sin(p * 18), P.blue, 0.18);
    boat(ctx, bx, 26, 0.95, P.red);
    label(ctx, '拖网', bx + 22, 30, { size: 11, color: P.red, bold: true });

    footer(ctx, W, H, '旧法：拖网一格一格刮过去', '≈ 2 秒/图', 'red', 0.12 + 0.84 * sweep);
  });
  return <canvas ref={ref} />;
};

export default Ch1Ana;
