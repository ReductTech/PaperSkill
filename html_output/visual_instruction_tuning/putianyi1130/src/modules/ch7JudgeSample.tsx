import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §6-1 裁判四步，用一条真实样本走完流程：
   图像 + 真值描述 + 问题 → 参考回答与候选回答 → 四维打分 → 相对分与基准对照。 */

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

const Q = '图中是什么类型的车辆？';
const GT = '一辆黑色 SUV 停在公共车库，人们正把行李装车。';
const REF = '一辆黑色 SUV。';
const CAND = '一辆黑色 SUV，停在车库里。';
const DIMS = [
  { k: '有用性', v: 9 },
  { k: '相关性', v: 10 },
  { k: '准确性', v: 9 },
  { k: '细节程度', v: 7 },
];

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.5, r = 9) {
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

function wrap(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, maxW: number, lh: number, size = 12, color = C.ink) {
  ctx.fillStyle = color;
  ctx.font = `${size}px "Noto Sans SC", system-ui, sans-serif`;
  let line = '';
  let row = 0;
  for (const ch of s) {
    if (ctx.measureText(line + ch).width > maxW && line) {
      ctx.fillText(line, x, y + row * lh);
      row += 1;
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) ctx.fillText(line, x, y + row * lh);
}

export const Ch7JudgeSample: React.FC<WidgetProps> = () => {
  const [step, setStep] = useState(0);
  const stepRef = useRef(step);
  stepRef.current = step;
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
      const pulse = 0.5 + 0.5 * Math.sin(now / 420);
      ctx.clearRect(0, 0, W, H);

      /* 图像 */
      label(ctx, '图像', 28, 40, 13, C.ink, 600);
      card(ctx, 26, 50, 160, 120, C.paper, C.line, 1.5, 8);
      const im = imgRef.current;
      if (im && im.complete) {
        const bw = 160;
        const bh = 120;
        const scale = Math.max(bw / im.width, bh / im.height);
        const sw = bw / scale;
        const sh = bh / scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(26, 50, bw, bh);
        ctx.clip();
        ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 26, 50, bw, bh);
        ctx.restore();
      }

      /* 问题与真值描述 */
      card(ctx, 206, 46, 300, 62, C.field, C.line, 1.4, 8);
      label(ctx, '问题', 220, 68, 12, C.muted, 600);
      wrap(ctx, Q, 220, 90, 270, 18, 13, C.ink);

      card(ctx, 206, 120, 300, 76, C.field, C.line, 1.4, 8);
      label(ctx, '真值描述', 220, 142, 12, C.muted, 600);
      wrap(ctx, GT, 220, 164, 272, 18, 12, C.ink);

      /* 两个回答 */
      if (st >= 1) {
        card(ctx, 528, 46, 250, 62, C.paper, C.green, 2, 8);
        label(ctx, '参考回答（GPT-4 读真值描述）', 542, 68, 11, C.green, 600);
        wrap(ctx, REF, 542, 90, 222, 18, 12, C.ink);

        const candOn = st >= 1;
        card(ctx, 528, 120, 250, 76, C.paper, candOn ? C.blue : C.line, 2, 8);
        label(ctx, '候选回答（LLaVA 看图）', 542, 142, 11, C.blue, 600);
        wrap(ctx, CAND, 542, 164, 222, 18, 12, C.ink);
      }

      /* 四维打分 */
      if (st >= 2) {
        DIMS.forEach((d, i) => {
          const y = 52 + i * 38;
          card(ctx, 806, y, 246, 32, C.paper, C.line, 1.2, 6);
          label(ctx, d.k, 820, y + 21, 12, C.ink, 600);
          const pct = d.v / 10;
          ctx.fillStyle = 'rgba(39,68,110,0.10)';
          ctx.fillRect(890, y + 12, 110, 8);
          ctx.fillStyle = d.v >= 9 ? C.green : C.orange;
          ctx.fillRect(890, y + 12, 110 * pct, 8);
          label(ctx, String(d.v), 1008, y + 21, 12, C.muted, 700);
        });
        const mean = DIMS.reduce((a, b) => a + b.v, 0) / DIMS.length;
        label(ctx, '单题得分', 806, 216, 12, C.muted, 600);
        ctx.fillStyle = C.green;
        ctx.font = '700 30px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(mean.toFixed(1), 880, 222);
        label(ctx, '/ 10', 940, 220, 12, C.muted);
      }

      /* 相对分与基准 */
      if (st >= 3) {
        card(ctx, 206, 216, 572, 62, 'rgba(34,141,92,0.07)', C.green, 2, 8);
        label(ctx, '题库平均相对分', 220, 240, 12, C.green, 600);
        ctx.fillStyle = C.green;
        ctx.font = '700 26px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText('85.1', 320, 250);
        label(ctx, '单条样本 8.8 只用于示意流程；85.1 为 COCO 版三类全用时的题库均值（p7 Table 4）。', 220, 268, 11, C.muted);
      }

      /* 当前步骤的提示点 */
      ctx.beginPath();
      ctx.arc(187, 60, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240,126,71,${0.4 + 0.5 * pulse})`;
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const tips = [
    '第 1 步 三元组：图像、真值描述与问题。',
    '第 2 步 两个回答：参考回答读真值描述，候选回答直接看图。',
    '第 3 步 裁判打分：四个维度各 1–10 分，取均值作为单题得分。',
    '第 4 步 相对分：单题得分只说明这条样本，题库均值 85.1 才是报告里的数。',
  ];

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>
          {tips[step]} <span className="val">{step + 1}/4</span>
        </label>
        <button className="btn ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          上一步
        </button>
        <button className="btn" onClick={() => setStep((s) => Math.min(3, s + 1))} disabled={step === 3}>
          下一步
        </button>
        <button className="btn ghost" onClick={() => setStep(0)}>
          重置
        </button>
      </div>
    </div>
  );
};
