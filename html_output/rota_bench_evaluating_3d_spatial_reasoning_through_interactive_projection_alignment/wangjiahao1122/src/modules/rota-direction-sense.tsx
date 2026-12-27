import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, drawStage, drawTarget, drawShadow, shapePts, projectShape, iouOf } from './rota-kit';

const DIRS = [
  { key: 'yawL', label: '左右 ←', axis: 'yaw', sign: -1, eff: true, x: -1, y: 0 },
  { key: 'yawR', label: '左右 →', axis: 'yaw', sign: 1, eff: false, x: 1, y: 0 },
  { key: 'pUp', label: '上下 ↑', axis: 'pitch', sign: -1, eff: true, x: 0, y: -1 },
  { key: 'pDn', label: '上下 ↓', axis: 'pitch', sign: 1, eff: false, x: 0, y: 1 },
  { key: 'rCW', label: '翻面 ↻', axis: 'roll', sign: 1, eff: false, x: 0.72, y: 0.72 },
  { key: 'rCC', label: '翻面 ↺', axis: 'roll', sign: -1, eff: true, x: -0.72, y: 0.72 },
] as const;

/** s09：看得够多，还是选不对方向 —— 覆盖率接近，方向选对的比例却接近瞎猜。 */
export const RotaDirectionSense: React.FC<WidgetProps> = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [pose, setPose] = useState({ yaw: 0.52, pitch: 0.24, roll: 0.14 });
  const [picked, setPicked] = useState<string | null>(null);
  const [cover, setCover] = useState(72);

  const base = shapePts('tee');
  const target = projectShape(base, 0, 0, 0);
  const cur = projectShape(base, pose.yaw, pose.pitch, pose.roll);
  const iou = iouOf(cur, target, 350, 250, 118);
  const CX = 350, CY = 250, RR = 190;

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 700, h = 500;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawStage(ctx, w, h, 80);
    drawTarget(ctx, target, CX, CY, 118);
    drawShadow(ctx, cur, CX, CY, 118, iou >= 0.9 ? 'green' : 'blue');

    DIRS.forEach((d) => {
      const ax = CX + d.x * RR, ay = CY + d.y * RR * 0.82;
      const on = picked === d.key;
      ctx.save();
      ctx.fillStyle = on ? C.shadow : 'rgba(255,253,247,0.9)';
      ctx.strokeStyle = on ? C.shadow : C.tableEdge;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(ax, ay, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = on ? '#fff' : C.ink;
      ctx.font = '600 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, ax, ay + 6);
      ctx.textAlign = 'left';
      ctx.restore();
    });
    if (picked) {
      const d = DIRS.find((x) => x.key === picked)!;
      ctx.fillStyle = d.eff ? C.hit : C.miss;
      ctx.font = '600 21px system-ui, sans-serif';
      ctx.fillText(d.eff ? '这一转能把东西转得更正' : '这个方向怎么转都只会更远', 150, 480);
    }
  }, [pose, iou, picked]);

  const pick = (k: string) => {
    const d = DIRS.find((x) => x.key === k)!;
    setPicked(k);
    const step = 10 * (Math.PI / 180);
    setPose((p) => {
      const next = { ...p, [d.axis]: p[d.axis] + d.sign * step };
      if (!d.eff) return { ...next, [d.axis]: p[d.axis] + d.sign * step * 1.9 };
      return next;
    });
    setCover((c) => Math.min(88, c + (d.eff ? 6 : 2)));
  };

  const stat = (label: string, value: number, max: number, color: string, sub?: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 150, fontSize: 22, color: C.muted, whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: 16, background: 'rgba(104,119,143,0.14)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${(value / max) * 100}%`, height: '100%', background: color, borderRadius: 4 }} />
      </div>
      <span style={{ width: 82, textAlign: 'right', fontSize: 22, color: C.ink, fontWeight: 600 }}>{value}%</span>
      {sub ? <span style={{ fontSize: 20, color: C.muted }}>{sub}</span> : null}
    </div>
  );

  return (
    <div style={{ display: 'flex', gap: 26, width: '100%', height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <canvas
        ref={ref}
        onPointerDown={(e) => {
          const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
          const x = ((e.clientX - r.left) * 700) / r.width;
          const y = ((e.clientY - r.top) * 500) / r.height;
          const hit = DIRS.find((d) => Math.hypot(x - (CX + d.x * RR), y - (CY + d.y * RR * 0.82)) < 34);
          if (hit) pick(hit.key);
        }}
        style={{ display: 'block', borderRadius: 12, cursor: 'pointer' }}
      />
      <div style={{ fontSize: 22, color: C.muted, width: 700, lineHeight: 1.5 }}>
        点过之后才知道：六个方向里，只有两个能让东西更接近摆正。
      </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 6 }}>
        <div style={{ fontSize: 'var(--ppt-body-heading)', fontWeight: 600, color: C.ink }}>
          看得够多，方向却接近瞎猜
        </div>
        <div style={{ fontSize: 24, color: C.muted }}>看过的表面</div>
        {stat('GPT-5.6-Sol', 79.58, 100, C.shadow)}
        {stat('Human', 83.07, 100, C.hit)}
        <div style={{ fontSize: 24, color: C.muted, marginTop: 6 }}>方向选对的比例</div>
        {stat('GPT-5.6-Sol', 58.75, 100, C.shadow)}
        {stat('Human', 83.91, 100, C.hit)}
        {stat('均匀随机', 53.78, 100, C.miss)}
        <div style={{ fontSize: 24, color: C.ink, lineHeight: 1.55, marginTop: 'auto',
          padding: '12px 14px', borderRadius: 10, background: 'rgba(39,68,110,0.08)' }}>
          看过的表面只差 3.5 个百分点，方向选对的比例只比瞎猜高 5 个点：
          失败不是「没看够」，是「选错了方向」。
        </div>
      </div>
    </div>
  );
};
