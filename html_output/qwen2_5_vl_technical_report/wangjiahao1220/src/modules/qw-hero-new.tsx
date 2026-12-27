import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, dot, useCanvas } from './qw-kit';

const CW = 664;
const CH = 388;

/** New side: keep the photo at its own resolution and write the box in original pixels. */
export function QwHeroNew() {
  const { progress } = useCoverPlayback();
  const ref = useCanvas(
    (ctx) => {
      const t = Math.min(1, Math.max(0, progress));
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      // the original photo, kept at 3:2
      const ox = 44;
      const oy = 30;
      const ow = 426;
      const oh = 284;
      card(ctx, ox, oy, ow, oh, { fill: C.paper, stroke: C.line, radius: 8 });
      text(ctx, '原片 1344 × 896，不动', ox + 14, oy + 28, { size: 19, tone: C.green, weight: 600 });
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = i === 1 ? 'rgba(39,68,110,0.42)' : 'rgba(104,119,143,0.24)';
        ctx.fillRect(ox + 56, oy + 56 + i * 38, 110 + ((i * 83) % 180), 12);
      }
      ctx.fillStyle = 'rgba(232,116,60,0.35)';
      ctx.beginPath();
      ctx.ellipse(ox + 316, oy + 186, 56, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      // box in original pixels, revealed by playback
      const bx = ox + 248;
      const by = oy + 132;
      const bw = 132;
      const bh = 108;
      ctx.save();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 3.4;
      ctx.setLineDash([10, 4]);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.rect(bx, by, bw * ease, bh * ease);
      ctx.stroke();
      ctx.restore();
      dot(ctx, bx + bw * ease, by + bh * ease, 5, C.green);

      // pixel ruler
      text(ctx, `(780, 214) → (1024, 455)`, ox + 14, oy + oh - 14, {
        size: 20,
        tone: C.green,
        weight: 600,
        alpha: 0.25 + 0.75 * ease,
      });

      // tags on the right
      card(ctx, 500, 40, 140, 62, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.3)', radius: 10 });
      text(ctx, '不压固定尺寸', 570, 68, { size: 21, tone: C.green, align: 'center', weight: 700 });
      text(ctx, '边长对齐 28', 570, 92, { size: 17, tone: C.ink2, align: 'center' });

      card(ctx, 500, 118, 140, 62, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.3)', radius: 10 });
      text(ctx, '绝对像素', 570, 146, { size: 22, tone: C.green, align: 'center', weight: 700 });
      text(ctx, '写原图坐标', 570, 170, { size: 17, tone: C.ink2, align: 'center' });

      card(ctx, 500, 196, 140, 62, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.3)', radius: 10 });
      text(ctx, '按秒计时', 570, 224, { size: 22, tone: C.green, align: 'center', weight: 700 });
      text(ctx, '不看帧序号', 570, 248, { size: 17, tone: C.ink2, align: 'center' });

      text(ctx, '原生分辨率 → 原图坐标 → 绝对时间', 44, 356, { size: 20, tone: C.ink2 });
      text(ctx, '三条都指向一件事：别先把世界缩成标准尺', 44, 382, { size: 18, tone: C.muted });
    },
    [progress],
    { w: CW, h: CH },
  );
  return <canvas ref={ref} />;
}
