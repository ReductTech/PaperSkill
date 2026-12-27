import React, { useEffect, useRef } from 'react';
import type { WidgetProps } from './registry';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, drawStage, drawTarget, drawShadow, drawRings, shapePts, projectShape } from './rota-kit';

/** 封面右：按位姿对齐 —— 每步 10°，影子逐步盖住目标轮廓。 */
export const RotaHeroMethod: React.FC<WidgetProps> = () => {
  const { progress } = useCoverPlayback();
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 660, h = 380;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.width = '100%'; cv.style.height = 'auto';
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    drawStage(ctx, w, h, w * 0.16);
    const base = shapePts('tee');
    const cx = w * 0.62, cy = h * 0.48, s = Math.min(w, h) * 0.24;

    drawTarget(ctx, projectShape(base, 0, 0, 0), cx, cy, s);
    drawRings(ctx, cx, cy, s * 1.28, 'yaw');

    // 6 步收敛：起始偏差 0.62 rad，每步吃掉 16.7%
    const step = Math.floor(progress * 12);
    const yaw = 0.62 * Math.max(0, 1 - step / 6);
    const pts = projectShape(base, yaw, yaw * 0.45, yaw * 0.3);
    const done = step >= 6;
    drawShadow(ctx, pts, cx, cy, s, done ? 'green' : 'blue');

    if (done) {
      ctx.save();
      ctx.fillStyle = C.hit;
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText('重合 0.92', cx + s * 1.05, cy - s * 0.9);
      ctx.restore();
    }
  }, [progress]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas ref={ref} style={{ display: 'block', borderRadius: 10 }} />
      <div style={{ position: 'absolute', left: 14, bottom: 12, fontSize: 20, color: C.hit, fontWeight: 600 }}>
        每一步都算：盖住 0.90 才算成功
      </div>
    </div>
  );
};
