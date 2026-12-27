import React from 'react';

/** 全篇共用的颜色与画布工具：书架、书、索引卡、台灯、取书框。 */
export const C = {
  bg: '#f5f8f0',
  shelf: '#b8c9a7',
  shelfDark: '#76906a',
  wood: '#92400e',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
};

export function setupCanvas(cv: HTMLCanvasElement, W: number, H: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.width = '100%';
  cv.style.height = 'auto';
  cv.style.display = 'block';
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  o: { size?: number; tone?: string; align?: CanvasTextAlign; weight?: string } = {},
) {
  ctx.fillStyle = o.tone || C.ink;
  ctx.font = `${o.weight || ''} ${o.size || 22}px system-ui, -apple-system, "PingFang SC", sans-serif`;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

/** 一层书架横板 + 书脊 */
export function plank(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, thick = 10) {
  ctx.fillStyle = C.shelf;
  ctx.fillRect(x, y, w, thick);
  ctx.fillStyle = C.shelfDark;
  ctx.fillRect(x, y + thick - 3, w, 3);
}

const SPINES = ['#3f6b8f', '#8f5a3f', '#5b8f6b', '#8f3f5a', '#6b5b8f', '#8f8a3f'];

export function book(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  i: number,
  o: { dim?: boolean; glow?: number; label?: string; tone?: string } = {},
) {
  const base = o.tone || SPINES[i % SPINES.length];
  ctx.save();
  ctx.globalAlpha = o.dim ? 0.28 : 1;
  ctx.fillStyle = base;
  roundRect(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // 书脊上的两道压印
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 10);
  ctx.lineTo(x + w - 4, y + 10);
  ctx.moveTo(x + 4, y + h - 12);
  ctx.lineTo(x + w - 4, y + h - 12);
  ctx.stroke();
  if (o.glow) {
    ctx.globalAlpha = Math.min(0.9, o.glow);
    ctx.fillStyle = '#fff8cc';
    roundRect(ctx, x, y, w, h, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (o.label) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.label, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/** 索引卡（词条） */
export function card(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  o: { tone?: string; on?: boolean; small?: boolean } = {},
) {
  ctx.save();
  ctx.fillStyle = o.on ? '#fffdf4' : 'rgba(255,253,244,0.92)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = o.tone || (o.on ? C.orange : C.line);
  ctx.lineWidth = o.on ? 3 : 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(39,68,110,0.14)';
  ctx.beginPath();
  for (let i = 1; i <= 2; i += 1) {
    ctx.moveTo(x + 8, y + (h / 3) * i);
    ctx.lineTo(x + w - 8, y + (h / 3) * i);
  }
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + (o.small ? 5 : 7), {
    size: o.small ? 17 : 21,
    tone: o.on && o.tone ? o.tone : C.ink,
    align: 'center',
    weight: '600',
  });
  ctx.restore();
}

/** 台灯锥形光 */
export function lampCone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spread: number,
  len: number,
  strength = 0.5,
) {
  const g = ctx.createLinearGradient(x, y, x, y + len);
  g.addColorStop(0, `rgba(255,240,180,${0.55 * strength})`);
  g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + 14, y);
  ctx.lineTo(x + spread, y + len);
  ctx.lineTo(x - spread, y + len);
  ctx.closePath();
  ctx.fill();
  // 灯罩
  ctx.fillStyle = C.wood;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 16);
  ctx.lineTo(x + 26, y - 16);
  ctx.lineTo(x + 16, y);
  ctx.lineTo(x - 16, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 取书框（预测框） */
export function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { tone?: string; label?: string; dash?: boolean; lw?: number } = {},
) {
  ctx.save();
  ctx.strokeStyle = o.tone || C.green;
  ctx.lineWidth = o.lw || 3;
  if (o.dash) ctx.setLineDash([9, 6]);
  ctx.strokeRect(x, y, w, h);
  if (o.label) {
    ctx.setLineDash([]);
    ctx.font = '600 17px system-ui, sans-serif';
    const tw = ctx.measureText(o.label).width + 16;
    ctx.fillStyle = o.tone || C.green;
    roundRect(ctx, x, y - 28, tw, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(o.label, x + 8, y - 10);
  }
  ctx.restore();
}

/** 一排书（返回每本书的位置，供点击命中使用） */
export function shelfRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  count: number,
  o: { width?: number; height?: number; gap?: number; glow?: (i: number) => number; dim?: (i: number) => boolean; labels?: string[] } = {},
) {
  const w = o.width || 26;
  const h = o.height || 118;
  const gap = o.gap ?? 8;
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const bx = x + i * (w + gap);
    const bh = h - ((i * 37) % 5) * 9;
    book(ctx, bx, yBottom - bh, w, bh, i + Math.round(x / 97), {
      dim: o.dim ? o.dim(i) : false,
      glow: o.glow ? o.glow(i) : 0,
      label: o.labels ? o.labels[i] : undefined,
    });
    rects.push({ x: bx, y: yBottom - bh, w, h: bh });
  }
  return rects;
}

/** 供注册表使用的占位组件（本文件只提供工具） */
export function YoloKit() {
  return <div />;
}
