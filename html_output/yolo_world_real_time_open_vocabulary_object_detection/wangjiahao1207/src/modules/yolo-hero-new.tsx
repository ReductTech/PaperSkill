import React, { useEffect, useRef } from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, book, box, card, lampCone, plank, setupCanvas, text } from './yolo-kit';

const W = 560;
const H = 340;

/** 封面右栏：照词取书——词卡、台灯、抽出那一本。 */
export function YoloHeroNew() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { progress } = useCoverPlayback();

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    const sx = 40;
    const rows = [
      { y: 246, tag: '文学' },
      { y: 172, tag: '教辅' },
      { y: 98, tag: '童书' },
    ];
    const target = { row: 1, i: 4 };
    const lit = Math.min(1, Math.max(0, (progress - 0.45) / 0.2));

    rows.forEach((r, ri) => {
      plank(ctx, sx, r.y, 330);
      for (let i = 0; i < 10; i += 1) {
        const bh = 52 - ((i * 13) % 4) * 5;
        const on = ri === target.row && i === target.i ? lit : 0;
        book(ctx, sx + 8 + i * 30, r.y - bh, 24, bh, i + ri * 3, {
          dim: lit > 0.35 && on === 0,
          glow: on * 0.75,
        });
      }
    });

    // 词卡
    const cards = ['蓝色的书', '有插图', '讲花草'];
    cards.forEach((c, i) => {
      const t = Math.min(1, Math.max(0, (progress - 0.05 - i * 0.06) / 0.2));
      ctx.save();
      ctx.globalAlpha = t;
      card(ctx, 396, 96 + i * 58, 132, 44, c, { small: true, on: i === 2 });
      ctx.restore();
    });

    // 台灯扫过
    const sweep = Math.min(1, Math.max(0, (progress - 0.3) / 0.25));
    const lx = sx + 40 + sweep * 268;
    lampCone(ctx, lx, 258, 74, 150, 1);

    // 抽出
    if (progress > 0.68) {
      box(ctx, sx + 8 + target.i * 30 - 4, 172 - 52 - 6, 32, 58, { tone: C.green });
      text(ctx, '绿色的那本', 250, 312, { size: 17, tone: C.green, align: 'center', weight: '600' });
    }
  }, [progress]);

  return <canvas ref={ref} aria-label="照词取书：词卡、台灯与取出的那本书" />;
}
