// hero-old 路 封面左栏（520×140，无控件，2.6 s 循环）
// 旧办法：小船拖着网，一格一格刮过整片水域；底部红色耗时条一路涨满。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, fish, boat, net, line, label, ripple, clamp, ease, lerp } from './fishKit';

const W = 520;
const H = 140;
const LOOP = 2600;
const BAND = { x: 16, y: 14, w: 488, h: 72 };
const COLS = 6;
const ROWS = 2;
const CELLS = COLS * ROWS;

const FISH: [number, number][] = [
  [70, 38],
  [152, 62],
  [250, 34],
  [332, 66],
  [420, 40],
  [470, 64],
];

function cellCenter(i: number) {
  const cw = BAND.w / COLS;
  const ch = BAND.h / ROWS;
  const row = Math.floor(i / COLS);
  const col = row % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS);
  return { x: BAND.x + (col + 0.5) * cw, y: BAND.y + (row + 0.5) * ch };
}

export const HeroOld: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(39, 68, 110, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(BAND.x, BAND.y, BAND.w, BAND.h);
    for (let c = 1; c < COLS; c += 1) {
      ctx.beginPath();
      ctx.moveTo(BAND.x + (c * BAND.w) / COLS, BAND.y);
      ctx.lineTo(BAND.x + (c * BAND.w) / COLS, BAND.y + BAND.h);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(BAND.x, BAND.y + BAND.h / 2);
    ctx.lineTo(BAND.x + BAND.w, BAND.y + BAND.h / 2);
    ctx.stroke();
    ctx.restore();

    FISH.forEach(([fx, fy]) => fish(ctx, fx, fy, 0.7, 1, P.fish, 0.8));

    const slot = p * CELLS;
    const i = Math.min(CELLS - 1, Math.floor(slot));
    const from = cellCenter(i);
    const to = cellCenter((i + 1) % CELLS);
    const f = ease(clamp((slot - i - 0.55) / 0.45, 0, 1));
    const x = lerp(from.x, to.x, f);
    const y = lerp(from.y, to.y, f);

    const cw = BAND.w / COLS;
    const ch = BAND.h / ROWS;
    net(ctx, x - cw / 2, y - ch / 2, x + cw / 2, y + ch / 2, 3, 2, P.red, 0.5);
    ripple(ctx, x, y, 15 + 6 * f, P.red, 0.2);
    boat(ctx, x, y - 10, 0.6, P.red);

    label(ctx, '旧办法：逐格拖网', 16, 104, { size: 11.5, color: P.red, bold: true });
    label(ctx, '≈ 2 秒/图', 504, 104, { size: 11.5, color: P.red, align: 'right', bold: true });

    ctx.fillStyle = 'rgba(39, 68, 110, 0.12)';
    ctx.fillRect(16, 110, 488, 12);
    ctx.fillStyle = P.red;
    ctx.fillRect(16, 110, 488 * (0.12 + 0.86 * p), 12);
    line(ctx, 16, 110, 16, 122, P.red, 1);
  });
  return <canvas ref={ref} />;
};

export default HeroOld;
