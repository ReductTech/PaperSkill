import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, drawStage, drawTarget, drawShadow, drawGauge, shapePts, projectShape, iouOf } from './rota-kit';

/** s02：静态问答只比一张图，闭环要求每一步都算得准。 */
export const RotaStaticVsLoop: React.FC<WidgetProps> = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [yaw, setYaw] = useState(0.55);
  const [drag, setDrag] = useState(false);
  const [startYaw, setStartYaw] = useState(0);
  const [startX, setStartX] = useState(0);

  const base = shapePts('tee');
  const target = projectShape(base, 0, 0, 0);
  const cur = projectShape(base, yaw, yaw * 0.4, yaw * 0.25);
  const iou = iouOf(cur, target, 380, 270, 130);
  const startIou = iouOf(projectShape(base, 0.55, 0.22, 0.14), target, 380, 270, 130);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 760, h = 540;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawStage(ctx, w, h, 120);
    drawTarget(ctx, target, 380, 270, 130);
    drawShadow(ctx, cur, 380, 270, 130, iou >= 0.9 ? 'green' : 'blue');
    // 缺口提示箭头
    if (iou < 0.9) {
      ctx.save();
      ctx.strokeStyle = C.miss; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(380, 270); ctx.lineTo(470, 210); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(470, 210); ctx.lineTo(455, 216); ctx.moveTo(470, 210); ctx.lineTo(462, 224); ctx.stroke();
      ctx.fillStyle = C.miss; ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText('缺口在这儿', 486, 206);
      ctx.restore();
    }
  }, [yaw, iou]);

  const onDown = (e: React.PointerEvent) => {
    setDrag(true); setStartYaw(yaw); setStartX(e.clientX);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    setYaw(Math.max(-1.2, Math.min(1.2, startYaw + (e.clientX - startX) * 0.006)));
  };
  const onUp = () => setDrag(false);

  return (
    <div style={{ display: 'flex', gap: 28, width: '100%', height: '100%' }}>
      <div style={{ position: 'relative' }}>
        <canvas
          ref={ref}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          style={{ display: 'block', borderRadius: 12, cursor: drag ? 'grabbing' : 'grab' }}
        />
        <div style={{ position: 'absolute', right: 14, top: 12, fontSize: 20, color: C.muted }}>
          拖动影子，试试能不能补上缺口
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 8 }}>
        <div style={{ fontSize: 'var(--ppt-body-heading)', fontWeight: 600, color: C.ink }}>
          它只看了一眼
        </div>
        <div style={{ fontSize: 'var(--ppt-body-text)', color: C.muted, lineHeight: 1.6 }}>
          把这张图当静态问答喂进去，模型会说「这个影子更像目标轮廓」——它答对了比较题，
          却答不出该往哪转、转多少。
        </div>
        <div style={{ fontSize: 'var(--ppt-body-text)', color: C.ink, lineHeight: 1.6, padding: '14px 16px', background: 'rgba(240,126,71,0.12)', borderRadius: 10 }}>
          闭环要求每一步都重新看一次、再动一次。少掉「动一下」这一环，能力就没法被测出来。
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={{ fontSize: 'var(--ppt-body-emphasis)', fontWeight: 700, color: iou >= 0.9 ? C.hit : C.ink }}>
            重合 {iou.toFixed(2)}
          </span>
          <span style={{ fontSize: 'var(--ppt-body-text)', color: iou > startIou ? C.hit : C.miss }}>
            {iou >= 0.9 ? '盖住了 —— 但你是靠试出来的' :
              iou > startIou ? '碰巧对了一点，方向仍是蒙的' : '越转越远：它连方向都没给'}
          </span>
        </div>
      </div>
    </div>
  );
};
