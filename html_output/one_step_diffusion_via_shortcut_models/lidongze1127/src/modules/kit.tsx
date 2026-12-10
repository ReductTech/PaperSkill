import { useEffect, useLayoutEffect, useRef } from 'react';
import type { CanvasHTMLAttributes } from 'react';
import { observeCanvas, setupCanvas } from '../lib/canvasKit';

export const C = {
  bg: '#f5f8f0', light: '#b8c9a7', dark: '#76906a', support: '#92400e',
  blue: '#27446e', green: '#228d5c', red: '#c43f52', orange: '#f07e47',
  purple: '#7c3aed', text: '#21324a', muted: '#68778f', border: '#d7deea',
};

export function line(ctx: CanvasRenderingContext2D, x: number, y: number, x2: number, y2: number, color: string, width = 2) {
  path(ctx, [[x, y], [x2, y2]], color, width);
}

export function path(ctx: CanvasRenderingContext2D, points: [number, number][], color: string, width = 2) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  points.slice(1).forEach(point => ctx.lineTo(...point));
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function label(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, color = C.text, size = 19) {
  ctx.font = '600 ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, x2: number, y2: number, color: string, width = 2) {
  const angle = Math.atan2(y2 - y, x2 - x);
  const head = Math.min(12, Math.hypot(x2 - x, y2 - y) / 2);
  line(ctx, x, y, x2, y2, color, width);
  path(ctx, [
    [x2 - head * Math.cos(angle - 0.53), y2 - head * Math.sin(angle - 0.53)],
    [x2, y2],
    [x2 - head * Math.cos(angle + 0.53), y2 - head * Math.sin(angle + 0.53)],
  ], color, width);
}

export function drawPencil(ctx: CanvasRenderingContext2D, x: number, y: number, angle = 0, scale = 1, color = C.blue) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fillRect(-68, -6, 53, 12);
  ctx.fillStyle = '#d8b483';
  ctx.beginPath();
  ctx.moveTo(-15, -6); ctx.lineTo(0, 0); ctx.lineTo(-15, 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.text;
  ctx.beginPath();
  ctx.moveTo(-5, -2); ctx.lineTo(0, 0); ctx.lineTo(-5, 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ddd1b6';
  ctx.fillRect(-68, -6, 6, 12);
  ctx.restore();
}

type CanvasProps = Omit<CanvasHTMLAttributes<HTMLCanvasElement>, 'width' | 'height'> & {
  draw: (ctx: CanvasRenderingContext2D) => void;
  width?: number;
  height?: number;
  label?: string;
};

export function Canvas({ draw, width = 1080, height = 280, label: description, style, ...props }: CanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const context = useRef<CanvasRenderingContext2D | null>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    context.current = setupCanvas(canvas, width, height);
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
  }, [width, height]);
  useLayoutEffect(() => {
    const ctx = context.current;
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, width, height);
    draw(ctx);
    ctx.restore();
    ref.current?.classList.add('is-ready');
  }, [draw, width, height]);
  return <canvas {...props} ref={ref} aria-label={description ?? props['aria-label'] ?? '交互示意'} style={{ display: 'block', ...style }} />;
}

const guides: [number, number][][] = [
  [[130, 96], [205, 84], [270, 53], [330, 42], [389, 58], [449, 77]],
  [[131, 88], [215, 88], [319, 88], [449, 88]],
  [[130, 96], [220, 75], [286, 69], [350, 51], [449, 35]],
  [[130, 96], [254, 54], [355, 62], [449, 76]],
  [[169, 92], [218, 76], [267, 60], [316, 44]],
  [[130, 94], [208, 80], [270, 50], [337, 44], [400, 61], [449, 80]],
  [[150, 92], [242, 74], [345, 74], [449, 92]],
  [[130, 90], [239, 70], [346, 50], [449, 32]],
  [[130, 92], [205, 92], [280, 92], [355, 92], [449, 92]],
  [[166, 82], [235, 82], [305, 82], [374, 82], [449, 82]],
];

function at(points: [number, number][], fraction: number): [number, number] {
  const index = Math.min(points.length - 2, Math.floor(fraction * (points.length - 1)));
  const weight = fraction * (points.length - 1) - index;
  const [x, y] = points[index];
  const [x2, y2] = points[index + 1];
  return [x + (x2 - x) * weight, y + (y2 - y) * weight];
}

type SceneKind = number | 'local' | 'shortcut';

function drawBoard(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, 560, 140);
  ctx.fillStyle = '#e4e9db';
  ctx.fillRect(74, 20, 412, 100);
  ctx.strokeStyle = '#a1b296';
  ctx.strokeRect(74, 20, 412, 100);
  for (const y of [31, 107, 114]) line(ctx, 83, y, 477, y, '#cdd8c6', 1);
}

function drawScene(ctx: CanvasRenderingContext2D, scene: SceneKind, progress: number) {
  drawBoard(ctx);
  const chapter = typeof scene === 'number' ? scene : 1;
  const guide = guides[chapter - 1];
  const end = guide[guide.length - 1];
  path(ctx, guide, C.dark, 2.5);
  if (chapter === 3) path(ctx, [[185, 37], [286, 69], [403, 106]], C.border, 2);
  if (chapter === 2 || chapter >= 8) {
    for (let i = 0; i <= 7; i++) {
      const [x, y] = at(guide, i / 7);
      line(ctx, x, y - 10, x, y + 7, C.dark, 1.5);
    }
  }

  let position = at(guide, progress);
  if (scene === 'shortcut') {
    const start = guide[0];
    position = at([start, end], progress);
    line(ctx, ...start, ...position, C.green, 3);
  } else if (scene === 'local') {
    const rounded = Math.floor(progress * 8) / 8;
    const endPoint = at(guide, rounded);
    position = endPoint;
    const points = Array.from({ length: Math.floor(rounded * 8) + 1 }, (_, i) => at(guide, i / 8));
    path(ctx, points, C.blue, 3);
    if (progress > 0.3) {
      ctx.setLineDash([5, 5]);
      const [x0, y0] = guide[0];
      const [x1, y1] = guide[1];
      const tangentEndY = y0 + (end[0] - x0) * (y1 - y0) / (x1 - x0);
      line(ctx, x0, y0, end[0], tangentEndY, C.red, 1.6);
      ctx.setLineDash([]);
      dot(ctx, end[0], tangentEndY, 4, C.red);
    }
  } else if (chapter === 9 || chapter === 10) {
    position = at(guide, progress * (chapter === 9 ? 0.54 : 0.78));
    if (progress > 0.96) line(ctx, position[0], position[1] - 12, position[0], position[1] + 7, C.blue, 3);
  } else {
    const points = Array.from({ length: 25 }, (_, i) => at(guide, i / 24 * progress));
    path(ctx, points, C.blue, 2.7);
    if (chapter === 4 && progress > 0.95) line(ctx, ...guide[0], ...end, C.green, 2);
  }
  dot(ctx, ...end, 4.2, C.green);
  drawPencil(ctx, ...position, 0.49, 0.91);
}

export function WorkshopScene({ scene }: { scene: SceneKind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = setupCanvas(canvas, 560, 140);
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    const paint = (now: number) => {
      const progress = motion.matches ? 1 : Math.min(1, (now % 3100) / 2450);
      drawScene(ctx, scene, progress);
      canvas.classList.add('is-ready');
      if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(paint);
    };
    const stop = () => cancelAnimationFrame(frame);
    const refresh = () => {
      stop();
      if (visible && !document.hidden) paint(performance.now());
    };
    drawScene(ctx, scene, motion.matches ? 1 : 0);
    canvas.classList.add('is-ready');
    const disconnect = observeCanvas(canvas, () => { visible = true; refresh(); }, () => { visible = false; stop(); });
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      stop();
      disconnect();
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [scene]);
  return <canvas ref={ref} aria-label="木作弧线放样示意" />;
}
