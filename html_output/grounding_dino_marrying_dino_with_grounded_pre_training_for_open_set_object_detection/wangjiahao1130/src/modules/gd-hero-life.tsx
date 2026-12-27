import React, { useEffect, useRef } from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, drawItem, drawNote, drawStall, drawVendor, setupCanvas } from './gd-kit';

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

/** 封面左栏：只认清单的摊主，翻遍清单也框不出买家要的东西。 */
export function GdHeroLife() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { progress } = useCoverPlayback();

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    drawStall(ctx, W, H, { lampX: 76 });

    const t = progress;
    ITEMS.forEach(([k, x, y, s]) => drawItem(ctx, k, x, y, s));

    // 摊主在右下角，反复低头看清单
    drawVendor(ctx, 520, 316, 0.72, {
      arm: Math.PI * 0.4,
      shake: Math.sin(t * Math.PI * 8) * 0.05,
    });

    // 清单卡：左上
    drawNote(ctx, 12, 10, 148, 118, ['杯子', '台灯', '相框'], { title: '清单', size: 15 });
    // 纸条：右上
    drawNote(ctx, 296, 8, 208, 118, ['装热水的', '有把儿的', '蓝的'], { title: '买家的话', size: 15 });

    // 翻了几遍都不对
    ctx.save();
    ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.cos(t * Math.PI * 3));
    ctx.fillStyle = C.red;
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('翻了第 2 遍，还是没有', 14, 168);
    ctx.restore();

    // 虚线：纸条指向桌上的杯子，摊主却没反应
    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.28)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(340, 108);
    ctx.lineTo(120, 236);
    ctx.stroke();
    ctx.restore();

    // 结尾红叉
    if (t > 0.72) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (t - 0.72) / 0.16);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(52, 204);
      ctx.lineTo(96, 248);
      ctx.moveTo(96, 204);
      ctx.lineTo(52, 248);
      ctx.stroke();
      ctx.fillStyle = C.red;
      ctx.font = '600 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('清单外的，找不到', 74, 270);
      ctx.restore();
    }
  }, [progress]);

  return <canvas ref={ref} aria-label="只认清单的摊主翻遍清单也找不到买家要的杯子" />;
}
