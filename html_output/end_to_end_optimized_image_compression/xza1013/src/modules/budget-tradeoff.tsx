import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas, clamp, lerp } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

const W = 1080, H = 280;
function drawBoard(ctx: CanvasRenderingContext2D, budget: number) {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#f5f8f0'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b8c9a7'; ctx.fillRect(36, 36, 630, 208);
  ctx.strokeStyle = '#76906a'; ctx.lineWidth = 4; ctx.strokeRect(58, 58, 586, 164);
  // Tile spacing changes continuously. The red, jagged contour smoothly morphs
  // into the green, cleaner reconstruction as the representation budget grows.
  const step = lerp(74, 25, budget);
  ctx.strokeStyle = 'rgba(39,68,110,.3)'; ctx.lineWidth = 1.5;
  for (let x = 60; x < 650; x += step) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 220); ctx.stroke(); }
  for (let y = 62; y < 220; y += step) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(644, y); ctx.stroke(); }
  const smoothY = (x: number) => 143 + 30 * Math.sin((x - 74) / 170);
  const roughY = (x: number) => 143 + 28 * Math.sin((x - 74) / 170) + 17 * Math.sin(x * .12) * (1 - budget);
  ctx.beginPath();
  for (let x = 70; x <= 638; x += 4) {
    const y = lerp(roughY(x), smoothY(x), budget);
    if (x === 70) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  const contour = budget < .3 ? '#c43f52' : budget > .72 ? '#228d5c' : '#27446e';
  ctx.strokeStyle = contour; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  const tileX = lerp(120, 554, budget), tileY = smoothY(tileX);
  const tileSize = lerp(34, 17, budget);
  ctx.fillStyle = '#92400e'; ctx.fillRect(tileX - tileSize / 2, tileY - tileSize / 2, tileSize, tileSize);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(tileX - tileSize / 2, tileY - tileSize / 2, tileSize, tileSize);
  ctx.fillStyle = '#21324a'; ctx.font = '24px sans-serif'; ctx.fillText('马赛克轮廓', 58, 28);
  ctx.fillStyle = contour; ctx.font = 'bold 25px sans-serif';
  ctx.fillText(budget < .3 ? '粗格 · 轮廓粗糙' : budget > .72 ? '细格 · 轮廓更顺' : '格子与轮廓连续变化', 700, 98);
  ctx.fillStyle = '#68778f'; ctx.font = '21px sans-serif';
  ctx.fillText('拖动时，格距与曲线同步变化', 700, 138);
  ctx.fillText('概念示意，不是实测码率', 700, 178);
}

export const BudgetTradeoff: React.FC<WidgetProps> = ({ chapterId, moduleId }) => {
  const ref = useRef<HTMLCanvasElement>(null); const [budget, setBudget] = useState(.34);
  const targetRef = useRef(.34); const currentRef = useRef(.34); const animateRef = useRef<() => void>(() => {});
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = setupCanvas(c, W, H); let raf = 0;
    const tick = () => {
      raf = 0;
      currentRef.current += (targetRef.current - currentRef.current) * .22;
      if (Math.abs(targetRef.current - currentRef.current) < .002) currentRef.current = targetRef.current;
      drawBoard(ctx, currentRef.current);
      if (currentRef.current !== targetRef.current) raf = requestAnimationFrame(tick);
    };
    animateRef.current = () => { if (!raf) raf = requestAnimationFrame(tick); };
    drawBoard(ctx, currentRef.current); c.classList.add('is-ready');
    return () => { if (raf) cancelAnimationFrame(raf); animateRef.current = () => {}; };
  }, []);
  const message = budget < .3 ? '格子变粗，细节更少。' : budget > .72 ? '细节更完整，但表示更精细。' : '仍在率与失真之间连续折中。';
  const changeBudget = (value: number) => { const next = clamp(value, 0, 1); targetRef.current = next; setBudget(next); animateRef.current(); };
  return <div><canvas id={`cv-${chapterId}-${moduleId}`} ref={ref} width={W} height={H} />
    <div className="ctrl"><label htmlFor={`budget-${chapterId}-${moduleId}`}>表示预算 <span className="val">{Math.round(budget * 100)}%</span></label>
      <input id={`budget-${chapterId}-${moduleId}`} type="range" min="0" max="1" step="0.01" value={budget} onInput={e => changeBudget(Number(e.currentTarget.value))} onChange={e => changeBudget(Number(e.currentTarget.value))} /></div>
    <div className={`feedback ${budget < .3 ? 'bad' : budget > .72 ? 'good' : ''}`}>{message}</div></div>;
};

export default BudgetTradeoff;
