import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §5-2 序列与损失：把三轮对话排成一条序列，逐块出现；
   图像块贴真实照片，回答块直接标“损失 1”，其余标“0”。 */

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

const TURNS = [
  { q: '图中是什么类型的车辆？', a: '一辆黑色 SUV。', tokens: ['一辆', '黑色', 'SUV', '。'], ps: [0.92, 0.88, 0.95, 0.99] },
  { q: '车停在哪里？', a: '地下停车场，很可能是公共车库。', tokens: ['地下停车场', '很可能是', '公共车库', '。'], ps: [0.81, 0.64, 0.72, 0.98] },
  { q: '图中的人在做什么？', a: '人们正试着把所有行李装进 SUV。', tokens: ['人们正试着', '把所有行李', '装进 SUV', '。'], ps: [0.77, 0.69, 0.83, 0.97] },
];

type Item = { kind: 'img' | 'q' | 'a' | 'sep'; text: string; turn: number };

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.3, r = 7) {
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

export const Ch6SequenceNew: React.FC<WidgetProps> = () => {
  const [turns, setTurns] = useState(2);
  const [order, setOrder] = useState<'img' | 'q'>('img');
  const [sel, setSel] = useState(0);
  const refs = useRef({ turns, order, sel });
  refs.current = { turns, order, sel };
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const hitRef = useRef<Array<{ x: number; y: number; w: number; h: number; i: number }>>([]);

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
      const { turns: n, order: ord, sel: pick } = refs.current;
      const phase = Math.min(1, (now - start) / 900);
      ctx.clearRect(0, 0, W, H);

      /* 组装块 */
      const items: Item[] = [];
      if (ord === 'img') {
        items.push({ kind: 'img', text: '图像 Xv', turn: -1 }, { kind: 'q', text: TURNS[0].q, turn: 0 });
      } else {
        items.push({ kind: 'q', text: TURNS[0].q, turn: 0 }, { kind: 'img', text: '图像 Xv', turn: -1 });
      }
      items.push({ kind: 'a', text: TURNS[0].a, turn: 0 });
      for (let i = 1; i < n; i += 1) {
        items.push({ kind: 'sep', text: '###', turn: -1 }, { kind: 'q', text: TURNS[i].q, turn: i }, { kind: 'a', text: TURNS[i].a, turn: i });
      }

      /* 自适应宽度 */
      const GAP = 7;
      const LEFT = 36;
      const AVAIL = W - LEFT * 2;
      const natural = items.map((it) => (it.kind === 'img' ? 92 : it.kind === 'sep' ? 24 : 138));
      const total = natural.reduce((a, b) => a + b, 0) + GAP * (items.length - 1);
      const scale = Math.min(1, AVAIL / total);
      const widths = natural.map((w) => Math.max(20, w * scale));
      const totalW = widths.reduce((a, b) => a + b, 0) + GAP * (items.length - 1);
      let x = LEFT + Math.max(0, (AVAIL - totalW) / 2);

      const y = 64;
      const h = 66;
      hitRef.current = [];
      items.forEach((it, idx) => {
        const w = widths[idx];
        const t = Math.max(0, Math.min(1, phase * 6 - idx * 0.4));
        ctx.globalAlpha = 0.2 + 0.8 * t;
        if (it.kind === 'sep') {
          label(ctx, '###', x + 2, y + 42, 10, C.muted, 700);
        } else {
          const isA = it.kind === 'a';
          const isImg = it.kind === 'img';
          card(ctx, x, y - (1 - t) * 8, w, h,
            isImg ? C.paper : isA ? 'rgba(34,141,92,0.10)' : C.field,
            isImg ? C.blue : isA ? C.green : C.line,
            isA ? 2 : 1.3);
          /* 序号 */
          ctx.beginPath();
          ctx.arc(x + 12, y + 12, 8, 0, Math.PI * 2);
          ctx.fillStyle = isImg ? C.blue : isA ? C.green : C.muted;
          ctx.fill();
          ctx.fillStyle = C.paper;
          ctx.font = '700 10px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillText(String(idx + 1), x + 9, y + 16);

          if (isImg) {
            const im = imgRef.current;
            if (im && im.complete) {
              const iw = w - 28;
              const ih = h - 34;
              const sc = Math.max(iw / im.width, ih / im.height);
              const sw = iw / sc;
              const sh = ih / sc;
              ctx.save();
              ctx.beginPath();
              ctx.rect(x + 14, y + 26, iw, ih);
              ctx.clip();
              ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x + 14, y + 26, iw, ih);
              ctx.restore();
            }
            label(ctx, '图像只出现一次', x + 6, y + h + 16, 10, C.blue, 600);
          } else {
            label(ctx, isA ? `A${it.turn + 1} 回答` : `Q${it.turn + 1} 问题`, x + 24, y + 16, 10, isA ? C.green : C.ink, 700);
            ctx.fillStyle = C.ink;
            ctx.font = '10.5px "Noto Sans SC", system-ui, sans-serif';
            const txt = it.text.length > 10 ? it.text.slice(0, 10) + '…' : it.text;
            ctx.fillText(txt, x + 8, y + 38);
            if (isA) {
              ctx.fillStyle = 'rgba(34,141,92,0.14)';
              ctx.fillRect(x + 6, y + 46, 52, 14);
              label(ctx, '损失 = 1', x + 9, y + 57, 9.5, C.green, 700);
            } else {
              ctx.fillStyle = 'rgba(39,68,110,0.07)';
              ctx.fillRect(x + 6, y + 46, 52, 14);
              label(ctx, '损失 = 0', x + 9, y + 57, 9.5, C.muted, 600);
            }
          }
          if (isA) hitRef.current.push({ x, y: y - 6, w, h: h + 12, i: it.turn });
        }
        ctx.globalAlpha = 1;
        x += w + GAP;
      });

      /* 标题与图例 */
      label(ctx, '一条序列（式(2)）', 36, 36, 13, C.ink, 700);
      label(ctx, `首轮：${ord === 'img' ? '图像在前' : '问题在前'}`, W - 200, 36, 11, C.muted);
      label(ctx, '绿框=计入损失，灰框=不计损失；点击回答块可展开词元', 36, 160, 11, C.muted);

      /* 词元展开 */
      const cur = TURNS[pick];
      label(ctx, `第 ${pick + 1} 轮回答逐词展开`, 36, 196, 12, C.ink, 700);
      let tx = 36;
      cur.tokens.forEach((tok, i) => {
        const w = Math.max(96, tok.length * 15 + 20);
        card(ctx, tx, 210, w, 58, C.paper, C.green, 1.5);
        label(ctx, tok, tx + 8, 232, 11, C.ink, 600);
        label(ctx, `p=${cur.ps[i].toFixed(2)}`, tx + 8, 252, 10, C.muted);
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tx + w / 2, 268);
        ctx.lineTo(tx + w / 2, 280);
        ctx.stroke();
        tx += w + 8;
      });
      label(ctx, '连乘只覆盖这些词元', 36, 300, 11, C.muted);

      /* 播放进度点 */
      const dotX = 36 + phase * (W - 72);
      ctx.beginPath();
      ctx.arc(dotX, 330, 3.5, 0, Math.PI * 2);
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
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const hit = hitRef.current.find((h) => px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h);
    if (hit) setSel(hit.i);
  };

  return (
    <div>
      <canvas ref={canvasRef} onClick={onClick} style={{ width: '100%', display: 'block', cursor: 'pointer' }} />
      <div className="ctrl">
        <label>轮数 <span className="val">{turns}</span></label>
        <input type="range" min={1} max={3} value={turns} onChange={(e) => setTurns(Number(e.target.value))} />
      </div>
      <div className="ctrl">
        <label>首轮顺序</label>
        <div className="chip-row">
          <button className={`chip ${order === 'img' ? 'active' : ''}`} onClick={() => setOrder('img')}>图像在前</button>
          <button className={`chip ${order === 'q' ? 'active' : ''}`} onClick={() => setOrder('q')}>问题在前</button>
        </div>
      </div>
      <div className="feedback good">
        当前 {turns} 轮：回答块 {turns} 块、图像块 1 块、问题块 {turns} 块；每块右上角标出是否计入损失。
      </div>
    </div>
  );
};
