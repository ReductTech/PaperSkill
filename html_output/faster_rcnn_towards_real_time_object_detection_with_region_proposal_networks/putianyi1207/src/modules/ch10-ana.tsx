// ch10-ana 路 类比动画（560×140，4.0 s 循环）
// 同一条起跑线：老办法拖着网慢慢挪，新办法先扫一遍再只抄少数几条，先到岸边。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, boat, line, footer, label, ripple, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 4000;
const START = 40;
const FINISH = 470;

export const Ch10Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    // 终点线
    line(ctx, FINISH, 14, FINISH, 108, 'rgba(39, 68, 110, 0.4)', 1.6, [6, 5]);
    ctx.fillStyle = P.orange;
    ctx.beginPath();
    ctx.moveTo(FINISH, 14);
    ctx.lineTo(FINISH + 26, 20);
    ctx.lineTo(FINISH, 26);
    ctx.closePath();
    ctx.fill();
    label(ctx, '终点', FINISH + 4, 38, { size: 10, color: P.orange });

    fish(ctx, 300, 70, 0.65, 1, P.fish, 0.4);

    const oldX = lerp(START, FINISH, clamp(p / 0.97, 0, 1));
    const newX = lerp(START, FINISH, ease(clamp(p / 0.4, 0, 1)));

    // 上道：旧办法（拖网）
    line(ctx, START, 46, FINISH, 46, 'rgba(39, 68, 110, 0.12)', 1);
    boat(ctx, oldX, 46, 0.9, P.red);
    label(ctx, '1830 ms', oldX - 4, 32, { size: 10.5, color: P.red, align: 'center', bold: true });

    // 下道：共享卷积 + 声呐扫一遍
    line(ctx, START, 92, FINISH, 92, 'rgba(39, 68, 110, 0.12)', 1);
    ripple(ctx, newX, 92, 8 + 20 * clamp((p - 0.35) / 0.5, 0, 1), P.green, 0.18);
    boat(ctx, newX, 92, 0.9, P.green);
    label(ctx, '198 ms', newX - 4, 78, { size: 10.5, color: P.green, align: 'center', bold: true });

    footer(ctx, W, H, '同一条起跑线：候选框不再拖后腿', '198 ms · 约 5 fps', 'green', 0.16 + 0.5 * ease(clamp(p / 0.4, 0, 1)));
  });
  return <canvas ref={ref} />;
};

export default Ch10Ana;
