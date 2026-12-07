// fishKit 路 钓鱼场景共用画布套件（analogy 类比卡与 hero 对比面板共用）
// 语义配色沿用 tokens.css：blue = 引导/当前，green = 论文方法/成功，
// red = 旧方法/失败，orange = 阈值/强调，purple = 辅助机制。
import { useEffect, useRef } from 'react';

export const P = {
  water: '#eaf1e3',
  water2: '#dfead6',
  grid: 'rgba(39, 68, 110, 0.14)',
  bank: '#d9c9a8',
  ink: '#21324a',
  muted: '#68778f',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
  hook: '#8c9bad',
  fish: '#6f8f74',
  tail: '#5d7d63',
  eye: '#1f2f3d',
};

export const FONT = '"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const ease = (t: number): number => {
  const v = clamp(t, 0, 1);
  return v * v * (3 - 2 * v);
};

/** requestAnimationFrame 循环 + 出屏暂停 + 尊重 prefers-reduced-motion。 */
export function useScene(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, t: number) => void) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let running = false;
    let origin = 0;
    const tick = (now: number) => {
      if (!running) return;
      if (!origin) origin = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawRef.current(ctx, reduced ? 1560 : now - origin);
      raf = requestAnimationFrame(tick);
    };
    const startLoop = () => {
      if (running) return;
      running = true;
      origin = 0;
      raf = requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(canvas);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawRef.current(ctx, reduced ? 1560 : 0);
    // components.css 里 canvas 默认 opacity:0，只有带 .is-ready 才显形。
    // 首帧画完立刻加类，否则类比卡与 hero 的动画画布永远透明（正文模块是 SVG，不受影响）。
    canvas.classList.add('is-ready');
    // 截图/静音模式：?still=1 只画首帧，不启动循环（无头浏览器等不到无限动画的静止帧）。
    const still = typeof window !== 'undefined'
      && new URLSearchParams(window.location.search).get('still') === '1';
    if (!still) startLoop();

    return () => {
      stopLoop();
      if (io) io.disconnect();
    };
  }, [w, h]);

  return ref;
}

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/** 水面：渐变水色 + 细格（水域划格）+ 岸线。 */
export function scene(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f0f5e9');
  g.addColorStop(1, P.water2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = P.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 28; x < w; x += 28) {
    ctx.moveTo(x + 0.5, 8);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = 38; y < h; y += 30) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
  }
  ctx.stroke();

  ctx.fillStyle = P.bank;
  ctx.fillRect(0, 0, w, 8);
  ctx.fillStyle = 'rgba(39, 68, 110, 0.1)';
  ctx.fillRect(0, 8, w, 2);
}

export function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  o: { color?: string; size?: number; align?: CanvasTextAlign; bold?: boolean; alpha?: number } = {}
) {
  ctx.save();
  ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.fillStyle = o.color || P.ink;
  ctx.font = `${o.bold ? '700 ' : '500 '}${o.size || 12}px ${FONT}`;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function fish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  dir = 1,
  color = P.fish,
  alpha = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-19, -6);
  ctx.lineTo(-19, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.eye;
  ctx.beginPath();
  ctx.arc(7, -1.6, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function boat(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.lineTo(19, 0);
  ctx.lineTo(13, 9);
  ctx.lineTo(-13, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -11, 4, 11);
  ctx.beginPath();
  ctx.moveTo(2, -11);
  ctx.lineTo(15, -3);
  ctx.lineTo(2, -3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function buoy(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 4.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 1.2 * s, y - 9 * s, 2.4 * s, 8 * s);
  ctx.restore();
}

export function hook(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 22 * s);
  ctx.lineTo(x, y - 7 * s);
  ctx.quadraticCurveTo(x, y, x - 7 * s, y - 3 * s);
  ctx.stroke();
  ctx.restore();
}

export function line(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
  dash: number[] = []
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  o: { dash?: boolean; width?: number; alpha?: number; fill?: boolean } = {}
) {
  ctx.save();
  ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  if (o.fill) {
    ctx.fillStyle = color;
    ctx.globalAlpha *= 0.1;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha /= 0.1;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = o.width || 2;
  ctx.setLineDash(o.dash ? [6, 5] : []);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export function ripple(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** 拖网：两角点之间的网格。 */
export function net(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cols: number,
  rows: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= cols; i += 1) {
    const x = lerp(x1, x2, i / cols);
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
  }
  for (let j = 0; j <= rows; j += 1) {
    const y = lerp(y1, y2, j / rows);
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** 底部条：一行说明 + 一条进度/耗时量条。 */
export function footer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  value: string,
  tone: 'red' | 'green' | 'blue' | 'orange' | 'purple',
  frac: number
) {
  const y0 = h - 30;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fillRect(0, y0, w, 30);
  ctx.strokeStyle = 'rgba(39, 68, 110, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y0 + 0.5);
  ctx.lineTo(w, y0 + 0.5);
  ctx.stroke();
  ctx.restore();

  const toneColor =
    tone === 'red' ? P.red : tone === 'green' ? P.green : tone === 'blue' ? P.blue : tone === 'purple' ? P.purple : P.orange;
  label(ctx, text, 14, y0 + 14, { size: 11.5, color: P.muted });
  label(ctx, value, w - 14, y0 + 14, { size: 11.5, color: toneColor, align: 'right', bold: true });

  const by = y0 + 19;
  ctx.fillStyle = 'rgba(39, 68, 110, 0.12)';
  rr(ctx, 14, by, w - 28, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = toneColor;
  const bw = (w - 28) * clamp(frac, 0, 1);
  if (bw > 1) {
    rr(ctx, 14, by, bw, 7, 3.5);
    ctx.fill();
  }
}
