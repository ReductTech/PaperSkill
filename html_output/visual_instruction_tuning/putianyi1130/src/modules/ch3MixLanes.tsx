import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §3-2 三类回答与 158K：五条配比泳道。
   每条泳道上方是数据构成（对话 / 描述 / 推理），下方是 0–100 的分数标尺，
   分数球落在该组合的总体相对分上；85.1 画一条虚线作基准。 */

const W = 1080;
const H = 320;
const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  field: '#f5f8f0',
  paper: '#ffffff',
};

const LANES = [
  { name: '三类全用', mix: [58, 23, 77], score: 85.1, delta: '基准', tone: C.green },
  { name: '描述 + 推理', mix: [0, 23, 77], score: 81.9, delta: '−3.2', tone: C.blue },
  { name: '对话 + 少量描述推理', mix: [58, 11.5, 7.7], score: 80.5, delta: '−4.4', tone: C.blue },
  { name: '仅对话', mix: [58, 0, 0], score: 73.8, delta: '−11.3', tone: C.orange },
  { name: '不做指令微调', mix: [0, 0, 0], score: 21.5, delta: '−63.6', tone: C.red },
];

const LANE_W = 196;
const GAP = 12;
const X0 = 22;
const POLE_TOP = 150;
const POLE_BOT = 268;

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.4, r = 8) {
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

export const Ch3MixLanes: React.FC<WidgetProps> = () => {
  const [sel, setSel] = useState(0);
  const selRef = useRef(sel);
  selRef.current = sel;
  const startRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<Array<{ x: number; w: number; i: number }>>([]);

  useEffect(() => {
    startRef.current = performance.now();
  }, [sel]);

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
      const t = Math.min(1, (now - startRef.current) / 650);
      const ease = 1 - Math.pow(1 - t, 3);
      const cur = selRef.current;
      ctx.clearRect(0, 0, W, H);

      /* 基准线 85.1 */
      const yBase = POLE_BOT - (85.1 / 100) * (POLE_BOT - POLE_TOP);
      ctx.strokeStyle = 'rgba(34,141,92,0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(X0, yBase);
      ctx.lineTo(1046, yBase);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(34,141,92,0.85)';
      ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('基准 85.1', 960, yBase - 6);

      hitRef.current = [];
      LANES.forEach((l, i) => {
        const x = X0 + i * (LANE_W + GAP);
        const on = i === cur;
        card(ctx, x, 26, LANE_W, 276, on ? 'rgba(39,68,110,0.05)' : C.paper, on ? C.blue : C.line, on ? 2 : 1.2);

        /* 名称 */
        ctx.fillStyle = on ? C.ink : C.muted;
        ctx.font = `${on ? 700 : 500} 13px "Noto Sans SC", system-ui, sans-serif`;
        ctx.fillText(l.name, x + 12, 52);

        /* 数据构成条 */
        const barX = x + 12;
        const barY = 68;
        const barW = LANE_W - 24;
        const total = l.mix.reduce((a, b) => a + b, 0);
        if (total === 0) {
          ctx.fillStyle = 'rgba(196,63,82,0.10)';
          ctx.fillRect(barX, barY, barW, 18);
          ctx.fillStyle = C.red;
          ctx.font = '10px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillText('无指令数据', barX + 6, barY + 13);
        } else {
          const cols = [C.blue, C.green, C.orange];
          let acc = 0;
          l.mix.forEach((m, k) => {
            if (m <= 0) return;
            const w = (m / total) * barW;
            ctx.fillStyle = cols[k];
            ctx.fillRect(barX + acc, barY, w, 18);
            acc += w;
          });
        }
        ctx.fillStyle = C.muted;
        ctx.font = '10px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(
          total === 0 ? '58K 对话 · 23K 描述 · 77K 推理 全部移除' : `对话 ${l.mix[0]}K · 描述 ${l.mix[1]}K · 推理 ${l.mix[2]}K`,
          barX,
          102,
        );

        /* 分数标尺 */
        const poleX = x + LANE_W / 2;
        ctx.strokeStyle = 'rgba(39,68,110,0.14)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(poleX, POLE_TOP);
        ctx.lineTo(poleX, POLE_BOT);
        ctx.stroke();
        for (let v = 0; v <= 100; v += 20) {
          const yy = POLE_BOT - (v / 100) * (POLE_BOT - POLE_TOP);
          ctx.strokeStyle = 'rgba(39,68,110,0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(poleX - 10, yy);
          ctx.lineTo(poleX, yy);
          ctx.stroke();
        }

        /* 分数球：选中时从当前值滚到目标值 */
        const target = l.score;
        const ballY = POLE_BOT - (target / 100) * (POLE_BOT - POLE_TOP);
        const yy = on ? POLE_BOT - (POLE_BOT - ballY) * ease : ballY;
        ctx.beginPath();
        ctx.arc(poleX, yy, on ? 9 : 6, 0, Math.PI * 2);
        ctx.fillStyle = on ? l.tone : 'rgba(104,119,143,0.45)';
        ctx.fill();
        if (on) {
          ctx.strokeStyle = C.paper;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        /* 数值与差值 */
        ctx.fillStyle = on ? l.tone : C.muted;
        ctx.font = `${on ? 700 : 600} ${on ? 20 : 15}px "Noto Sans SC", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(target.toFixed(1), poleX, 292);
        ctx.fillStyle = i === 0 ? C.green : C.red;
        ctx.font = '600 11px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(l.delta, poleX, 310);
        ctx.textAlign = 'left';

        hitRef.current.push({ x, w: LANE_W, i });
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const hit = hitRef.current.find((h) => x >= h.x && x <= h.x + h.w);
    if (hit) setSel(hit.i);
  };

  const notes = [
    '三类齐备：构成条三段齐全，分数球停在 85.1，作为其余四条的基准。',
    '去掉对话、只留描述与推理：分数落到 81.9，比基准低 3.2；多轮指代能力随之减弱。',
    '以对话为主、只补少量描述与推理：80.5，比基准低 4.4，说明补充少量数据已带来明显提升。',
    '只用对话：73.8，比基准低 11.3；描述与推理两类不可省略。',
    '完全移除指令数据：21.5，比基准低 63.6；标尺上的球落到最低处，指令微调本身就是前提。',
  ];

  return (
    <div>
      <canvas ref={canvasRef} onClick={onClick} style={{ width: '100%', display: 'block', cursor: 'pointer' }} />
      <div className={`feedback ${sel === 0 ? 'good' : sel === 4 ? 'bad' : 'warn'}`}>{notes[sel]}</div>
    </div>
  );
};
