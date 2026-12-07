// ch4-ana：类比动画（560×200，3.6 s 循环）
// 同一格同时垂下 9 只钩：3 种大小 × 3 种宽窄，其中正好合适的那只钩住了鱼。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, buoy, hook, box, line, footer, label, ripple, clamp, ease } from './fishKit';

const W = 560;
const H = 200;
const LOOP = 3600;
const ROD_Y = 46;
const XS = [172, 202, 232, 262, 292, 322, 352, 382, 412];
const SIZES = [0.85, 1.08, 1.34];

export const Ch4Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    fish(ctx, 292, 146, 1.35, 1, P.fish, 0.92);
    buoy(ctx, 292, ROD_Y - 8, 1, P.blue);
    line(ctx, 166, ROD_Y, 418, ROD_Y, 'rgba(39, 68, 110, 0.5)', 2.4);
    ripple(ctx, 292, 150, 18 + 10 * Math.sin(p * 12), P.blue, 0.12);

    const lower = ease(clamp((p - 0.08) / 0.52, 0, 1));
    const focus = clamp((p - 0.62) / 0.22, 0, 1);

    XS.forEach((x, i) => {
      const s = SIZES[i % 3];
      const reach = i === 4 ? 58 : 16;
      const dy = reach * lower;
      const tip = 56 + dy;
      const dim = i === 4 ? 0 : 0.55 * focus;
      hook(ctx, x, tip, s, i === 4 ? P.orange : P.hook, 1 - dim);
    });

    if (focus > 0) {
      box(ctx, 262, 118, 60, 46, P.green, { width: 2.4, alpha: focus, dash: focus < 0.8 });
      label(ctx, '这只正好', 334, 142, {
        size: 11,
        color: P.green,
        bold: true,
        alpha: focus,
      });
    }

    footer(ctx, W, H, '同一格垂下 9 只大小不同的钩', '3 尺度 × 3 宽高比 = 9 锚框', 'orange', 0.14 + 0.8 * lower);
  });
  return <canvas ref={ref} />;
};

export default Ch4Ana;
