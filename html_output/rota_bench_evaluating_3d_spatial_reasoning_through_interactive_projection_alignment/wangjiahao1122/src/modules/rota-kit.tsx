import React from 'react';
import type { WidgetProps } from './registry';

/* ============================================================
   灯下影子配对 —— 全篇共用绘制套件
   一次实现，各页复用；只画背景与几何，文字一律交给 DOM。
   ============================================================ */

export const C = {
  wall: '#efe6d6',
  wallDeep: '#e2d5c0',
  table: '#f7f3ea',
  tableEdge: '#d8cfc0',
  ink: '#21324a',
  muted: '#68778f',
  shadow: '#27446e',
  target: '#f07e47',
  hit: '#228d5c',
  miss: '#c43f52',
  aux: '#7c3aed',
  lamp: '#f0d9b5',
};

export type Pt = { x: number; y: number };

/** 归一化轮廓（-1..1），四种物件用于不同页面。 */
export function shapePts(kind: 'board' | 'tee' | 'star' | 'disk'): Pt[] {
  if (kind === 'disk') {
    const out: Pt[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      out.push({ x: Math.cos(a), y: Math.sin(a) });
    }
    return out;
  }
  if (kind === 'star') {
    const out: Pt[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 1 : 0.45;
      out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return out;
  }
  const raw =
    kind === 'tee'
      ? [[-0.86, -0.62], [-0.34, -0.62], [-0.26, -0.86], [0.26, -0.86], [0.34, -0.62],
         [0.86, -0.62], [0.64, -0.06], [0.44, -0.18], [0.44, 0.82], [-0.44, 0.82],
         [-0.44, -0.18], [-0.64, -0.06]]
      : [[-0.62, -0.9], [-0.2, -0.9], [-0.06, -0.42], [0.22, -0.52], [0.78, -0.2],
         [0.66, 0.16], [0.16, 0.06], [0.2, 0.9], [-0.24, 0.9], [-0.3, 0.12],
         [-0.68, 0.24], [-0.86, -0.18]];
  return raw.map(([x, y]) => ({ x, y }));
}

/**
 * 薄板在 3D 中的正交投影近似：yaw 压缩 x，pitch 压缩 y，roll 在平面内旋转。
 * 这正是球内挤出的薄实体在正交相机下的主要形变来源。
 */
export function projectShape(src: Pt[], yaw: number, pitch: number, roll: number): Pt[] {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  return src.map(({ x, y }) => {
    const x1 = x * cy;
    const y1 = y * cp;
    const zTilt = Math.abs(sy) * 0.18 + Math.abs(sp) * 0.12;
    const x2 = x1 * cr - y1 * sr;
    const y2 = x1 * sr + y1 * cr;
    const shrink = 1 - zTilt;
    return { x: x2 * shrink, y: y2 * shrink };
  });
}

export function pathPoly(ctx: CanvasRenderingContext2D, pts: Pt[], cx: number, cy: number, s: number) {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = cx + p.x * s;
    const y = cy + p.y * s;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

function pointInPoly(px: number, py: number, poly: Pt[], cx: number, cy: number, s: number) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = cx + poly[i].x * s, yi = cy + poly[i].y * s;
    const xj = cx + poly[j].x * s, yj = cy + poly[j].y * s;
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi || 1e-9) + xi) inside = !inside;
  }
  return inside;
}

/** 网格采样近似 IoU，与论文 Eq.3 同义，用于教学演示。 */
export function iouOf(a: Pt[], b: Pt[], cx: number, cy: number, s: number, n = 34) {
  let inter = 0, uni = 0;
  const half = s * 1.15;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const px = cx - half + ((i + 0.5) / n) * half * 2;
      const py = cy - half + ((j + 0.5) / n) * half * 2;
      const ia = pointInPoly(px, py, a, cx, cy, s);
      const ib = pointInPoly(px, py, b, cx, cy, s);
      if (ia && ib) inter++;
      if (ia || ib) uni++;
    }
  }
  return uni === 0 ? 1 : inter / uni;
}

/** 墙面 + 桌面 + 台灯光锥。 */
export function drawStage(ctx: CanvasRenderingContext2D, w: number, h: number, lampX = w * 0.18) {
  ctx.fillStyle = C.wall;
  ctx.fillRect(0, 0, w, h * 0.78);
  ctx.fillStyle = C.wallDeep;
  ctx.fillRect(0, h * 0.78, w, h * 0.22);
  // 光锥
  const g = ctx.createRadialGradient(lampX, h * 0.1, 20, lampX + w * 0.2, h * 0.45, w * 0.55);
  g.addColorStop(0, 'rgba(240,217,181,0.85)');
  g.addColorStop(1, 'rgba(240,217,181,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.8);
  // 台灯
  ctx.fillStyle = C.ink;
  ctx.fillRect(lampX - 3, h * 0.08, 6, h * 0.62);
  ctx.fillStyle = C.lamp;
  ctx.beginPath();
  ctx.moveTo(lampX - 42, h * 0.1);
  ctx.lineTo(lampX + 42, h * 0.1);
  ctx.lineTo(lampX + 22, h * 0.02);
  ctx.lineTo(lampX - 22, h * 0.02);
  ctx.closePath();
  ctx.fill();
  // 桌沿
  ctx.strokeStyle = C.tableEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.lineTo(w, h * 0.78);
  ctx.stroke();
}

/** 橙色虚线目标轮廓。 */
export function drawTarget(ctx: CanvasRenderingContext2D, pts: Pt[], cx: number, cy: number, s: number) {
  ctx.save();
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = C.target;
  ctx.lineWidth = 3;
  pathPoly(ctx, pts, cx, cy, s);
  ctx.stroke();
  ctx.restore();
}

/** 实心影子；mode 决定语义色。 */
export function drawShadow(
  ctx: CanvasRenderingContext2D, pts: Pt[], cx: number, cy: number, s: number,
  mode: 'blue' | 'green' | 'red' | 'ghost' = 'blue',
) {
  const fill =
    mode === 'green' ? 'rgba(34,141,92,0.42)' :
    mode === 'red' ? 'rgba(196,63,82,0.40)' :
    mode === 'ghost' ? 'rgba(39,68,110,0.16)' :
    'rgba(39,68,110,0.38)';
  const stroke = mode === 'green' ? C.hit : mode === 'red' ? C.miss : C.shadow;
  ctx.save();
  pathPoly(ctx, pts, cx, cy, s);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

/** 三轴刻度环：高亮当前被操作的轴。 */
export function drawRings(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  active: 'yaw' | 'pitch' | 'roll' | null,
) {
  const ring = (rx: number, ry: number, key: 'yaw' | 'pitch' | 'roll', color: string) => {
    ctx.save();
    ctx.strokeStyle = active === key ? color : 'rgba(104,119,143,0.35)';
    ctx.lineWidth = active === key ? 4 : 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
  ring(r, r * 0.34, 'yaw', C.shadow);
  ring(r * 0.34, r, 'pitch', C.aux);
  ring(r * 0.94, r * 0.94, 'roll', C.target);
}

/** 水平 IoU 量表，含 0.90 阈值线。 */
export function drawGauge(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
  value: number, tau = 0.9,
) {
  ctx.fillStyle = 'rgba(104,119,143,0.16)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = value >= tau ? C.hit : C.shadow;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, value)), h);
  const tx = x + w * tau;
  ctx.strokeStyle = C.target;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tx, y - 10);
  ctx.lineTo(tx, y + h + 10);
  ctx.stroke();
}

/** 简单的转台底座。 */
export function drawTurntable(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(33,50,74,0.08)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.tableEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** 占位组件：让绘制套件随装配器一起被复制进 src/modules。 */
export const RotaKit: React.FC<WidgetProps> = () => null;
