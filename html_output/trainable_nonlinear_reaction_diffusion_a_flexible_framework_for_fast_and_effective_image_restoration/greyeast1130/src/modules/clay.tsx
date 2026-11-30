import { useEffect, useRef } from 'react';
import { observeCanvas } from '../lib/canvasKit';
import { drawTile, palette } from './workbench';

const motions = [
  { name: '刮片刮过陶板表面', tool: 'scraper', axis: 'across' },
  { name: '印模压向陶板刻纹', tool: 'stamp', axis: 'down' },
  { name: '软垫按压陶板上的凸起', tool: 'pad', axis: 'down' },
  { name: '刻刀沿陶板边缘修整', tool: 'blade', axis: 'across' },
  { name: '靠尺沿陶板刻线对齐', tool: 'rule', axis: 'turn' },
  { name: '砂块沿陶板磨过一段', tool: 'pad', axis: 'across' },
  { name: '卡尺贴近陶板轮廓', tool: 'caliper', axis: 'down' },
  { name: '拱形模嵌进陶板刻槽', tool: 'arch', axis: 'down' },
  { name: '宽辊向下挤压陶板', tool: 'roller', axis: 'down' },
  { name: '深度尺平移到下一道刻痕', tool: 'caliper', axis: 'across' },
] as const;

type Tool = typeof motions[number]['tool'];

function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function line(ctx: CanvasRenderingContext2D, path: number[][], color: string, width = 2) {
  ctx.beginPath();
  path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function renderTool(ctx: CanvasRenderingContext2D, tool: Tool) {
  const wood = '#a06c37';
  const lightWood = '#ceaa72';
  const metal = '#5e787b';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (tool) {
    case 'scraper':
      round(ctx, -34, -8, 68, 19, 5, metal);
      round(ctx, -23, -21, 46, 20, 7, wood);
      round(ctx, -18, -19, 36, 4, 2, lightWood);
      line(ctx, [[-29, 8], [29, 8]], '#dae5da');
      return;
    case 'stamp':
      round(ctx, -27, 1, 54, 14, 4, wood);
      round(ctx, -8, -21, 16, 25, 6, lightWood);
      line(ctx, [[-19, 15], [-7, 9], [4, 9], [19, 15]], metal, 2.5);
      return;
    case 'pad':
      round(ctx, -28, -12, 56, 26, 9, wood);
      round(ctx, -29, -3, 58, 15, 7, lightWood);
      line(ctx, [[-24, 8], [24, 8]], '#bd884f', 2);
      return;
    case 'blade':
      round(ctx, -35, -6, 51, 12, 6, wood);
      line(ctx, [[-30, -3], [5, -3]], lightWood, 2);
      line(ctx, [[13, 0], [35, 0], [29, 8]], metal, 3);
      return;
    case 'rule':
      round(ctx, -48, -6, 96, 13, 4, wood);
      for (let i = -38; i <= 38; i += 8) {
        line(ctx, [[i, -3], [i, i % 16 ? 1 : 4]], '#f1dec0', 1.1);
      }
      return;
    case 'caliper':
      round(ctx, -45, -8, 89, 10, 4, metal);
      line(ctx, [[-33, -6], [-33, 16], [-24, 16]], metal, 4);
      line(ctx, [[18, -6], [18, 16], [9, 16]], metal, 4);
      for (let i = -22; i < 36; i += 7) line(ctx, [[i, -6], [i, -2]], '#d7e3d9', 1);
      return;
    case 'arch':
      ctx.beginPath();
      ctx.moveTo(-39, 19);
      ctx.quadraticCurveTo(0, -52, 39, 19);
      ctx.lineWidth = 9;
      ctx.strokeStyle = wood;
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = lightWood;
      ctx.stroke();
      return;
    case 'roller':
      round(ctx, -47, -12, 94, 24, 10, wood);
      round(ctx, -53, -4, 9, 8, 3, metal);
      round(ctx, 44, -4, 9, 8, 3, metal);
      line(ctx, [[-34, -5], [34, -5]], lightWood, 3);
  }
}

function ClayMotion({ index, hero }: { index: number; hero?: 'old' | 'new' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = motions[index];
  const label = hero === 'old' ? '均匀抹平陶板的类比' : hero === 'new' ? '沿方向修整陶板的类比' : motion.name;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(560 * pixelRatio);
    canvas.height = Math.round(140 * pixelRatio);
    ctx.setTransform(canvas.width / 560, 0, 0, canvas.height / 140, 0, 0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame: number | null = null;
    const draw = (raw: number) => {
      const p = (1 - Math.cos(raw * Math.PI * 2)) / 2;
      ctx.clearRect(0, 0, 560, 140);
      ctx.fillStyle = palette.field;
      ctx.fillRect(0, 0, 560, 140);
      line(ctx, [[24, 119], [536, 119]], '#dde7d4', 2);
      line(ctx, [[48, 129], [512, 129]], '#e4ebdf', 1);
      const level = hero === 'old' ? .84 - .73 * p : hero === 'new' ? .84 - .62 * p : .73 - (index === 0 || index === 5 ? .42 * p : 0);
      drawTile(ctx, 123, 22, 316, 103, level, hero === 'old' && p > .45 ? 'smooth' : 'ridge');
      ctx.save();
      if (hero === 'new') {
        ctx.translate(220 + 105 * p, 73 - 27 * Math.sin(Math.PI * p));
        ctx.rotate((p - .5) * .25);
        renderTool(ctx, 'pad');
      } else if (motion.axis === 'across') {
        ctx.translate(180 + 200 * p, hero ? 69 : 68 + index % 3 * 8);
        ctx.rotate(index === 3 ? -.22 : .04);
        renderTool(ctx, motion.tool);
      } else if (motion.axis === 'turn') {
        ctx.translate(286, 68);
        ctx.rotate((1 - p) * -.32);
        renderTool(ctx, motion.tool);
      } else {
        ctx.translate(282 + (index - 4) * 4, 35 + p * 31);
        renderTool(ctx, motion.tool);
      }
      ctx.restore();
      canvas.classList.add('is-ready');
    };

    const tick = (time: number) => {
      draw((time % 3200) / 3200);
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const start = () => {
      if (!reduced.matches && frame === null) frame = requestAnimationFrame(tick);
    };
    draw(.33);
    const disconnect = observeCanvas(canvas, start, stop);
    const syncMotion = () => {
      if (reduced.matches) {
        stop();
        draw(.33);
      } else if (canvas.getClientRects().length > 0) {
        start();
      }
    };
    reduced.addEventListener('change', syncMotion);
    return () => {
      disconnect();
      stop();
      reduced.removeEventListener('change', syncMotion);
    };
  }, [index, hero, motion]);

  return <canvas ref={ref} className="workbench-canvas clay-scene" width={560} height={140} role="img" aria-label={label} />;
}

export function ClayScene({ chapterId }: { chapterId: string }) {
  const index = Number(chapterId.split('-')[1]) - 1;
  return <ClayMotion index={Number.isInteger(index) && index >= 0 && index < motions.length ? index : 0} />;
}

export function HeroOld() {
  return <ClayMotion index={0} hero="old" />;
}

export function HeroNew() {
  return <ClayMotion index={0} hero="new" />;
}
