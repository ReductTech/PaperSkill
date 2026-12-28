// Shared drawing kit for the Qwen2.5-VL second tutorial (directional ruler metaphor).
// Body canvas is composed at 1472 x 500 CSS px inside the slide body slot.
import { useEffect, useRef } from 'react';

export const W = 1472;
export const H = 500;

export const C = {
  ink: '#21324a',
  ink2: '#46566d',
  muted: '#68778f',
  line: '#d7deea',
  faint: '#eef2f7',
  bg: '#f5f8f0',
  paper: '#fbf8ef',
  wood: '#eadfc8',
  woodDark: '#b79a6b',
  support: '#92400e',
  env: '#76906a',
  envLight: '#b8c9a7',
  blue: '#27446e',
  blueSoft: 'rgba(39,68,110,0.10)',
  green: '#228d5c',
  greenSoft: 'rgba(34,141,92,0.12)',
  red: '#c43f52',
  redSoft: 'rgba(196,63,82,0.10)',
  orange: '#f07e47',
  orangeSoft: 'rgba(240,126,71,0.16)',
  purple: '#7c3aed',
  purpleSoft: 'rgba(124,58,237,0.10)',
};

const FONT = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif';

export type TextOpt = {
  size?: number;
  tone?: string;
  align?: 'left' | 'center' | 'right';
  weight?: 400 | 500 | 600 | 700;
  baseline?: 'alphabetic' | 'middle' | 'top';
  alpha?: number;
};

export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, o: TextOpt = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 500} ${o.size ?? 22}px ${FONT}`;
  ctx.fillStyle = o.tone ?? C.ink;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.baseline ?? 'alphabetic';
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.fillText(s, x, y);
  ctx.restore();
}

export function measure(ctx: CanvasRenderingContext2D, s: string, size = 22, weight: 400 | 500 | 600 | 700 = 500) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}

export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 10) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export type CardOpt = { fill?: string; stroke?: string; dash?: number[]; radius?: number; width?: number };

export function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, o: CardOpt = {}) {
  ctx.save();
  rrect(ctx, x, y, w, h, o.radius ?? 12);
  ctx.fillStyle = o.fill ?? '#fff';
  ctx.fill();
  if (o.stroke) {
    ctx.strokeStyle = o.stroke;
    ctx.lineWidth = o.width ?? 1.5;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.stroke();
  }
  ctx.restore();
}

export function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, tone = C.line, width = 2, dash?: number[]) {
  ctx.save();
  ctx.strokeStyle = tone;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, tone = C.blue, width = 3, head = 10, dash?: number[]) {
  line(ctx, x1, y1, x2, y2, tone, width, dash);
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a - 0.42), y2 - head * Math.sin(a - 0.42));
  ctx.lineTo(x2 - head * Math.cos(a + 0.42), y2 - head * Math.sin(a + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tone: string, ring?: string) {
  ctx.save();
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (ring) {
    ctx.strokeStyle = ring;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

export function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, on = false, tone = C.blue, size = 20) {
  card(ctx, x, y, w, h, { fill: on ? tone : '#fff', stroke: on ? tone : C.line, radius: h / 2, width: 1.5 });
  text(ctx, label, x + w / 2, y + h / 2 + 1, {
    size,
    tone: on ? '#fff' : C.ink2,
    align: 'center',
    baseline: 'middle',
    weight: on ? 600 : 500,
  });
}

/**
 * Horizontal ruler strip. Geometry: x..x+w maps value 0..max.
 * `hi` highlights a value range with the orange band (e.g. the measured box or the extra right part).
 */
export function hRuler(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  max: number,
  opt: {
    h?: number;
    step?: number;
    labelStep?: number;
    tone?: string;
    hi?: [number, number];
    hiTone?: string;
    labels?: string[];
    fontSize?: number;
    origin?: number;
  } = {},
) {
  const h = opt.h ?? 34;
  const step = opt.step ?? max / 8;
  const labelStep = opt.labelStep ?? step * 2;
  const tone = opt.tone ?? C.support;
  card(ctx, x, y, w, h, { fill: C.wood, stroke: C.woodDark, radius: 5, width: 1.2 });
  const sx = (v: number) => x + (v / max) * w;
  if (opt.hi) {
    const [a, b] = opt.hi;
    ctx.save();
    ctx.fillStyle = opt.hiTone ?? 'rgba(240,126,71,0.55)';
    ctx.fillRect(sx(a), y + 1, Math.max(1, sx(b) - sx(a)), h - 2);
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = tone;
  ctx.lineWidth = 1.2;
  for (let v = 0; v <= max + 1e-6; v += step) {
    const big = Math.abs(v / labelStep - Math.round(v / labelStep)) < 1e-6;
    const px = sx(v);
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + (big ? h * 0.55 : h * 0.32));
    ctx.stroke();
  }
  ctx.restore();
  const fs = opt.fontSize ?? 14;
  for (let v = 0; v <= max + 1e-6; v += labelStep) {
    const idx = Math.round(v / labelStep);
    const lab = opt.labels ? opt.labels[idx] : String(Math.round(v));
    if (lab === undefined) continue;
    text(ctx, lab, sx(v), y + h + fs + 1, { size: fs, tone: C.ink2, align: 'center', weight: 600 });
  }
}

/** Vertical ruler strip. Geometry: y..y+h maps value 0..max (0 at top). */
export function vRuler(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  max: number,
  opt: { w?: number; step?: number; labelStep?: number; tone?: string; hi?: [number, number]; fontSize?: number } = {},
) {
  const w = opt.w ?? 34;
  const step = opt.step ?? max / 6;
  const labelStep = opt.labelStep ?? step;
  const tone = opt.tone ?? C.support;
  card(ctx, x, y, w, h, { fill: C.wood, stroke: C.woodDark, radius: 5, width: 1.2 });
  const sy = (v: number) => y + (v / max) * h;
  if (opt.hi) {
    const [a, b] = opt.hi;
    ctx.save();
    ctx.fillStyle = 'rgba(240,126,71,0.55)';
    ctx.fillRect(x + 1, sy(a), w - 2, Math.max(1, sy(b) - sy(a)));
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = tone;
  ctx.lineWidth = 1.2;
  for (let v = 0; v <= max + 1e-6; v += step) {
    const big = Math.abs(v / labelStep - Math.round(v / labelStep)) < 1e-6;
    const py = sy(v);
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + (big ? w * 0.55 : w * 0.32), py);
    ctx.stroke();
  }
  ctx.restore();
  const fs = opt.fontSize ?? 14;
  for (let v = 0; v <= max + 1e-6; v += labelStep) {
    text(ctx, String(Math.round(v)), x + w + 6, sy(v) + fs * 0.35, { size: fs, tone: C.ink2, weight: 600 });
  }
}

/** Draw a rectangle outline with a translucent fill, used for GT / predicted boxes. */
export function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opt: { tone?: string; fill?: string; width?: number; dash?: number[]; label?: string; labelPos?: 'tl' | 'tr' | 'bl' | 'br'; labelSize?: number; labelTone?: string } = {},
) {
  ctx.save();
  if (opt.fill) {
    ctx.fillStyle = opt.fill;
    ctx.fillRect(x, y, w, h);
  }
  ctx.strokeStyle = opt.tone ?? C.green;
  ctx.lineWidth = opt.width ?? 3;
  if (opt.dash) ctx.setLineDash(opt.dash);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
  if (opt.label) {
    const fs = opt.labelSize ?? 17;
    const lx = opt.labelPos === 'tr' || opt.labelPos === 'br' ? x + w : x;
    const ly = opt.labelPos === 'bl' || opt.labelPos === 'br' ? y + h + fs + 3 : y - 7;
    text(ctx, opt.label, lx, ly, { size: fs, tone: opt.labelTone ?? opt.tone ?? C.green, align: opt.labelPos === 'tr' || opt.labelPos === 'br' ? 'right' : 'left', weight: 600 });
  }
}

/** The little "directional caliper": a left-to-right measuring arrow that anchors the theme. */
export function caliper(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, tone = C.blue, opt: { label?: string; size?: number } = {}) {
  arrow(ctx, x, y, x + w, y, tone, 3, 10);
  line(ctx, x, y - 9, x, y + 9, tone, 3);
  line(ctx, x + w, y - 9, x + w, y + 9, tone, 3);
  if (opt.label) text(ctx, opt.label, x + w / 2, y - 9, { size: opt.size ?? 17, tone, align: 'center', weight: 600 });
}

export function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[], size: { w: number; h: number } = { w: W, h: H }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
    cv.width = Math.round(size.w * dpr);
    cv.height = Math.round(size.h * dpr);
    cv.style.width = '100%';
    cv.style.height = 'auto';
    cv.style.display = 'block';
    cv.style.margin = '0';
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);
    draw(ctx, size.w, size.h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/** Placeholder export so the shared kit can ride the widget registry without rendering. */
export const MvKit = () => null;
