// ch8-ana 路 类比动画（560×140，3.8 s 循环）
// 三只浮标的提线同时挂住同一条鱼，按分数只留一条记录，另外两条收回去。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, buoy, line, box, footer, label, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3800;
const BUOYS = [
  { x: 148, score: 0.92 },
  { x: 292, score: 0.88 },
  { x: 436, score: 0.71 },
];

export const Ch8Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);
    const fishX = 292;
    const fishY = 90;
    fish(ctx, fishX, fishY, 1.05, 1, P.fish, 0.95);

    const drop = ease(clamp(p / 0.25, 0, 1));
    const cut = ease(clamp((p - 0.5) / 0.32, 0, 1));

    BUOYS.forEach((b, i) => {
      const keep = i === 0;
      const retract = keep ? 0 : cut;
      const by = lerp(24, 34, drop);
      buoy(ctx, b.x, by, 0.95, keep ? P.green : P.blue, 1 - 0.35 * retract);
      line(
        ctx,
        b.x,
        by + 6,
        lerp(b.x, fishX, 1 - retract),
        lerp(by + 6, fishY - 8, 1 - retract),
        keep ? P.green : P.blue,
        1.8
      );
      const w = 54 + i * 3;
      const h = 34 + i * 2;
      box(ctx, fishX - w / 2 + (i - 1) * 3, fishY - h / 2 + (i - 1) * 2, w, h, keep ? P.green : P.blue, {
        width: keep ? 2.6 : 1.8,
        dash: !keep,
        alpha: keep ? 0.95 : 0.7 * (1 - 0.75 * retract),
      });
      label(ctx, b.score.toFixed(2), b.x, 18, {
        size: 10.5,
        color: keep ? P.green : P.muted,
        align: 'center',
        bold: keep,
      });
    });

    if (cut > 0.6) {
      const f = clamp((cut - 0.6) / 0.4, 0, 1);
      label(ctx, '✓ 只留这一条', 292, 58, {
        size: 11.5,
        color: P.green,
        align: 'center',
        bold: true,
        alpha: f,
      });
    }

    footer(ctx, W, H, '同一条鱼只留一条记录', '3 条重叠 → 留 1 条', 'green', 1 - 0.55 * cut);
  });
  return <canvas ref={ref} />;
};

export default Ch8Ana;
