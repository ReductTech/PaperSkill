// Shared drawing kit for the Griffon v2 deck (print-shop viewing table metaphor).
// Body canvas is composed at 1472 x 622 CSS px, the exact body slot of the slide.
import React, { useEffect, useRef } from 'react';

export const W = 1472;
export const H = 622;

export const C = {
  ink: '#21324a',
  ink2: '#4d5c74',
  muted: '#68778f',
  line: '#d7deea',
  faint: '#eef2f7',
  paper: '#f7f4ec',
  kraft: '#e6dcc6',
  kraft2: '#cfc0a2',
  blue: '#27446e',
  blueSoft: 'rgba(39,68,110,0.10)',
  green: '#228d5c',
  greenSoft: 'rgba(34,141,92,0.12)',
  red: '#c43f52',
  redSoft: 'rgba(196,63,82,0.10)',
  orange: '#e8743c',
  orangeSoft: 'rgba(232,116,60,0.13)',
  purple: '#7c3aed',
  purpleSoft: 'rgba(124,58,237,0.10)',
  yellow: '#c07100',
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

export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  o: TextOpt = {},
) {
  ctx.save();
  ctx.font = `${o.weight ?? 500} ${o.size ?? 28}px ${FONT}`;
  ctx.fillStyle = o.tone ?? C.ink;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.baseline ?? 'alphabetic';
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.fillText(s, x, y);
  ctx.restore();
}

export function measure(ctx: CanvasRenderingContext2D, s: string, size = 28, weight: 500 | 400 | 600 | 700 = 500) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}

/** Greedy wrap by measured width; keeps CJK phrases from breaking on punctuation. */
export function wrap(
  ctx: CanvasRenderingContext2D,
  s: string,
  maxWidth: number,
  size = 28,
  weight: 500 | 400 | 600 | 700 = 500,
) {
  const out: string[] = [];
  let line = '';
  for (const ch of s) {
    if (ch === '\n') {
      out.push(line);
      line = '';
      continue;
    }
    const test = line + ch;
    if (measure(ctx, test, size, weight) > maxWidth && line) {
      out.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) out.push(line);
  return out;
}

export function rrect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 10,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export type CardOpt = {
  fill?: string;
  stroke?: string;
  dash?: number[];
  radius?: number;
  width?: number;
  shadow?: boolean;
};

export function card(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  o: CardOpt = {},
) {
  ctx.save();
  if (o.shadow) {
    ctx.shadowColor = 'rgba(25,42,70,0.10)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
  rrect(ctx, x, y, w, h, o.radius ?? 14);
  ctx.fillStyle = o.fill ?? '#fff';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (o.stroke) {
    ctx.strokeStyle = o.stroke;
    ctx.lineWidth = o.width ?? 1.4;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.stroke();
  }
  ctx.restore();
}

export function arrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tone = C.blue,
  width = 3,
  head = 10,
  dash?: number[],
) {
  ctx.save();
  ctx.strokeStyle = tone;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a - 0.42), y2 - head * Math.sin(a - 0.42));
  ctx.lineTo(x2 - head * Math.cos(a + 0.42), y2 - head * Math.sin(a + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tone: string) {
  ctx.save();
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Pill button drawn on canvas, used for selectable legends. */
export function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  on = false,
  tone = C.blue,
) {
  card(ctx, x, y, w, h, {
    fill: on ? tone : '#fff',
    stroke: on ? tone : C.line,
    radius: h / 2,
    width: 1.4,
  });
  text(ctx, label, x + w / 2, y + h / 2 + 1, {
    size: 26,
    tone: on ? '#fff' : C.ink2,
    align: 'center',
    baseline: 'middle',
    weight: on ? 600 : 500,
  });
}

/** Dashed crop marks, the print-shop cue reused across chapters. */
export function cropMarks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone = C.muted,
  len = 14,
) {
  ctx.save();
  ctx.strokeStyle = tone;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([]);
  const corner = (cx: number, cy: number, sx: number, sy: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * len);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * len, cy);
    ctx.stroke();
  };
  corner(x, y, 1, 1);
  corner(x + w, y, -1, 1);
  corner(x, y + h, 1, -1);
  corner(x + w, y + h, -1, -1);
  ctx.restore();
}

export function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: unknown[],
  size: { w: number; h: number } = { w: W, h: H },
) {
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
export const GvKit = () => null;
