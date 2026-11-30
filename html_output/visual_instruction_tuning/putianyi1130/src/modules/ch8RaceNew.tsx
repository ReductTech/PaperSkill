import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §7-1 四个刻度：把 Table 7 的相关行画成点图。
   横轴 80–95，两条参考线分别标单模型 90.92 与此前最优 91.68；
   点按顺序落位，差值以箭头标出。 */

const W = 1080;
const H = 380;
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

const ROWS = [
  { name: 'GPT-4 2-shot', v: 82.69, note: '纯文本 GPT-4 的少样本成绩，作为外部参照，不含图像输入。', color: C.muted },
  { name: 'LLaVA', v: 90.92, note: '单模型独立作答，不含任何外部参与；这一格才是模型自身的能力。', color: C.blue },
  { name: 'LLaVA + 兜底', v: 90.97, note: 'GPT-4 放弃作答时改用 LLaVA 的预测，只比单模型高 0.05。', color: C.blue },
  { name: 'MM-CoT（此前最优）', v: 91.68, note: '文献报告的成绩，属流程外参照；比单模型高 0.76。', color: C.orange },
  { name: 'LLaVA + 裁判', v: 92.53, note: '两者答案冲突时由 GPT-4 裁定，比单模型高 1.61，含外部模型参与。', color: C.green },
];

const X0 = 300;
const X1 = 1000;
const MIN = 80;
const MAX = 95;

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.3, r = 8) {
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

function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size = 12, color = C.muted, weight = 500) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans SC", system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

const xOf = (v: number) => X0 + ((v - MIN) / (MAX - MIN)) * (X1 - X0);

export const Ch8RaceNew: React.FC<WidgetProps> = () => {
  const [sel, setSel] = useState(4);
  const [run, setRun] = useState(0);
  const selRef = useRef(sel);
  selRef.current = sel;
  const runRef = useRef(0);
  runRef.current = run;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<Array<{ y: number; h: number; i: number }>>([]);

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
    let start = performance.now();
    const draw = (now: number) => {
      const t = Math.min(1, (now - start) / 1400);
      const ease = (x: number) => 1 - Math.pow(1 - x, 3);
      ctx.clearRect(0, 0, W, H);

      /* 坐标轴 */
      const axisY = 300;
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(X0, axisY);
      ctx.lineTo(X1, axisY);
      ctx.stroke();
      for (let v = MIN; v <= MAX; v += 5) {
        const x = xOf(v);
        ctx.beginPath();
        ctx.moveTo(x, axisY);
        ctx.lineTo(x, axisY + 6);
        ctx.stroke();
        label(ctx, String(v), x - 8, axisY + 22, 11, C.muted);
      }
      label(ctx, 'ScienceQA 准确率 %', X0, axisY + 40, 11, C.muted);

      /* 参考线：单模型与此前最优 */
      [
        { v: 90.92, color: C.blue, text: '单模型 90.92' },
        { v: 91.68, color: C.orange, text: '此前最优 91.68' },
      ].forEach((r, ri) => {
        const x = xOf(r.v);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 0.55;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x, 40);
        ctx.lineTo(x, axisY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        label(ctx, r.text, ri === 0 ? x - 92 : x + 6, ri === 0 ? 24 : 40, 10, r.color, 600);
      });

      hitRef.current = [];
      ROWS.forEach((r, i) => {
        const y = 64 + i * 44;
        const on = i === selRef.current;
        const tRow = Math.max(0, Math.min(1, ease(t) * 1.6 - i * 0.1));
        const x = xOf(r.v);
        const cur = X0 + (x - X0) * tRow;

        if (on) {
          card(ctx, 260, y - 26, 760, 38, 'rgba(39,68,110,0.05)', 'rgba(39,68,110,0.12)', 1, 6);
        }
        label(ctx, r.name, 28, y - 2, 12.5, on ? C.ink : C.muted, on ? 700 : 500);

        ctx.strokeStyle = 'rgba(39,68,110,0.14)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(X0, y - 6);
        ctx.lineTo(cur, y - 6);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cur, y - 6, on ? 8 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();
        if (on) {
          ctx.strokeStyle = C.paper;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        label(ctx, r.v.toFixed(2), Math.min(x + 14, X1 + 10), y - 1, on ? 15 : 12.5, r.color, on ? 700 : 600);
        hitRef.current.push({ y: y - 26, h: 38, i });
      });

      /* 差值标注 */
      if (t > 0.75) {
        const a = xOf(82.69);
        const b = xOf(90.92);
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a, 86);
        ctx.lineTo(b, 86);
        ctx.stroke();
        label(ctx, '+8.23（换模型）', (a + b) / 2 - 40, 80, 10, C.green, 600);
        const c = xOf(90.92);
        const d = xOf(92.53);
        ctx.beginPath();
        ctx.moveTo(c, 262);
        ctx.lineTo(d, 262);
        ctx.stroke();
        label(ctx, '+1.61（加裁判）', (c + d) / 2 - 30, 278, 10, C.green, 600);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    start = performance.now();
    return () => cancelAnimationFrame(raf);
  }, [run]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const hit = hitRef.current.find((h) => y >= h.y && y <= h.y + h.h);
    if (hit) setSel(hit.i);
  };

  return (
    <div>
      <canvas ref={canvasRef} onClick={onClick} style={{ width: '100%', display: 'block', cursor: 'pointer' }} />
      <div className="ctrl">
        <label>口径</label>
        <div className="chip-row">
          <button className="chip active" onClick={() => { setRun((r) => r + 1); setSel(4); }}>再跑一次</button>
        </div>
      </div>
      <div className={`feedback ${sel === 0 ? 'warn' : sel === 4 ? 'good' : ''}`}>{ROWS[sel].note}</div>
    </div>
  );
};
