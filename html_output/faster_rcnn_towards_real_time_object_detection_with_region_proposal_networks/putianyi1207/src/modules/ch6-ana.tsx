// ch6-ana 路 类比动画（560×140，3.8 s 循环）
// 一片水域里钩子太多，收线之后只留下少数几只要认真教的钩。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, hook, box, line, footer, label, clamp, ease } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3800;
const COLS = 13;
const ROWS = 4;
const KEEP = new Set([6, 21, 29, 40, 47]);

export const Ch6Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    const pull = ease(clamp((p - 0.46) / 0.4, 0, 1));
    scene(ctx, W, H);

    // 水面上的一条船帮，所有钩都挂在这条线上。
    line(ctx, 26, 18, 534, 18, 'rgba(39, 68, 110, 0.45)', 2.6);

    let positive = 0;
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const i = r * COLS + c;
        const x = 36 + c * 38;
        const base = 44 + r * 16;
        const kept = KEEP.has(i);
        if (kept) positive += 1;
        const dy = kept ? 0 : -30 * pull;
        const alpha = kept ? 1 : 1 - 0.94 * pull;
        hook(ctx, x, base + dy, 0.62, kept ? P.green : P.hook, alpha);
      }
    }

    if (pull > 0.55) {
      const f = clamp((pull - 0.55) / 0.35, 0, 1);
      box(ctx, 252, 52, 58, 46, P.green, { width: 2, alpha: f * 0.9, dash: true });
      label(ctx, '只剩这一批', 281, 48, {
        size: 11,
        color: P.green,
        align: 'center',
        bold: true,
        alpha: f,
      });
    }

    label(ctx, '约 20000 个锚框', 26, 34, { size: 10.5, color: P.muted });
    label(ctx, '抽样 256（1:1）', 534, 34, { size: 10.5, color: P.blue, align: 'right', bold: true });

    footer(ctx, W, H, '收线：只把该教的钩留下来教', '每图采 256 个', 'blue', 0.22 + 0.62 * pull);
  });
  return <canvas ref={ref} />;
};

export default Ch6Ana;
