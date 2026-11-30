import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { setupCanvas } from '../lib/canvasKit';

/* §1 接口的位置。旧路线：每个任务一套专用结构；本文路线：任务写进一句话，
   同一组参数换一句话就换任务。画面按真实交互组织：左侧任务卡、右侧模型、
   中间连线，切换时用流动点表示请求进入模型。 */

const W = 1080;
const H = 306;
const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  field: '#f5f8f0',
  white: '#ffffff',
};

const TASKS = ['分类', '检测', '分割', '描述'];
const ASK = ['把这张图分类', '框出图里的物体', '标出每个像素的类别', '描述这张图'];
const OUT = ['街景，含车辆与行人', '3 个人、1 辆车', '5 个区域', '一辆黑色 SUV 停在车库'];

function card(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  fill: string, stroke: string, lw = 1.5, radius = 8,
) {
  const r = radius;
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

export const Ch2Interface: React.FC<WidgetProps> = () => {
  const [mode, setMode] = useState<'old' | 'new'>('old');
  const [task, setTask] = useState(0);
  const modeRef = useRef(mode);
  const taskRef = useRef(task);
  modeRef.current = mode;
  taskRef.current = task;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<Array<{ x: number; y: number; w: number; h: number; i: number }>>([]);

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
      const m = modeRef.current;
      const active = taskRef.current;
      const phase = (now % 2200) / 2200;
      ctx.clearRect(0, 0, W, H);

      /* 顶部说明 */
      ctx.fillStyle = C.muted;
      ctx.font = '600 14px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('任务', 36, 26);
      ctx.fillText(m === 'old' ? '每个任务一套接口' : '一个接口承接所有任务', 640, 26);

      hitRef.current = [];
      TASKS.forEach((t, i) => {
        const y = 44 + i * 62;
        const on = i === active;
        card(ctx, 36, y, 196, 46, on ? '#eef2f8' : C.white, on ? C.blue : C.line, on ? 2.5 : 1.5);
        ctx.fillStyle = on ? C.blue : C.ink;
        ctx.font = `${on ? 700 : 500} 17px "Noto Sans SC", system-ui, sans-serif`;
        ctx.fillText(t, 56, y + 29);
        ctx.fillStyle = C.muted;
        ctx.font = '13px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(`任务 ${i + 1}`, 168, y + 29);
        hitRef.current.push({ x: 36, y, w: 196, h: 46, i });
      });

      if (m === 'old') {
        TASKS.forEach((t, i) => {
          const y = 44 + i * 62;
          const on = i === active;
          card(ctx, 640, y, 404, 46, on ? 'rgba(196,63,82,0.10)' : 'rgba(196,63,82,0.04)',
            on ? C.red : 'rgba(196,63,82,0.28)', on ? 2.5 : 1.5);
          ctx.fillStyle = on ? C.red : C.muted;
          ctx.font = `${on ? 700 : 500} 16px "Noto Sans SC", system-ui, sans-serif`;
          ctx.fillText(`专用模型 ${'ABCD'[i]}`, 662, y + 29);
          ctx.font = '13px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(196,63,82,0.65)';
          ctx.fillText('结构固定，换任务要换模型', 790, y + 29);

          ctx.beginPath();
          ctx.setLineDash(on ? [] : [5, 6]);
          ctx.strokeStyle = on ? C.red : 'rgba(104,119,143,0.35)';
          ctx.lineWidth = on ? 2.5 : 1.5;
          ctx.moveTo(232, y + 23);
          ctx.lineTo(640, y + 23);
          ctx.stroke();
          ctx.setLineDash([]);
          if (on) {
            const px = 232 + (640 - 232) * phase;
            ctx.beginPath();
            ctx.arc(px, y + 23, 4, 0, Math.PI * 2);
            ctx.fillStyle = C.red;
            ctx.fill();
          }
        });
      } else {
        const bx = 600;
        const by = 86;
        const bw = 444;
        const bh = 150;
        card(ctx, bx, by, bw, bh, 'rgba(34,141,92,0.07)', C.green, 2.5, 12);
        ctx.fillStyle = C.green;
        ctx.font = '700 17px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText('LLaVA 指令接口', bx + 20, by + 30);
        ctx.fillStyle = C.muted;
        ctx.font = '13px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText('同一组参数', bx + 160, by + 30);

        ctx.fillStyle = C.ink;
        ctx.font = '600 16px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(`指令：${ASK[active]}`, bx + 20, by + 68);
        ctx.fillStyle = C.green;
        ctx.font = '600 16px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(`输出：${OUT[active]}`, bx + 20, by + 100);
        ctx.fillStyle = C.muted;
        ctx.font = '13px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText('视觉编码器冻结，只训练投影层', bx + 20, by + 130);

        TASKS.forEach((_, i) => {
          const y = 44 + i * 62 + 23;
          const on = i === active;
          ctx.beginPath();
          ctx.setLineDash(on ? [] : [5, 6]);
          ctx.strokeStyle = on ? C.blue : 'rgba(104,119,143,0.30)';
          ctx.lineWidth = on ? 2.5 : 1.5;
          ctx.moveTo(232, y);
          ctx.bezierCurveTo(380, y, 460, by + bh / 2, bx, by + bh / 2);
          ctx.stroke();
          ctx.setLineDash([]);
          if (on) {
            const t = phase;
            const mt = 1 - t;
            const x = mt * mt * mt * 232 + 3 * mt * mt * t * 380 + 3 * mt * t * t * 460 + t * t * t * bx;
            const yy = mt * mt * mt * y + 3 * mt * mt * t * y + 3 * mt * t * t * (by + bh / 2) + t * t * t * (by + bh / 2);
            ctx.beginPath();
            ctx.arc(x, yy, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = C.orange;
            ctx.fill();
          }
        });
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const hit = hitRef.current.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (hit) setTask(hit.i);
  };

  return (
    <div>
      <canvas ref={canvasRef} onClick={onClick} style={{ width: '100%', display: 'block', cursor: 'pointer' }} />
      <div className="ctrl">
        <label>接口</label>
        <div className="chip-row">
          <button className={`chip ${mode === 'old' ? 'active' : ''}`} onClick={() => setMode('old')}>
            旧：一任务一套
          </button>
          <button className={`chip ${mode === 'new' ? 'active' : ''}`} onClick={() => setMode('new')}>
            新：任务进指令
          </button>
        </div>
      </div>
      <div className={`feedback ${mode === 'old' ? 'bad' : 'good'}`}>
        {mode === 'old'
          ? '旧接口：选一个任务就要一套专属结构，任务指令被写死在模型设计里，接口固定、交互有限（p1 §1）。此处“专用模型 A–D”为教学示意。'
          : '指令接口：任务由一句自然语言给出，同一个模型换一句话就能换任务；被替换的是接口，模型能力仍来自预训练（p1 §1）。'}
      </div>
    </div>
  );
};
