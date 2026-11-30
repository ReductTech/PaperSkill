import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §3-1 一条样本的养成。四步：真实图像 → 符号化上下文 → 纯文本 GPT-4 → 三类回答。
   画面按真实材料组织：左侧贴原图，中间逐字写出五句描述与边界框，右侧是只收文字的
   GPT-4 与三类输出。步骤内用逐字显示，步骤间用箭头与光点衔接。 */

const W = 1080;
const H = 300;
const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  orange: '#f07e47',
  purple: '#6b4ea8',
  paper: '#ffffff',
  field: '#f5f8f0',
};

const CAPTIONS = [
  '一群人站在一辆黑色车辆外，带着各式行李。',
  '在一个地下停车场里，行李围拢在一辆车周围。',
  '人们试着把所有行李都塞进一辆 SUV。',
  '这辆 SUV 停在公共车库中，正被装车。',
  '一些人带着行李，站在一辆厢式货车旁。',
];
const BOXES = 'person 3 · backpack 2 · suitcase 2 · bicycle 1 · car 4';
const ANSWERS = [
  { t: '对话', n: '58K', s: '问：什么车？答：黑色 SUV' },
  { t: '详细描述', n: '23K', s: '两个背包、两个行李箱' },
  { t: '复杂推理', n: '77K', s: '行李怎么摆不挡视线' },
];
const STEPS = [
  { tip: '第 1 步 一张图', text: '一张 COCO 图像 Xv 带着它自带的描述 Xc。图文对到处都有，缺的是“指令”这一层（p3）。' },
  { tip: '第 2 步 写成文字', text: '把图像符号化成文字：5 句描述 + 12 个边界框，坐标是归一化的 [x1, y1, x2, y2]（p3；Table 14 p23）。' },
  { tip: '第 3 步 交给出题人', text: '纯文本 GPT-4 只读这段文字，全程没有看过图；整条流水线里只有少量种子示例靠人写（p3）。' },
  { tip: '第 4 步 三类回答', text: '三类回答一起收：对话 58K、详细描述 23K、复杂推理 77K，合计 158K 条（p4）。' },
];

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.5, r = 10) {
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

function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size = 13, color = C.muted, weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans SC", system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, on: boolean, phase: number) {
  if (!on) return;
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 8, y2 - 5);
  ctx.lineTo(x2 - 8, y2 + 5);
  ctx.closePath();
  ctx.fillStyle = C.blue;
  ctx.fill();
  const t = (phase * 2) % 1;
  const px = x1 + (x2 - x1) * t;
  const py = y1 + (y2 - y1) * t;
  ctx.beginPath();
  ctx.arc(px, py, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = C.orange;
  ctx.fill();
}

export const Ch3SampleNew: React.FC<WidgetProps> = () => {
  const [step, setStep] = useState(0);
  const stepRef = useRef(step);
  stepRef.current = step;
  const startRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const im = new Image();
    im.src = './images/sample-coco.png';
    im.onload = () => {
      imgRef.current = im;
    };
  }, []);

  useEffect(() => {
    startRef.current = performance.now();
  }, [step]);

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
      const st = stepRef.current;
      const phase = Math.min(1, (now - startRef.current) / 2200);
      ctx.clearRect(0, 0, W, H);

      /* 图像卡 */
      label(ctx, 'COCO 图像 Xv', 30, 34, 13, C.ink);
      card(ctx, 28, 46, 216, 150, C.paper, C.line, 1.5, 10);
      const im = imgRef.current;
      if (im && im.complete) {
        const bw = 216;
        const bh = 150;
        const scale = Math.max(bw / im.width, bh / im.height);
        const sw = bw / scale;
        const sh = bh / scale;
        const sx = (im.width - sw) / 2;
        const sy = (im.height - sh) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(28, 46, bw, bh);
        ctx.clip();
        ctx.drawImage(im, sx, sy, sw, sh, 28, 46, bw, bh);
        ctx.restore();
      } else {
        ctx.fillStyle = C.field;
        ctx.fillRect(28, 46, 216, 150);
        label(ctx, '加载图像…', 100, 126, 13, C.muted);
      }
      label(ctx, '自带描述 5 句', 30, 216, 12, C.muted);

      /* 符号化上下文 */
      if (st >= 1) {
        card(ctx, 268, 40, 336, 222, C.paper, C.blue, 2.2, 10);
        label(ctx, 'C(Xv)　符号化上下文', 284, 66, 13, C.blue, 700);
        const totalChars = CAPTIONS.reduce((a, s) => a + s.length, 0);
        const revealed = Math.floor((totalChars + BOXES.length) * Math.min(1, phase * 1.25));
        let used = 0;
        ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
        CAPTIONS.forEach((cap, i) => {
          const show = Math.max(0, Math.min(cap.length, revealed - used));
          used += cap.length;
          if (show > 0) {
            ctx.fillStyle = C.ink;
            ctx.fillText(cap.slice(0, show), 284, 92 + i * 22);
          }
        });
        const boxShow = Math.max(0, Math.min(BOXES.length, revealed - totalChars));
        if (boxShow > 0) {
          label(ctx, '边界框 12 个', 284, 214, 12, C.blue, 700);
          ctx.fillStyle = C.muted;
          ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillText(BOXES.slice(0, boxShow), 284, 232);
          ctx.fillStyle = C.muted;
          ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillText('坐标 [x1, y1, x2, y2] 归一化', 284, 250);
        }
      }

      /* GPT-4 */
      if (st >= 2) {
        card(ctx, 630, 96, 206, 104, 'rgba(107,78,168,0.07)', C.purple, 2.2, 10);
        label(ctx, '纯文本 GPT-4', 646, 124, 14, C.purple, 700);
        label(ctx, '只接收文字', 646, 150, 12, C.muted);
        label(ctx, '未接收原图', 646, 170, 12, C.muted);
      }

      /* 三类回答 */
      if (st >= 3) {
        ANSWERS.forEach((a, i) => {
          const y = 46 + i * 74;
          const on = phase > i * 0.2;
          card(ctx, 868, y, 186, 64, on ? 'rgba(34,141,92,0.08)' : C.paper, on ? C.green : C.line, on ? 2.2 : 1.4, 8);
          label(ctx, a.t, 880, y + 24, 13, on ? C.green : C.muted, 700);
          label(ctx, a.n, 1008, y + 24, 15, on ? C.green : C.muted, 700);
          ctx.fillStyle = C.muted;
          ctx.font = '10px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillText(a.s.slice(0, Math.floor(a.s.length * Math.min(1, phase * 1.4))), 880, y + 46);
        });
      }

      arrow(ctx, 248, 121, 264, 121, st >= 1, phase);
      arrow(ctx, 608, 148, 626, 148, st >= 2, phase);
      arrow(ctx, 840, 148, 864, 148, st >= 3, phase);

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
          {STEPS[step].tip} <span className="val">{step + 1}/4</span>
        </label>
        <button className="btn ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          上一步
        </button>
        <button className="btn" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))} disabled={step === STEPS.length - 1}>
          下一步
        </button>
        <button className="btn ghost" onClick={() => setStep(0)}>
          重置
        </button>
      </div>
      <div className={`feedback ${step === 3 ? 'good' : ''}`}>{STEPS[step].text}</div>
    </div>
  );
};
