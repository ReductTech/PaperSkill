import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §7-2 四个数字的口径：三把不同单位的尺子（条 / 相对分 / 题目百分数）
   加一张文献参照卡。点“尝试换算”时，三条虚线被一个红叉打断，说明分母不同。 */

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

const ITEMS = [
  {
    key: '158K',
    value: 158,
    display: '158K',
    unit: '条（样本数）',
    desc: '数据规模',
    color: C.blue,
  },
  {
    key: '85.1',
    value: 85.1,
    display: '85.1',
    unit: '相对分',
    desc: '回答质量',
    color: C.green,
  },
  {
    key: '92.53',
    value: 92.53,
    display: '92.53',
    unit: '%（答对题数 / 总题数）',
    desc: '选择题正确率',
    color: C.orange,
  },
];

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.3, r = 10) {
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

export const Ch1MetricsNew: React.FC<WidgetProps> = () => {
  const [sel, setSel] = useState(1);
  const [attempt, setAttempt] = useState(false);
  const selRef = useRef(sel);
  selRef.current = sel;
  const attemptRef = useRef(attempt);
  attemptRef.current = attempt;
  const startRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    startRef.current = performance.now();
  }, [attempt, sel]);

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
      const t = Math.min(1, (now - startRef.current) / 700);
      const ease = 1 - Math.pow(1 - t, 3);
      const s = selRef.current;
      const trying = attemptRef.current;
      ctx.clearRect(0, 0, W, H);

      label(ctx, '三把尺子，三种单位', 36, 34, 13, C.ink, 700);
      label(ctx, '数值大小不能跨尺比较，只能各自说明', 36, 54, 11, C.muted);

      ITEMS.forEach((it, i) => {
        const x = 40 + i * 300;
        const on = i === s;
        card(ctx, x, 76, 270, 250, on ? 'rgba(39,68,110,0.04)' : C.paper, on ? C.blue : C.line, on ? 2 : 1.2, 12);

        label(ctx, it.key, x + 20, 108, 22, it.color, 800);
        label(ctx, it.unit, x + 20, 132, 11, C.muted, 600);

        /* 竖向刻度尺 */
        const rx = x + 60;
        const top = 156;
        const bottom = 286;
        ctx.strokeStyle = 'rgba(39,68,110,0.12)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(rx, top);
        ctx.lineTo(rx, bottom);
        ctx.stroke();
        for (let k = 0; k <= 4; k += 1) {
          const yy = bottom - ((bottom - top) * k) / 4;
          ctx.strokeStyle = 'rgba(39,68,110,0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(rx - 6, yy);
          ctx.lineTo(rx, yy);
          ctx.stroke();
        }
        /* 标记位置：按各自量纲的归一化比例 */
        const ratio = i === 0 ? 0.55 : i === 1 ? 0.85 : 0.92;
        const my = bottom - (bottom - top) * ratio * ease;
        ctx.beginPath();
        ctx.arc(rx, my, on ? 9 : 6, 0, Math.PI * 2);
        ctx.fillStyle = it.color;
        ctx.fill();
        if (on) {
          ctx.strokeStyle = C.paper;
          ctx.lineWidth = 2;
          ctx.stroke();
          const pulse = 0.5 + 0.5 * Math.sin(now / 300);
          ctx.beginPath();
          ctx.arc(rx, my, 12 + pulse * 5, 0, Math.PI * 2);
          ctx.strokeStyle = `${it.color}66`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        label(ctx, it.desc, x + 20, 300, 12, it.color, 700);
      });

      /* 文献参照卡 */
      card(ctx, 940, 76, 110, 250, C.field, C.line, 1.2, 12);
      label(ctx, '文献参照', 954, 102, 11, C.muted, 600);
      label(ctx, '91.68', 954, 132, 20, C.muted, 800);
      label(ctx, '流程外参照', 954, 162, 10, C.muted, 600);
      label(ctx, '非本文流程', 954, 180, 10, C.muted);

      /* 尝试换算 */
      if (trying) {
        ctx.strokeStyle = 'rgba(196,63,82,0.65)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        for (let i = 0; i < 2; i += 1) {
          ctx.beginPath();
          ctx.moveTo(310 + i * 300, 200);
          ctx.lineTo(340 + i * 300, 200);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        const cx = 540;
        const cy = 200;
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy - 12);
        ctx.lineTo(cx + 12, cy + 12);
        ctx.moveTo(cx + 12, cy - 12);
        ctx.lineTo(cx - 12, cy + 12);
        ctx.stroke();
        label(ctx, '分母不同，不能换算', 476, 238, 11, C.red, 700);
      } else {
        label(ctx, '点“尝试换算”看看会发生什么', 400, 300, 11, C.muted);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const notes = [
    '158K 数的是样本，不是分数；它只说明数据规模，不能当成绩引用。',
    '85.1 是相对分，参照物是以真值描述为输入的纯文本 GPT-4；它衡量回答质量。',
    '92.53 是选择题准确率，分母是题目数，且计算中含 GPT-4 裁判。',
    '91.68 是文献中 MM-CoT 报告的成绩，属流程外参照，与本文流程无关。',
  ];

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>数字</label>
        <div className="chip-row">
          {['158K', '85.1', '92.53', '91.68'].map((k, i) => (
            <button key={k} className={`chip ${i === sel ? 'active' : ''}`} onClick={() => setSel(i)}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="ctrl">
        <label>换算</label>
        <div className="chip-row">
          <button className="chip" onClick={() => setAttempt((a) => !a)}>
            {attempt ? '收起换算' : '尝试换算'}
          </button>
        </div>
      </div>
      <div className={`feedback ${sel === 2 ? 'good' : sel === 0 ? 'warn' : ''}`}>{notes[sel]}</div>
    </div>
  );
};
