import React, { useEffect, useRef } from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, drawBox, drawFlag, drawItem, drawNote, drawStall, easeOut, setupCanvas } from './gd-kit';

const W = 560;
const H = 352;

const ITEMS: [Parameters<typeof drawItem>[1], number, number, number][] = [
  ['cup', 84, 288, 0.74],
  ['radio', 172, 284, 0.7],
  ['slipper', 250, 296, 0.7],
  ['lamp', 330, 280, 0.66],
  ['frame', 406, 284, 0.62],
  ['plant', 478, 278, 0.55],
];

/** 封面右栏：同一张桌，词流进去，候选被挑出，最后收到那只杯子。 */
export function GdHeroMethod() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { progress } = useCoverPlayback();

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    drawStall(ctx, W, H, { lampX: 76 });

    const t = progress;
    const picked = t > 0.68;
    ITEMS.forEach(([k, x, y, s]) => {
      drawItem(ctx, k, x, y, s, {
        dim: picked && k !== 'cup',
        glow: k === 'cup' && t > 0.2 ? 'rgba(47,143,91,0.5)' : undefined,
      });
    });

    // 纸条：右上，与左栏同位置
    drawNote(ctx, 296, 8, 208, 118, ['装热水的', '有把儿的', '蓝的'], { title: '买家的话', size: 15 });

    // 词流：从纸条底部流向杯子附近，避开纸条文字
    for (let i = 0; i < 3; i += 1) {
      const t0 = 0.16 + i * 0.08;
      const k = Math.max(0, Math.min(1, (t - t0) / 0.24));
      if (k <= 0) continue;
      const sx = 330 + i * 26;
      const sy = 112;
      const ex = 108;
      const ey = 250;
      ctx.save();
      ctx.strokeStyle = `rgba(217,116,48,${0.2 + 0.5 * k})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) / 2, 150, ex, ey);
      ctx.stroke();
      ctx.restore();
    }

    // 三个候选旗，最后收到杯子
    const spots: [number, number][] = [
      [172, 252],
      [250, 264],
      [84, 254],
    ];
    spots.forEach(([fx, fy], i) => {
      const appear = Math.max(0, Math.min(1, (t - 0.48 - i * 0.05) / 0.12));
      if (appear <= 0) return;
      const settle = easeOut(Math.max(0, Math.min(1, (t - 0.66) / 0.2)));
      const isTarget = i === 2;
      const x = isTarget ? fx : fx + (84 - fx) * settle * 0.5;
      const y = isTarget ? fy : fy + (254 - fy) * settle * 0.5;
      drawFlag(ctx, x, y, { scale: 0.78 * appear, tone: isTarget ? C.green : C.flag });
    });

    if (t > 0.78) {
      const k = Math.max(0, Math.min(1, (t - 0.78) / 0.16));
      ctx.save();
      ctx.globalAlpha = k;
      const pad = 12 * (1 - easeOut(k));
      drawBox(ctx, 56 - pad, 232 - pad, 58 + pad * 2, 60 + pad * 2, { tone: C.green, label: 'cup', lw: 3 });
      ctx.restore();
    }
  }, [progress]);

  return <canvas ref={ref} aria-label="词流进桌面，候选被挑出，最后框住搪瓷杯" />;
}
