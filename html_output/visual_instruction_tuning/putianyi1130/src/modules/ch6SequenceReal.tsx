import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §5-2 序列与损失：用 Table 14 的三轮真实问答作为序列块，展示图像只出现一次、
   损失只落在回答上。 */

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

const TURNS = [
  { q: '图中是什么类型的车辆？', a: '一辆黑色 SUV。' },
  { q: '车停在哪里？', a: '地下停车场，很可能是公共车库。' },
  { q: '图中的人在做什么？', a: '人们正试着把所有行李装进 SUV。' },
];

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

function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size = 12, color = C.ink, weight = 500) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans SC", system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

export const Ch6SequenceReal: React.FC<WidgetProps> = () => {
  const [turns, setTurns] = useState(2);
  const turnsRef = useRef(turns);
  turnsRef.current = turns;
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
    let start = performance.now();
    const draw = (now: number) => {
      const n = turnsRef.current;
      const phase = Math.min(1, (now - start) / 900);
      ctx.clearRect(0, 0, W, H);

      /* 图像块：只出现一次 */
      card(ctx, 30, 34, 120, 84, C.paper, C.line, 1.4, 8);
      const im = imgRef.current;
      if (im && im.complete) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(32, 36, 116, 80);
        ctx.clip();
        const scale = Math.max(116 / im.width, 80 / im.height);
        const sw = 116 / scale;
        const sh = 80 / scale;
        ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 32, 36, 116, 80);
        ctx.restore();
      }
      label(ctx, '图像 Xv', 46, 134, 12, C.blue, 600);
      label(ctx, '只出现一次', 34, 152, 11, C.muted);

      /* 每轮问答 */
      let y = 34;
      for (let i = 0; i < n; i += 1) {
        const t = TURNS[i];
        const alpha = Math.min(1, phase * 3 - i * 0.6);
        if (alpha <= 0) break;

        ctx.globalAlpha = alpha;
        card(ctx, 190, y, 560, 34, C.field, C.line, 1.2, 6);
        label(ctx, `第 ${i + 1} 问`, 202, y + 22, 11, C.muted, 600);
        label(ctx, t.q, 268, y + 22, 12, C.ink);

        card(ctx, 190, y + 38, 560, 34, 'rgba(34,141,92,0.08)', C.green, 1.6, 6);
        label(ctx, `第 ${i + 1} 答`, 202, y + 60, 11, C.green, 600);
        label(ctx, t.a, 268, y + 60, 12, C.ink);
        label(ctx, '计入损失', 700, y + 60, 10, C.green, 600);

        y += 78;
        ctx.globalAlpha = 1;
        if (i < n - 1) {
          label(ctx, '###', 204, y - 4, 11, C.muted, 700);
          y += 10;
        }
      }

      /* 说明 */
      label(ctx, '损失只落在绿色回答块上；问题、分隔符与图像不参与梯度。', 190, 286, 11, C.muted);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    start = performance.now();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>轮数 <span className="val">{turns}</span></label>
        <input type="range" min={1} max={3} value={turns} onChange={(e) => setTurns(Number(e.target.value))} />
      </div>
    </div>
  );
};
