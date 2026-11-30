import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §3-2 三类回答与 158K：把 Table 4 的完整消融表画出来。
   行：五种数据组合；列：对话 / 详细描述 / 复杂推理 / 全部 / 相对全量差值。 */

const W = 1080;
const H = 300;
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

const ROWS = [
  { name: '三类全用（Full data）', v: [83.1, 75.3, 96.5, 85.1], d: '基准' },
  { name: '仅描述 + 推理', v: [81.5, 73.3, 90.8, 81.9], d: '−3.2' },
  { name: '对话 + 5% 描述 + 10% 推理', v: [81.0, 68.4, 91.5, 80.5], d: '−4.4' },
  { name: '仅对话', v: [76.5, 59.8, 84.9, 73.8], d: '−11.3' },
  { name: '不做指令微调', v: [22.0, 24.0, 18.5, 21.5], d: '−63.6' },
];
const HEAD = ['数据组合', '对话', '详细描述', '复杂推理', '全部', '相对全量'];
const COL_X = [24, 430, 530, 640, 760, 880];

export const Ch3MixTable: React.FC<WidgetProps> = () => {
  const [sel, setSel] = useState(0);
  const selRef = useRef(sel);
  selRef.current = sel;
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
      const phase = Math.min(1, (now - start) / 800);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.field;
      ctx.fillRect(0, 30, W, 34);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px "Noto Sans SC", system-ui, sans-serif';
      HEAD.forEach((h, i) => ctx.fillText(h, COL_X[i], 52));

      hitRef.current = [];
      ROWS.forEach((r, i) => {
        const y = 76 + i * 42;
        const on = i === selRef.current;
        if (on) {
          ctx.fillStyle = i === 0 ? 'rgba(34,141,92,0.08)' : 'rgba(39,68,110,0.06)';
          ctx.fillRect(0, y - 22, W, 40);
        }
        ctx.strokeStyle = C.line;
        ctx.beginPath();
        ctx.moveTo(0, y - 22);
        ctx.lineTo(W, y - 22);
        ctx.stroke();

        ctx.fillStyle = on ? C.ink : C.muted;
        ctx.font = `${on ? 700 : 500} 14px "Noto Sans SC", system-ui, sans-serif`;
        ctx.fillText(r.name, COL_X[0], y);

        r.v.forEach((v, c) => {
          const last = c === 3;
          ctx.fillStyle = last ? (i === 0 ? C.green : i === 4 ? C.red : C.blue) : C.muted;
          ctx.font = `${last ? 700 : 500} ${last ? 16 : 14}px "Noto Sans SC", system-ui, sans-serif`;
          ctx.fillText(v.toFixed(1), COL_X[c + 1], y);
        });
        ctx.fillStyle = i === 0 ? C.green : C.red;
        ctx.font = '600 14px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(r.d, COL_X[5], y);

        hitRef.current.push({ y: y - 22, h: 40, i });
      });

      /* 总数说明 */
      ctx.fillStyle = C.blue;
      ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('158K', 24, 290);
      ctx.fillStyle = C.muted;
      ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('= 对话 58K + 详细描述 23K + 复杂推理 77K；训练时三类均匀采样（p4 L185–L186；p5）', 78, 290);

      /* 选中行的进度点 */
      const px = 24 + 40 * phase;
      ctx.beginPath();
      ctx.arc(px, 18, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = C.orange;
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    start = performance.now();
    return () => cancelAnimationFrame(raf);
  }, []);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const hit = hitRef.current.find((h) => y >= h.y && y <= h.y + h.h);
    if (hit) setSel(hit.i);
  };

  const notes = [
    '三类齐备时总体相对分最高，85.1；前三列分项分别为 83.1、75.3、96.5（p7 Table 4）。',
    '去掉对话、只留描述与推理，总体降到 81.9，比全量低 3.2；对话训练的是接口，缺了它多轮指代会变弱。',
    '以对话为主、只补 5% 描述与 10% 推理，总体 80.5；少量补充已能带来明显提升。',
    '只用对话，总体 73.8，比全量低 11.3，说明描述与推理两类不可省略。',
    '完全不做指令微调，总体只有 21.5，三个分项都压到 20 分上下：指令微调本身贡献约 63.6 分。',
  ];

  return (
    <div>
      <canvas ref={canvasRef} onClick={onClick} style={{ width: '100%', display: 'block', cursor: 'pointer' }} />
      <div className={`feedback ${sel === 0 ? 'good' : sel === 4 ? 'bad' : 'warn'}`}>{notes[sel]}</div>
    </div>
  );
};
