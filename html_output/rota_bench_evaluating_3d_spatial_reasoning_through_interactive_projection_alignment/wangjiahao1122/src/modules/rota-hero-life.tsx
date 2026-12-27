import React, { useEffect, useRef } from 'react';
import type { WidgetProps } from './registry';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, drawStage, drawTarget, drawShadow, shapePts, projectShape } from './rota-kit';

/** 封面左：照着影子凭感觉拨 —— 影子一直在晃，始终差一截。 */
export const RotaHeroLife: React.FC<WidgetProps> = () => {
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

    // 目标轮廓始终不动
    drawTarget(ctx, projectShape(base, 0, 0, 0), cx, cy, s);

    // 手拨动的步进：6 个离散动作，progress 决定走到第几步
    const step = Math.floor(progress * 12);
    const angle = [0.0, 0.42, -0.30, 0.66, -0.18, 0.52, -0.44, 0.36, 0.12, -0.55, 0.30, -0.08][step % 12];
    const pts = projectShape(base, angle, angle * 0.5, angle * 0.35);
    drawShadow(ctx, pts, cx, cy, s, Math.abs(angle) < 0.1 ? 'green' : 'red');

    // 一只手的示意：从上方伸下来拨
    ctx.save();
    // 一只手的示意：用一段带箭头的弧表示「随手拨一下」
    ctx.strokeStyle = 'rgba(33,50,74,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + s * 0.55, cy - s * 0.75, s * 0.34, 1.9, 4.6);
    ctx.stroke();
    const ax = cx + s * 0.55 + Math.cos(4.6) * s * 0.34;
    const ay = cy - s * 0.75 + Math.sin(4.6) * s * 0.34;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 10, ay - 6);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 2, ay + 12);
    ctx.stroke();
    ctx.fillStyle = 'rgba(33,50,74,0.55)';
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText('随手拨一下', cx + s * 0.42, cy - s * 1.28);
    ctx.restore();
  }, [progress]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas ref={ref} style={{ display: 'block', borderRadius: 10 }} />
      <div style={{ position: 'absolute', left: 14, bottom: 12, fontSize: 20, color: C.miss, fontWeight: 600 }}>
        差一截：影子没盖住轮廓
      </div>
    </div>
  );
};
