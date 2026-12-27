import React, { useEffect, useRef } from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, box, book, lampCone, plank, roundRect, setupCanvas, text } from './yolo-kit';

const W = 560;
const H = 340;

/** 封面左栏：闭架取书——三排标签之外，报什么都没用。 */
export function YoloHeroOld() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { progress } = useCoverPlayback();

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 书架
    const sx = 40;
    const rows = [
      { y: 246, tag: '文学' },
      { y: 172, tag: '教辅' },
      { y: 98, tag: '童书' },
    ];
    rows.forEach((r, ri) => {
      plank(ctx, sx, r.y, 330);
      for (let i = 0; i < 10; i += 1) {
        const bh = 52 - ((i * 13) % 4) * 5;
        book(ctx, sx + 8 + i * 30, r.y - bh, 24, bh, i + ri * 3, { dim: true });
      }
      text(ctx, r.tag, sx + 338, r.y - 6, { size: 15, tone: C.muted });
    });

    // 标签牌
    ctx.fillStyle = 'rgba(255,253,244,0.95)';
    roundRect(ctx, sx - 8, 34, 150, 34, 6);
    ctx.fill();
    text(ctx, '只有三排分类', sx + 6, 58, { size: 16, tone: C.red, weight: '600' });

    // 读者递话
    const t = Math.min(1, Math.max(0, (progress - 0.15) / 0.25));
    const rx = 400 + (1 - t) * 60;
    ctx.save();
    ctx.globalAlpha = 0.4 + t * 0.6;
    ctx.fillStyle = C.blue;
    roundRect(ctx, rx, 120, 118, 64, 10);
    ctx.fill();
    text(ctx, '「有园艺的书吗」', rx + 59, 150, { size: 14, tone: '#fff', align: 'center' });
    ctx.restore();

    // 摇头
    if (progress > 0.55) {
      ctx.save();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(432, 230);
      ctx.lineTo(462, 260);
      ctx.moveTo(462, 230);
      ctx.lineTo(432, 260);
      ctx.stroke();
      ctx.restore();
      text(ctx, '架上没有这个词', 300, 312, { size: 17, tone: C.red, align: 'center', weight: '600' });
    }
  }, [progress]);

  return <canvas ref={ref} aria-label="闭架取书：只有三排分类标签" />;
}
