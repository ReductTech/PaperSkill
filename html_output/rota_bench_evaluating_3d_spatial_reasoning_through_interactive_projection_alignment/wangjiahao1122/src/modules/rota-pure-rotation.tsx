import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, drawStage, drawTarget, drawShadow, shapePts, projectShape } from './rota-kit';

/** s03：为什么只许转、不许挪 —— 平移把尺度带进来，姿态判断就不再唯一。 */
export const RotaPureRotation: React.FC<WidgetProps> = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [depth, setDepth] = useState(0);
  const [yaw, setYaw] = useState(0.5);
  const [grab, setGrab] = useState<'none' | 'depth' | 'yaw'>('none');
  const [anchor, setAnchor] = useState({ x: 0, y: 0, depth: 0, yaw: 0 });

  const base = shapePts('tee');
  const CX = 430, CY = 290, S = 132;
  const H1 = { x: CX, y: CY + S * 1.3 };
  const H2 = { x: CX, y: CY - S * 1.42 };

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 900, h = 540;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawStage(ctx, w, h, 150);

    const scale = S * (1 + depth);
    const pts = projectShape(base, yaw, yaw * 0.45, yaw * 0.2);
    drawTarget(ctx, projectShape(base, 0, 0, 0), CX, CY, S);
    const overflow = scale > S * 1.22;
    drawShadow(ctx, pts, CX, CY, scale, overflow ? 'red' : Math.abs(depth) < 0.03 ? 'green' : 'blue');

    // 取景框
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 2;
    ctx.strokeRect(CX - S * 1.5, CY - S * 1.5, S * 3, S * 3);
    ctx.restore();

    // 前后把手
    ctx.save();
    ctx.fillStyle = depth === 0 ? C.hit : C.miss;
    ctx.fillRect(H1.x - 62, H1.y - 13, 124, 26);
    ctx.fillStyle = '#fff';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('近 ←→ 远', H1.x - 42, H1.y + 7);
    ctx.fillStyle = C.muted; ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('拖动前后', H1.x - 36, H1.y + 40);
    ctx.restore();

    // 转向把手
    ctx.save();
    ctx.beginPath();
    ctx.arc(H2.x, H2.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = C.shadow; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(H2.x, H2.y, 12, 0.4, 5.2); ctx.stroke();
    ctx.fillStyle = C.muted; ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('拖动转动', H2.x - 36, H2.y + 48);
    ctx.restore();
  }, [depth, yaw]);

  const hit = (x: number, y: number) => {
    if (Math.abs(x - H1.x) < 70 && Math.abs(y - H1.y) < 24) return 'depth' as const;
    if (Math.hypot(x - H2.x, y - H2.y) < 32) return 'yaw' as const;
    return 'none' as const;
  };
  const pos = (e: React.PointerEvent) => {
    const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
    return { x: ((e.clientX - r.left) * 900) / r.width, y: ((e.clientY - r.top) * 540) / r.height };
  };
  const onDown = (e: React.PointerEvent) => {
    const p = pos(e);
    const k = hit(p.x, p.y);
    if (k === 'none') return;
    setGrab(k); setAnchor({ x: p.x, y: p.y, depth, yaw });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (grab === 'none') return;
    const p = pos(e);
    if (grab === 'depth') setDepth(Math.max(-0.35, Math.min(0.35, anchor.depth + (p.x - anchor.x) * 0.0035)));
    else setYaw(Math.max(-1.3, Math.min(1.3, anchor.yaw + (p.y - anchor.y) * 0.012)));
  };
  const onUp = () => setGrab('none');

  const moved = Math.abs(depth) > 0.03;
  return (
    <div style={{ display: 'flex', gap: 28, width: '100%', height: '100%' }}>
      <canvas
        ref={ref}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{ display: 'block', borderRadius: 12, cursor: grab === 'none' ? 'default' : 'grabbing' }}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 10 }}>
        <div style={{ fontSize: 'var(--ppt-body-heading)', fontWeight: 600, color: C.ink }}>
          平移会顺手把尺度也改掉
        </div>
        <div style={{ fontSize: 'var(--ppt-body-text)', color: C.muted, lineHeight: 1.65 }}>
          把纸板往灯前挪一点，影子立刻变大——它同时改了形状和大小。
          这时候「影子对上了」既可能是姿态对了，也可能只是离得刚好。
        </div>
        <div style={{
          fontSize: 'var(--ppt-body-text)', lineHeight: 1.65, padding: '16px 18px', borderRadius: 10,
          background: moved ? 'rgba(196,63,82,0.12)' : 'rgba(34,141,92,0.12)',
          color: moved ? C.miss : C.hit, fontWeight: 600,
        }}>
          {moved ? '平移量不为零：姿态判断不再唯一' : '只留旋转：影子只随姿态变'}
        </div>
        <div style={{ fontSize: 'var(--ppt-body-text)', color: C.muted, lineHeight: 1.65 }}>
          论文正是靠这一点，把「空间朝向推理」从平移、抓取、摩擦这些干扰里剥出来，
          只留下一个纯视觉的问题。
        </div>
      </div>
    </div>
  );
};
