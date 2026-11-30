import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §6-3 冰箱难例，用真实照片：可点选三样物品核对，右侧是模型的回答与原因。 */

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
  paper: '#ffffff',
  field: '#f5f8f0',
};

const ITEMS = [
  { id: 'plain', name: '原味酸奶', x: 262, y: 112 },
  { id: 'berry', name: '蓝莓酸奶', x: 248, y: 160 },
  { id: 'straw', name: '草莓', x: 96, y: 196 },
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

export const Ch8BagPhoto: React.FC<WidgetProps> = () => {
  const [picked, setPicked] = useState<string[]>([]);
  const pickedRef = useRef(picked);
  pickedRef.current = picked;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const im = new Image();
    im.src = './images/fridge.png';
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
    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      /* 照片 */
      label(ctx, '冰箱内部', 26, 36, 13, C.ink, 600);
      card(ctx, 24, 46, 330, 214, C.paper, C.line, 1.5, 10);
      const im = imgRef.current;
      if (im && im.complete) {
        const bw = 326;
        const bh = 210;
        const scale = Math.max(bw / im.width, bh / im.height);
        const sw = bw / scale;
        const sh = bh / scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(26, 48, bw, bh);
        ctx.clip();
        ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 26, 48, bw, bh);
        ctx.restore();
      }

      /* 三个可点选的物品 */
      const pickedNow = pickedRef.current;
      ITEMS.forEach((it, i) => {
        const on = pickedNow.includes(it.id);
        ctx.beginPath();
        ctx.arc(it.x, it.y, 13, 0, Math.PI * 2);
        ctx.fillStyle = on ? C.orange : 'rgba(255,255,255,0.92)';
        ctx.fill();
        ctx.strokeStyle = on ? C.orange : C.blue;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = on ? C.paper : C.blue;
        ctx.font = '700 12px "Noto Sans SC", system-ui, sans-serif';
        ctx.fillText(String(i + 1), it.x - 4, it.y + 4);
        label(ctx, it.name, it.x - 22, it.y + 30, 11, on ? C.orange : C.ink, 600);
      });

      /* 问题与模型回答 */
      card(ctx, 384, 46, 420, 60, C.field, C.line, 1.4, 8);
      label(ctx, '问题', 398, 68, 12, C.muted, 600);
      label(ctx, '冰箱里有草莓味酸奶吗？', 398, 90, 14, C.ink, 600);

      card(ctx, 384, 118, 420, 58, 'rgba(196,63,82,0.06)', C.red, 2, 8);
      label(ctx, '模型回答', 398, 140, 12, C.red, 600);
      ctx.fillStyle = C.red;
      ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('有', 398, 166);
      label(ctx, '图中实际只有原味酸奶、蓝莓酸奶与一盒草莓', 430, 162, 12, C.muted);

      /* 核对提示 */
      const straw = pickedNow.includes('straw');
      const yogurt = pickedNow.includes('plain') || pickedNow.includes('berry');
      card(ctx, 384, 188, 646, 72, C.paper, straw && yogurt ? C.red : C.line, straw && yogurt ? 2 : 1.2, 8);
      if (straw && yogurt) {
        label(ctx, '核对结果：没有草莓味酸奶', 398, 212, 13, C.red, 700);
        label(ctx, '模型把「草莓」与「酸奶」两个图块拼成了不存在的口味（p8 L480–L483）。', 398, 236, 12, C.muted);
      } else {
        label(ctx, '点选照片上的三个编号，核对冰箱里究竟有什么。', 398, 212, 13, C.ink, 600);
        label(ctx, '至少选中「草莓」与任意一款酸奶，才会触发模型的错误组合。', 398, 236, 12, C.muted);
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
    const hit = ITEMS.find((it) => (x - it.x) ** 2 + (y - it.y) ** 2 < 20 ** 2);
    if (!hit) return;
    setPicked((prev) => (prev.includes(hit.id) ? prev.filter((p) => p !== hit.id) : [...prev, hit.id]));
  };

  return (
    <div>
      <canvas ref={canvasRef} onClick={onClick} style={{ width: '100%', display: 'block', cursor: 'pointer' }} />
    </div>
  );
};
