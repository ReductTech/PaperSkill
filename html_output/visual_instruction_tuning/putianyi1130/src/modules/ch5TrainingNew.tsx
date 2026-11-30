import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §5-1 两阶段与超参：左侧三个参数块的冻结状态，中间两段训练时间线，
   右侧 Table 8 的准确率对比。切换设置时，参数状态、时间线与柱子联动。 */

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

const SETTINGS = [
  { id: 's1', name: '只 Stage 1', acc: null as number | null },
  { id: 'both', name: 'Stage 1 + 2', acc: 90.92 },
  { id: 'scratch', name: '跳过预训练', acc: 85.81 },
];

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

export const Ch5TrainingNew: React.FC<WidgetProps> = () => {
  const [setting, setSetting] = useState(1);
  const settingRef = useRef(setting);
  settingRef.current = setting;
  const barRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
      const s = settingRef.current;
      const phase = (now % 2600) / 2600;
      const target = s === 1 ? 1 : s === 2 ? 0.62 : 0;
      barRef.current += (target - barRef.current) * 0.12;
      ctx.clearRect(0, 0, W, H);

      /* 左：三个参数块 */
      const blocks = [
        { name: '视觉编码器', train: false, y: 84 },
        { name: '投影 W', train: true, y: 158 },
        { name: 'LLM（Vicuna）', train: s !== 0, y: 232 },
      ];
      blocks.forEach((b) => {
        const on = b.train;
        card(ctx, 30, b.y, 240, 56, on ? 'rgba(240,126,71,0.08)' : 'rgba(39,68,110,0.04)', on ? C.orange : C.line, on ? 2 : 1.4);
        label(ctx, b.name, 46, b.y + 24, 13, C.ink, 600);
        label(ctx, on ? '可训练' : '冻结', 46, b.y + 44, 11, on ? C.orange : C.muted, 700);
        ctx.beginPath();
        ctx.arc(250, b.y + 28, 5, 0, Math.PI * 2);
        if (on) {
          const pulse = (now / 800) % 1;
          ctx.strokeStyle = `rgba(240,126,71,${0.7 - pulse * 0.6})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(250, b.y + 28, 5 + pulse * 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(250, b.y + 28, 4, 0, Math.PI * 2);
          ctx.fillStyle = C.orange;
          ctx.fill();
        } else {
          ctx.fillStyle = C.muted;
          ctx.fill();
        }
      });
      label(ctx, '参数状态', 30, 70, 12, C.ink, 700);

      /* 中：两段训练 */
      label(ctx, '训练顺序', 310, 70, 12, C.ink, 700);
      const stages = [
        { title: '阶段一 特征对齐', data: '595K 图文对 · 1 epoch · lr 2e-3', y: 84, skipped: s === 2 },
        { title: '阶段二 端到端', data: '158K 指令 · 3 epoch · lr 2e-5', y: 188, skipped: false },
      ];
      stages.forEach((st, i) => {
        const dim = st.skipped;
        card(ctx, 310, st.y, 330, 82, dim ? 'rgba(39,68,110,0.03)' : C.paper, dim ? C.line : C.blue, dim ? 1.2 : 1.8);
        label(ctx, st.title, 326, st.y + 26, 13, dim ? C.muted : C.ink, 700);
        label(ctx, st.data, 326, st.y + 48, 11, C.muted);
        const barW = 298;
        ctx.fillStyle = 'rgba(39,68,110,0.08)';
        ctx.fillRect(326, st.y + 60, barW, 8);
        if (!dim) {
          const fill = (phase + i * 0.3) % 1;
          ctx.fillStyle = i === 0 ? C.blue : C.orange;
          ctx.fillRect(326, st.y + 60, barW * fill, 8);
        } else {
          ctx.strokeStyle = C.red;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(330, st.y + 64);
          ctx.lineTo(620, st.y + 64);
          ctx.stroke();
          label(ctx, '跳过', 600, st.y + 26, 11, C.red, 700);
        }
      });
      /* 箭头 */
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(475, 166);
      ctx.lineTo(475, 188);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(475, 188);
      ctx.lineTo(470, 182);
      ctx.lineTo(480, 182);
      ctx.closePath();
      ctx.fillStyle = C.line;
      ctx.fill();

      /* 右：准确率 */
      label(ctx, 'ScienceQA 准确率 %', 680, 70, 12, C.ink, 700);
      const bars = [
        { name: '两阶段', v: 90.92, active: s === 1, y: 96, color: C.green },
        { name: '从零训练', v: 85.81, active: s === 2, y: 176, color: C.red },
      ];
      bars.forEach((b) => {
        const base = 82;
        const w = ((b.v - base) / 10) * 300;
        label(ctx, b.name, 680, b.y + 20, 12, b.active ? C.ink : C.muted, b.active ? 700 : 500);
        ctx.fillStyle = 'rgba(39,68,110,0.06)';
        ctx.fillRect(680, b.y + 30, 300, 26);
        ctx.fillStyle = b.active ? b.color : 'rgba(104,119,143,0.35)';
        ctx.fillRect(680, b.y + 30, w, 26);
        label(ctx, b.v.toFixed(2), 992, b.y + 48, 17, b.active ? b.color : C.muted, 700);
      });
      if (s === 2) {
        label(ctx, '−5.11', 900, 250, 14, C.red, 800);
        label(ctx, '跳过对齐的代价', 830, 270, 11, C.muted);
      }
      if (s === 0) {
        label(ctx, '仅阶段一时论文未报告准确率', 680, 250, 12, C.muted, 600);
      }

      /* 底部说明 */
      label(ctx, s === 0 ? '只有投影层在动，语言模型不更新' : s === 1 ? '先对齐特征，再端到端微调，θ = {W, φ}' : '不做对齐，直接在 ScienceQA 上训练', 30, 340, 12, C.ink, 600);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const notes = [
    '仅阶段一：只训练投影层，视觉编码器与语言模型都冻结；论文没有单独报告这一设置的 ScienceQA 准确率（p5 L296–L305）。',
    '两阶段：先 595K 图文对对齐特征，再 158K 指令数据端到端微调，ScienceQA 90.92（p5；p9 Table 8）。',
    '跳过预训练：直接在 ScienceQA 上从零训练，准确率降到 85.81，比完整流程低 5.11（p9 Table 8）。',
  ];

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>设置</label>
        <div className="chip-row">
          {SETTINGS.map((s, i) => (
            <button key={s.id} className={`chip ${i === setting ? 'active' : ''}`} onClick={() => setSetting(i)}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div className={`feedback ${setting === 1 ? 'good' : setting === 2 ? 'bad' : 'warn'}`}>{notes[setting]}</div>
    </div>
  );
};
