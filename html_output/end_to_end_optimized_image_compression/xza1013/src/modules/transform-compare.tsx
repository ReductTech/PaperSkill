import React, { useEffect, useRef, useState } from 'react';
import { clamp, setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

const W = 1080, H = 280;
type Mode = 'fixed' | 'nonlinear';

function drawTransform(ctx: CanvasRenderingContext2D, mode: Mode, strength: number) {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#f5f8f0'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b8c9a7'; ctx.fillRect(34, 42, 620, 194);
  ctx.strokeStyle = '#76906a'; ctx.lineWidth = 4; ctx.strokeRect(54, 62, 580, 154);
  const amplitude = mode === 'nonlinear' ? strength * 18 : 0;
  ctx.strokeStyle = mode === 'nonlinear' ? 'rgba(124,58,237,.58)' : 'rgba(39,68,110,.52)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const baseX = 68 + i * 75;
    ctx.beginPath();
    for (let y = 66; y <= 212; y += 4) {
      const envelope = Math.sin((baseX - 68) / 520 * Math.PI);
      const warp = amplitude * envelope * Math.sin(y / 28 + strength * 2.2);
      const x = baseX + warp;
      if (y === 66) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The highlighted feature point follows the slider continuously; the grid
  // bends around it instead of jumping between a handful of preset drawings.
  const markerY = 84 + strength * 112;
  const markerX = 250 + (mode === 'nonlinear' ? amplitude * .65 * Math.sin(markerY / 28 + strength * 2.2) : 0);
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(76, 164); ctx.bezierCurveTo(190, 164 - amplitude, 300, 172 + amplitude, 420, 138); ctx.bezierCurveTo(510, 112 - amplitude, 570, 146 + amplitude, 618, 132); ctx.stroke();
  ctx.fillStyle = '#f07e47'; ctx.beginPath(); ctx.arc(markerX, markerY, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = '#21324a'; ctx.font = '22px sans-serif'; ctx.fillText('原图中的连续边缘', 54, 30);
  ctx.font = 'bold 25px sans-serif'; ctx.fillText(mode === 'fixed' ? '固定线性坐标' : `学习坐标 · 弯曲 ${Math.round(strength * 100)}%`, 700, 78);
  ctx.fillStyle = mode === 'fixed' ? '#c43f52' : '#228d5c'; ctx.font = '21px sans-serif';
  ctx.fillText(mode === 'fixed' ? '网格保持平直' : '网格连续弯曲，潜码位置同步移动', 700, 122);
  ctx.fillStyle = '#68778f'; ctx.fillText('示意变换，不代表实测潜码', 700, 164);
}

export const TransformCompare: React.FC<WidgetProps> = ({ chapterId, moduleId }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('nonlinear');
  const [strength, setStrength] = useState(.48);
  const modeRef = useRef<Mode>('nonlinear');
  const targetRef = useRef(.48);
  const currentRef = useRef(.48);
  const animateRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = setupCanvas(canvas, W, H); let raf = 0;
    const tick = () => {
      raf = 0;
      currentRef.current += (targetRef.current - currentRef.current) * .2;
      if (Math.abs(targetRef.current - currentRef.current) < .002) currentRef.current = targetRef.current;
      drawTransform(ctx, modeRef.current, currentRef.current);
      if (currentRef.current !== targetRef.current) raf = requestAnimationFrame(tick);
    };
    animateRef.current = () => { if (!raf) raf = requestAnimationFrame(tick); };
    drawTransform(ctx, modeRef.current, currentRef.current); canvas.classList.add('is-ready');
    return () => { if (raf) cancelAnimationFrame(raf); animateRef.current = () => {}; };
  }, []);

  const chooseMode = (next: Mode) => { modeRef.current = next; setMode(next); animateRef.current(); };
  const changeStrength = (value: number) => { const next = clamp(value, 0, 1); targetRef.current = next; setStrength(next); animateRef.current(); };
  const feedback = mode === 'fixed'
    ? '固定线性网格不随位置弯曲；切到学习非线性，滑块会连续改变坐标变换。'
    : `拖动中：非线性变换强度为 ${Math.round(strength * 100)}%，网格曲线和特征点都平滑移动。`;

  return <div>
    <div className="ctrl">
      <button className={`chip ${mode === 'fixed' ? 'active' : ''}`} onClick={() => chooseMode('fixed')}>固定线性</button>
      <button className={`chip ${mode === 'nonlinear' ? 'active' : ''}`} onClick={() => chooseMode('nonlinear')}>学习非线性</button>
      <label htmlFor={`warp-${chapterId}-${moduleId}`}>变换强度 <span className="val">{Math.round(strength * 100)}%</span></label>
      <input id={`warp-${chapterId}-${moduleId}`} type="range" min="0" max="1" step="0.01" value={strength}
        onInput={e => changeStrength(Number(e.currentTarget.value))} onChange={e => changeStrength(Number(e.currentTarget.value))} />
    </div>
    <canvas id={`cv-${chapterId}-${moduleId}`} ref={ref} width={W} height={H} />
    <div className={`feedback ${mode === 'nonlinear' ? 'good' : 'bad'}`}>{feedback}</div>
  </div>;
};

export default TransformCompare;
