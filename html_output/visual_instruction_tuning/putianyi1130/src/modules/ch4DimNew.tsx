import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §4-1 维度对齐：逐块扫描 CLIP 网格 → 线性投影 → 视觉 token → 与文本 token 拼接。
   滑杆改变输出维度；高度平滑过渡，接缝在一致时脉冲、不一致时抖动。 */

const W = 1080;
const H = 360;
const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  paper: '#ffffff',
  field: '#f5f8f0',
};

const N = 36;
const TARGET = 4096;
const BAR_TOP = 108;
const BAR_BOT = 244;

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.4, r = 9) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size = 13, color = C.muted, weight = 500) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans SC", system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

export const Ch4DimNew: React.FC<WidgetProps> = () => {
  const [d, setD] = useState(2048);
  const dRef = useRef(d);
  dRef.current = d;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dimAnim = useRef(2048);
  const barH = useRef<number[]>(new Array(N).fill(40));
  const ok = d === TARGET;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, W, H);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    let raf = 0;
    const draw = (now: number) => {
      const dim = dRef.current;
      const good = dim === TARGET;
      const scan = Math.floor(now / 700) % N;
      dimAnim.current += (dim - dimAnim.current) * 0.16;
      const shown = Math.round(dimAnim.current);
      const ratio = dimAnim.current / TARGET;
      const shake = good ? 0 : Math.sin(now / 90) * 1.6;
      ctx.clearRect(0, 0, W, H);

      /* 1. 网格特征 */
      label(ctx, 'CLIP 网格特征 Zv', 40, 46, 13, C.ink, 700);
      label(ctx, `N = ${N} 个图块，每块 d_clip 维`, 40, 66, 11, C.muted);
      for (let i = 0; i < N; i += 1) {
        const r = Math.floor(i / 6);
        const c = i % 6;
        const x = 44 + c * 30;
        const y = 88 + r * 30;
        const active = i === scan;
        ctx.fillStyle = active ? 'rgba(240,126,71,0.85)' : 'rgba(39,68,110,0.14)';
        ctx.fillRect(x, y, 24, 24);
        ctx.strokeStyle = active ? C.orange : 'rgba(39,68,110,0.30)';
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeRect(x + 0.5, y + 0.5, 23, 23);
      }
      label(ctx, '扫描到哪个图块，就映射哪个向量', 40, 292, 11, C.muted);

      /* 2. 线性投影 */
      card(ctx, 268, 84, 190, 176, C.paper, good ? C.green : C.orange, 2, 10);
      label(ctx, '线性投影 W', 284, 108, 13, C.ink, 700);
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 3; c += 1) {
          const active = c === Math.floor((now / 260) % 3);
          ctx.fillStyle = active ? 'rgba(240,126,71,0.28)' : 'rgba(39,68,110,0.05)';
          ctx.fillRect(288 + c * 50, 126 + r * 32, 40, 24);
          ctx.strokeStyle = 'rgba(39,68,110,0.22)';
          ctx.lineWidth = 1;
          ctx.strokeRect(288 + c * 50, 126 + r * 32, 40, 24);
        }
      }
      label(ctx, `d_clip → ${shown}`, 284, 236, 12, good ? C.green : C.orange, 600);
      label(ctx, '逐块相乘', 284, 252, 10, C.muted);

      /* 3. 视觉 token：高度平滑过渡并带波浪 */
      label(ctx, '视觉 token Hv', 500, 46, 13, C.ink, 700);
      label(ctx, `${N} 个 token，每个 ${shown} 维`, 500, 66, 11, good ? C.green : C.orange);
      const targetH = (BAR_BOT - BAR_TOP) * Math.min(1, ratio);
      for (let i = 0; i < N; i += 1) {
        const wave = 0.9 + 0.1 * Math.sin(now / 260 - i * 0.35);
        barH.current[i] += (targetH * wave - barH.current[i]) * 0.18;
        const x = 502 + i * 9;
        const h = Math.max(6, barH.current[i]);
        ctx.fillStyle = good ? 'rgba(34,141,92,0.8)' : 'rgba(240,126,71,0.7)';
        ctx.fillRect(x, BAR_BOT - h, 6, h);
      }
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(500, BAR_BOT + 1);
      ctx.lineTo(840, BAR_BOT + 1);
      ctx.stroke();

      /* 4. 拼接区 */
      label(ctx, '拼进同一条序列', 500, 282, 12, C.ink, 700);
      card(ctx, 500 + shake, 296, 300, 46, good ? 'rgba(34,141,92,0.10)' : 'rgba(240,126,71,0.08)', good ? C.green : C.orange, 2, 8);
      label(ctx, '视觉 token × 36', 514 + shake, 324, 11, good ? C.green : C.orange, 600);
      card(ctx, 830 - shake, 296, 210, 46, C.field, C.line, 1.4, 8);
      label(ctx, '文本 token', 844 - shake, 324, 11, C.muted, 600);

      if (good) {
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(804, 319);
        ctx.lineTo(830, 319);
        ctx.stroke();
        const pulse = 0.5 + 0.5 * Math.sin(now / 260);
        ctx.beginPath();
        ctx.arc(817, 319, 5 + pulse * 3, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34,141,92,${0.5 - pulse * 0.3})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        label(ctx, '可拼接', 790, 306, 11, C.green, 700);
      } else {
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(806, 319);
        ctx.lineTo(828, 319);
        ctx.stroke();
        ctx.setLineDash([]);
        label(ctx, `维度不一致：${shown} ≠ ${TARGET}`, 700, 356, 12, C.red, 700);
      }

      /* 流动点 */
      const t = (now % 2000) / 2000;
      ctx.beginPath();
      ctx.arc(236 + t * 22, 172, 4, 0, Math.PI * 2);
      ctx.fillStyle = C.orange;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(468 + t * 22, 172, 4, 0, Math.PI * 2);
      ctx.fillStyle = good ? C.green : C.orange;
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>
          输出维度 <span className="val">{d}</span>
        </label>
        <input
          type="range"
          min={512}
          max={4096}
          step={256}
          value={d}
          onChange={(e) => setD(Number(e.target.value))}
          aria-label="输出维度"
        />
      </div>
      <div className={`feedback ${ok ? 'good' : 'bad'}`}>
        {ok
          ? '维度一致：36 个视觉 token 的宽度与词嵌入相同，可以直接接在文本 token 前，序列长度等于两者之和。'
          : `当前输出 ${d} 维，与词嵌入的 4096 维不一致；两段序列宽度不同，接不到同一条序列里。投影只改宽度，36 个 token 一个不少。`}
      </div>
    </div>
  );
};
