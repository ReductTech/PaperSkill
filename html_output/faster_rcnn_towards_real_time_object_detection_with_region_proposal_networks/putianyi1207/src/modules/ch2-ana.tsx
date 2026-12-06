// ch2-ana 路 类比动画（560×140，3.2 s 循环）
// 一只浮标沉下去，从它伸出的两条提线同时拉向「候选框」与「检测器」，
// 表明两个渔夫看的是同一张声呐图（同一份卷积特征）。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, buoy, line, box, footer, label, ripple, rr, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3200;

export const Ch2Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    // 鱼与它身上那份「共享特征」框，只出现一次。
    const fx = 286;
    const fy = 92;
    const feat = clamp((p - 0.12) / 0.2, 0, 1);
    fish(ctx, fx, fy, 1, 1, P.fish, 0.9);

    // 浮标下沉一点点，两条线随之绷紧。
    const drop = 5.5 * Math.sin(clamp(p / 0.4, 0, 1) * Math.PI);
    const by = 24 + drop;
    buoy(ctx, 286, by, 1, P.blue);
    ripple(ctx, 286, 30, 12 + 22 * clamp((p - 0.1) / 0.5, 0, 1), P.blue, 0.16);

    const a = ease(clamp((p - 0.18) / 0.28, 0, 1));
    const b = ease(clamp((p - 0.42) / 0.28, 0, 1));
    const lx = lerp(286, 118, a);
    const ly = lerp(by, 26, a);
    const rx = lerp(286, 454, b);
    const ry = lerp(by, 26, b);
    line(ctx, 286, by - 6, lx, ly, a > 0 ? P.blue : P.grid, 2.2);
    line(ctx, 286, by - 6, rx, ry, b > 0 ? P.green : P.grid, 2.2);

    // 两个「渔夫」的牌子：同一份特征，两处使用。
    const chip = (x: number, text: string, sub: string, color: string, on: number) => {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.65 * on;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const cw = 128;
      const ch = 30;
      const cx = x - cw / 2;
      rr(ctx, cx, 10, cw, ch, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      label(ctx, text, x, 24, { size: 12, color: P.ink, align: 'center', bold: true, alpha: 0.4 + 0.6 * on });
      label(ctx, sub, x, 36, { size: 10, color, align: 'center', alpha: 0.4 + 0.6 * on });
    };
    chip(118, '候选框 RPN', '边际 10 ms', P.blue, a);
    chip(454, '检测器', '整机 198 ms', P.green, b);

    if (feat > 0) {
      box(ctx, fx - 26, fy - 16, 52, 32, P.orange, { width: 2, dash: feat < 0.9, alpha: feat });
      label(ctx, '同一份特征', fx, fy - 22, {
        size: 10.5,
        color: P.orange,
        align: 'center',
        bold: true,
        alpha: feat,
      });
    }

    footer(ctx, W, H, '共享卷积：一份特征，两处使用', '边际 10 ms/图', 'green', 0.16);
  });
  return <canvas ref={ref} />;
};

export default Ch2Ana;
