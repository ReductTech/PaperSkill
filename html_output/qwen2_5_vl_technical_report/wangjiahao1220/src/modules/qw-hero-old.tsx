import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, arrow, useCanvas } from './qw-kit';

const CW = 664;
const CH = 388;

/** Old side: every photo first squeezed into one fixed square before feeding the model. */
export function QwHeroOld() {
  const { progress } = useCoverPlayback();
  const ref = useCanvas(
    (ctx) => {
      const t = Math.min(1, Math.max(0, progress));
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      // original photo frame
      const ox = 40;
      const oy = 26;
      const ow = 390;
      const oh = 260;
      card(ctx, ox, oy, ow, oh, { fill: C.paper, stroke: C.line, radius: 8 });
      text(ctx, '一张 1344 × 896 的菜单', ox + 14, oy + 28, { size: 19, tone: C.muted });
      // rows of "text" inside photo
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = i === 1 ? 'rgba(39,68,110,0.42)' : 'rgba(104,119,143,0.24)';
        ctx.fillRect(ox + 56, oy + 52 + i * 36, 110 + ((i * 83) % 180), 12);
      }
      // the dish
      ctx.fillStyle = 'rgba(232,116,60,0.35)';
      ctx.beginPath();
      ctx.ellipse(ox + 300, oy + 170, 52, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      // target fixed square that the photo gets squeezed into
      const s = 1 - 0.55 * ease;
      const sw = 190;
      const sh = 190;
      const dx = 470;
      const dy = 56 + (1 - s) * 60;
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.75 * ease;
      card(ctx, dx, dy, sw * (0.6 + 0.4 * s), sh * (0.6 + 0.4 * s), {
        fill: '#fff',
        stroke: C.red,
        dash: [8, 6],
        radius: 6,
      });
      ctx.restore();

      card(ctx, ox + 20 * (1 - s), oy + 10, ow * s, oh * s, { fill: 'rgba(246,242,233,0.6)', stroke: C.line, radius: 4 });

      arrow(ctx, ox + ow + 8, 156, dx - 10, 156, C.red, 3, 9);

      text(ctx, '统一缩到 224 × 224', dx - 14, 292, { size: 20, tone: C.red, weight: 600 });
      text(ctx, '小字糊了、比例压扁，框还得按比例倒回去', 40, 326, { size: 19, tone: C.ink2 });
      text(ctx, '每张照片共用同一把尺子', 40, 356, { size: 19, tone: C.muted });
    },
    [progress],
    { w: CW, h: CH },
  );
  return <canvas ref={ref} />;
}
