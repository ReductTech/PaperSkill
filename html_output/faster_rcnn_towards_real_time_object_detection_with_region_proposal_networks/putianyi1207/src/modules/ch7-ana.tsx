// ch7-ana 路 类比动画（560×140，3.8 s 循环）
// 一根竹竿挑着两笔账：左边记「有没有鱼」，右边记「偏了多少」，
// λ 把两边的分量配平，竿子最终回到水平。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, hook, line, footer, label, rr, clamp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 3800;
const PX = 280;
const PY = 44;
const HALF = 128;

export const Ch7Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    // 摆幅随循环衰减，最后停在水平位置。
    const decay = Math.pow(1 - clamp(p, 0, 1), 1.15);
    const th = 0.16 * Math.cos(p * Math.PI * 4.2) * decay;
    const lx = PX - HALF * Math.cos(th);
    const ly = PY - HALF * Math.sin(th);
    const rx = PX + HALF * Math.cos(th);
    const ry = PY + HALF * Math.sin(th);

    // 竹竿与支点
    line(ctx, lx, ly, rx, ry, P.orange, 4);
    ctx.fillStyle = P.purple;
    ctx.beginPath();
    ctx.moveTo(PX, PY - 16);
    ctx.lineTo(PX - 11, PY + 10);
    ctx.lineTo(PX + 11, PY + 10);
    ctx.closePath();
    ctx.fill();
    label(ctx, 'λ = 10', PX, PY + 26, { size: 11, color: P.purple, align: 'center', bold: true });

    // 两端各吊一只盘：左盘放鱼，右盘放钩。
    line(ctx, lx, ly, lx, ly + 20, 'rgba(39, 68, 110, 0.5)', 1.6);
    line(ctx, rx, ry, rx, ry + 20, 'rgba(39, 68, 110, 0.5)', 1.6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = 'rgba(39, 68, 110, 0.35)';
    ctx.lineWidth = 1.6;
    rr(ctx, lx - 30, ly + 20, 60, 7, 3.5);
    ctx.fill();
    ctx.stroke();
    rr(ctx, rx - 30, ry + 20, 60, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    fish(ctx, lx, ly + 12, 0.62, 1, P.fish, 0.95);
    hook(ctx, rx, ry + 24, 0.62, P.blue);
    label(ctx, '有没有鱼', lx, ly + 42, { size: 10.5, color: P.ink, align: 'center' });
    label(ctx, '偏了多少', rx, ry + 42, { size: 10.5, color: P.ink, align: 'center' });

    footer(ctx, W, H, '两笔账：有没有鱼 / 偏了多少', '先各自归一化，再配平', 'purple', 0.3 + 0.4 * (1 - Math.abs(th) / 0.16));
  });
  return <canvas ref={ref} />;
};

export default Ch7Ana;
