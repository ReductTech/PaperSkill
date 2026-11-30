import React, { useEffect, useRef, useState } from 'react';
import { clamp, setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

const W = 1080, H = 280;
function curveY(t: number) { return 86 + 116 * Math.exp(-t * 2.25); }
function drawRateDistortion(ctx: CanvasRenderingContext2D, preference: number) {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#f5f8f0'; ctx.fillRect(0, 0, W, H);
  const left = 105, right = 690, top = 44, bottom = 226, span = right - left;
  ctx.strokeStyle = '#d7deea'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(left, bottom); ctx.lineTo(left, top); ctx.lineTo(right, top); ctx.stroke();
  ctx.fillStyle = '#68778f'; ctx.font = '20px sans-serif';
  ctx.fillText('码率 R', 50, 54); ctx.fillText('失真 D', 48, 252); ctx.fillText('更高码率 →', 520, 258);

  // Shaded attainable region and the illustrative frontier.
  ctx.beginPath(); ctx.moveTo(left + 20, bottom - 8);
  for (let i = 0; i <= 100; i++) { const t = i / 100; ctx.lineTo(left + 20 + span * t, curveY(t)); }
  ctx.lineTo(right, bottom - 8); ctx.closePath(); ctx.fillStyle = 'rgba(39,68,110,.08)'; ctx.fill();
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100; const x = left + 20 + span * t; const y = curveY(t); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.strokeStyle = '#27446e'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();

  const x = left + 20 + span * preference, y = curveY(preference);
  // Tangent orientation changes with the selected point, echoing the slope −1/λ.
  const dyDx = (-116 * 2.25 * Math.exp(-preference * 2.25)) / span;
  const length = 72, dx = length / Math.sqrt(1 + dyDx * dyDx), dy = dyDx * dx;
  ctx.save(); ctx.setLineDash([8, 7]); ctx.strokeStyle = '#f07e47'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = 'rgba(240,126,71,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, bottom - 5); ctx.moveTo(left + 4, y); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#f07e47'; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();

  ctx.fillStyle = '#21324a'; ctx.font = 'bold 24px sans-serif'; ctx.fillText('概念示意', 760, 76);
  ctx.font = '22px sans-serif'; ctx.fillStyle = preference < .35 ? '#c43f52' : preference > .7 ? '#228d5c' : '#27446e';
  ctx.fillText(preference < .35 ? '偏省码率' : preference > .7 ? '偏保留细节' : '中间折中', 760, 120);
  ctx.fillStyle = '#68778f'; ctx.font = '20px sans-serif'; ctx.fillText('橙色切线随工作点转动', 760, 158); ctx.fillText('不对应论文实测坐标', 760, 190);
}

export const RateDistortion: React.FC<WidgetProps> = ({ chapterId, moduleId }) => {
  const ref = useRef<HTMLCanvasElement>(null); const [preference, setPreference] = useState(.5);
  const targetRef = useRef(.5); const currentRef = useRef(.5); const animateRef = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = setupCanvas(canvas, W, H); let raf = 0;
    const tick = () => {
      raf = 0; currentRef.current += (targetRef.current - currentRef.current) * .2;
      if (Math.abs(targetRef.current - currentRef.current) < .002) currentRef.current = targetRef.current;
      drawRateDistortion(ctx, currentRef.current);
      if (currentRef.current !== targetRef.current) raf = requestAnimationFrame(tick);
    };
    animateRef.current = () => { if (!raf) raf = requestAnimationFrame(tick); };
    drawRateDistortion(ctx, currentRef.current); canvas.classList.add('is-ready');
    return () => { if (raf) cancelAnimationFrame(raf); animateRef.current = () => {}; };
  }, []);
  const changePreference = (value: number) => { const next = clamp(value, 0, 1); targetRef.current = next; setPreference(next); animateRef.current(); };
  const feedback = preference < .35 ? '更偏省码率，允许更多失真。' : preference > .7 ? '更重视降低失真，通常需要更多码率。' : '沿前沿连续移动，橙色切线也随之变化。';
  return <div>
    <canvas id={`cv-${chapterId}-${moduleId}`} ref={ref} width={W} height={H} />
    <div className="ctrl"><label htmlFor={`rd-${chapterId}-${moduleId}`}>率失真偏好 <span className="val">{Math.round(preference * 100)}%</span></label>
      <input id={`rd-${chapterId}-${moduleId}`} type="range" min="0" max="1" step="0.01" value={preference}
        onInput={e => changePreference(Number(e.currentTarget.value))} onChange={e => changePreference(Number(e.currentTarget.value))} /></div>
    <div className={`feedback ${preference < .35 ? 'bad' : preference > .7 ? 'good' : ''}`}>{feedback}</div>
  </div>;
};

export default RateDistortion;
