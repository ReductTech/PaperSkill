import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* §8-2 证据的强度：三条证据链各自的数值与口径限制。 */

const W = 1080;
const H = 300;
const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  orange: '#f07e47',
  paper: '#ffffff',
  field: '#f5f8f0',
};

const CHAINS = [
  {
    title: '主结果',
    head: '85.1 / 67.3',
    unit: '相对分',
    rows: ['COCO：85.1', 'In-the-Wild：67.3'],
    limit: '裁判看不到图像，分数含文风偏好',
    tone: C.green,
  },
  {
    title: '消融',
    head: '−5.11',
    unit: '准确率之差',
    rows: ['完整流程：90.92', '跳过预训练：85.81'],
    limit: '只覆盖 ScienceQA 选择题',
    tone: C.blue,
  },
  {
    title: '外部比较',
    head: '90.92 → 92.53',
    unit: '准确率',
    rows: ['单模型：90.92', '含 GPT-4 裁判：92.53'],
    limit: '集成收益，不能当模型能力',
    tone: C.orange,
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

export const Ch8Evidence: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, W, H);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    ctx.clearRect(0, 0, W, H);
    CHAINS.forEach((c, i) => {
      const x = 28 + i * 348;
      card(ctx, x, 26, 330, 250, C.paper, c.tone, 1.8, 12);
      ctx.fillStyle = c.tone;
      ctx.font = '700 14px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(c.title, x + 20, 56);

      ctx.fillStyle = C.ink;
      ctx.font = '800 26px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(c.head, x + 20, 102);
      ctx.fillStyle = C.muted;
      ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(c.unit, x + 20, 122);

      ctx.fillStyle = C.muted;
      ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
      c.rows.forEach((r, k) => ctx.fillText(r, x + 20, 156 + k * 22));

      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 20, 210);
      ctx.lineTo(x + 310, 210);
      ctx.stroke();

      ctx.fillStyle = c.tone;
      ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('边界：' + c.limit, x + 20, 234);
    });
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 300, display: 'block', border: 'none', background: 'transparent' }} aria-label="三条证据链" />;
};
