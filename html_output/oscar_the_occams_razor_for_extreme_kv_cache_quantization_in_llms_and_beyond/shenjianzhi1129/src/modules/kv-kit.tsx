import React from 'react';
import { setupCanvas, observeCanvas } from '../lib/canvasKit';

// ---------------------------------------------------------------------------
// kv-kit — shared Canvas drawing kit for the OScaR tutorial.
// Soup-kitchen metaphor: pot, bowls, ladle, clumps, salt, jars, flames,
// bars and labels. Every widget imports helpers from './kv-kit'.
// ---------------------------------------------------------------------------

export const KV = {
  bg: '#faf6ee',
  floor: '#d8c3a5',
  floorDark: '#8f765a',
  broth: '#e8d3a8',
  pot: '#4a4f57',
  ink: '#2b2620',
  muted: '#7c7264',
  border: '#e6dccb',
  blue: '#2f5d8a',
  green: '#2f7d4f',
  red: '#c0453f',
  orange: '#e07a3f',
  purple: '#7b4bb7',
  card: '#ffffff',
};

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function clearScene(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = KV.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = KV.floor;
  ctx.fillRect(0, h - 26, w, 26);
  ctx.strokeStyle = KV.floorDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, h - 26);
  ctx.lineTo(w, h - 26);
  ctx.stroke();
}

export function drawPot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: number
): void {
  ctx.fillStyle = KV.pot;
  ctx.strokeStyle = KV.floorDark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, y);
  ctx.lineTo(x + w * 0.92, y);
  ctx.quadraticCurveTo(x + w, y + h, x + w * 0.5, y + h);
  ctx.quadraticCurveTo(x, y + h, x + w * 0.08, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const f = Math.max(0, Math.min(1, fill));
  if (f > 0) {
    ctx.fillStyle = KV.broth;
    ctx.fillRect(x + 8, y + h - (h - 12) * f, w - 16, (h - 12) * f);
  }
  ctx.strokeStyle = KV.pot;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, y);
  ctx.lineTo(x - 10, y - 6);
  ctx.moveTo(x + w * 0.92, y);
  ctx.lineTo(x + w + 10, y - 6);
  ctx.stroke();
  ctx.strokeStyle = KV.broth;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y, w * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawBowl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  salt: number
): void {
  ctx.fillStyle = KV.card;
  ctx.strokeStyle = KV.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.quadraticCurveTo(x + w * 0.9, y + h, x + w * 0.5, y + h);
  ctx.quadraticCurveTo(x + w * 0.1, y + h, x, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const s = Math.max(0, Math.min(1, salt));
  ctx.fillStyle = s < 0.3 ? KV.orange : KV.blue;
  ctx.fillRect(x + 4, y + 4, w - 8, Math.max(2, (h - 8) * s));
}

export function drawLadle(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, angle: number = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = KV.green;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(s * 2.2, -s * 1.2);
  ctx.stroke();
  ctx.fillStyle = KV.green;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawClump(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.fillStyle = 'rgba(192,69,63,0.25)';
  ctx.strokeStyle = KV.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y + r * 0.2, r * 0.35, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawSalt(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.fillStyle = KV.card;
  ctx.strokeStyle = KV.orange;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, s * 0.7, s, s * 0.18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = KV.orange;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + s * 0.25 + i * s * 0.1, y + s * 1.2, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawJar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: number): void {
  ctx.fillStyle = 'rgba(123,75,183,0.10)';
  ctx.strokeStyle = KV.purple;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = KV.purple;
  ctx.fillRect(x + 4, y + h - (h - 8) * Math.max(0, Math.min(1, fill)), w - 8, (h - 8) * Math.max(0, Math.min(1, fill)));
  ctx.strokeStyle = KV.purple;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y);
  ctx.lineTo(x + w * 0.8, y);
  ctx.stroke();
}

export function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.fillStyle = 'rgba(224,122,63,0.75)';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - s * 0.6, y + s * 0.8, x, y + s * 1.3);
  ctx.quadraticCurveTo(x + s * 0.6, y + s * 0.8, x, y);
  ctx.fill();
}

export function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ratio: number,
  color: string
): void {
  ctx.fillStyle = KV.border;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(0, Math.min(1, ratio)) * w, h, h / 2);
  ctx.fill();
}

export function drawTarget(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.strokeStyle = KV.green;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.5, y);
  ctx.lineTo(x - r * 0.1, y + r * 0.45);
  ctx.lineTo(x + r * 0.55, y - r * 0.4);
  ctx.stroke();
}

export function drawSceneLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color: string,
  size: number = 13,
  align: CanvasTextAlign = 'left'
): void {
  ctx.fillStyle = color;
  ctx.font = size + 'px "Segoe UI", sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export function drawLegend(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  items: { label: string; color: string }[]
): void {
  let cx = x;
  ctx.font = '12px "Segoe UI", sans-serif';
  items.slice(0, 3).forEach((it) => {
    ctx.fillStyle = it.color;
    ctx.beginPath();
    ctx.arc(cx + 5, y - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = KV.muted;
    ctx.fillText(it.label, cx + 14, y);
    cx += 20 + ctx.measureText(it.label).width;
  });
}

export function useKvCanvas(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void,
  W: number,
  H: number
): React.RefObject<HTMLCanvasElement> {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const drawRef = React.useRef(draw);
  drawRef.current = draw;
  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, W, H);
    } catch {
      return;
    }
    let raf: number | null = null;
    const tick = () => {
      drawRef.current(ctx, W, H, performance.now() / 1000);
      if (!canvas.classList.contains('is-ready')) canvas.classList.add('is-ready');
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf === null) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
    };
    const disconnect = observeCanvas(canvas, start, stop);
    return () => {
      stop();
      disconnect();
    };
  }, [W, H]);
  return ref;
}

export const KvKit: React.FC<{ chapterId: string; moduleId: string }> = () => null;
export default KvKit;
