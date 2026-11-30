import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §6-2 两个基准：左侧基准构成与示例问题，右侧三行相对分对比（In-the-Wild 带标准差）。 */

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

const DATA = {
  coco: {
    name: 'LLaVA-Bench (COCO)',
    comp: '30 张图 × 3 类问题 = 90 问',
    q: '图中是什么类型的车辆？',
    note: '图像取自 COCO 验证集，问题由生成流程构造，用于比较训练数据差异。',
    rows: [
      { name: 'LLaVA 全量', v: 85.1, sd: null as number | null, color: C.green },
      { name: '仅对话', v: 73.8, sd: null, color: C.blue },
      { name: '无指令微调', v: 21.5, sd: null, color: C.red },
    ],
  },
  wild: {
    name: 'LLaVA-Bench (In-the-Wild)',
    comp: '24 张图 × 2 至 3 问 = 60 问',
    q: '这张图里有哪些不寻常的细节？',
    note: '图像由人工收集并配详细描述，用于检验跨场景泛化；结果以均值 ± 标准差报告。',
    rows: [
      { name: 'LLaVA', v: 67.3, sd: 2.0, color: C.green },
      { name: 'BLIP-2', v: 38.1, sd: 1.0, color: C.blue },
      { name: 'OpenFlamingo', v: 19.1, sd: 0.4, color: C.muted },
    ],
  },
};

type Key = keyof typeof DATA;

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.3, r = 8) {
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

export const Ch7BenchNew: React.FC<WidgetProps> = () => {
  const [bench, setBench] = useState<Key>('coco');
  const benchRef = useRef(bench);
  benchRef.current = bench;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barsRef = useRef([0, 0, 0]);
  const imgRef = useRef<{ coco: HTMLImageElement | null; wild: HTMLImageElement | null }>({ coco: null, wild: null });

  useEffect(() => {
    const a = new Image();
    a.src = './images/sample-coco.png';
    a.onload = () => {
      imgRef.current.coco = a;
    };
    const b = new Image();
    b.src = './images/fridge.png';
    b.onload = () => {
      imgRef.current.wild = b;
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
      const key = benchRef.current;
      const d = DATA[key];
      ctx.clearRect(0, 0, W, H);

      /* 基准信息卡 */
      card(ctx, 28, 24, 470, 96, C.paper, key === 'coco' ? C.blue : C.orange, 2, 10);
      label(ctx, d.name, 44, 50, 14, C.ink, 700);
      label(ctx, d.comp, 44, 72, 11, C.muted);
      label(ctx, key === 'coco' ? '控制变量：只改训练数据' : '暴露弱点：换到分布外场景', 44, 94, 11, key === 'coco' ? C.blue : C.orange, 600);

      /* 示例问题 */
      card(ctx, 28, 132, 470, 70, C.field, C.line, 1.3, 8);
      label(ctx, '示例问题', 44, 154, 11, C.muted, 600);
      label(ctx, d.q, 44, 180, 14, C.ink, 600);

      /* 缩略图 */
      const im = key === 'coco' ? imgRef.current.coco : imgRef.current.wild;
      card(ctx, 520, 24, 140, 96, C.paper, C.line, 1.3, 8);
      if (im && im.complete) {
        const iw = 132;
        const ih = 88;
        const sc = Math.max(iw / im.width, ih / im.height);
        const sw = iw / sc;
        const sh = ih / sc;
        ctx.save();
        ctx.beginPath();
        ctx.rect(524, 28, iw, ih);
        ctx.clip();
        ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 524, 28, iw, ih);
        ctx.restore();
      }
      label(ctx, '示例图像', 520, 138, 10, C.muted);

      /* 说明 */
      label(ctx, d.note, 676, 44, 11, C.muted);
      label(ctx, '同一裁判、不同题库：分数不可跨基准比较', 676, 68, 11, C.red, 600);

      /* 柱状对比 */
      label(ctx, '相对分（越高越好）', 28, 232, 12, C.ink, 700);
      d.rows.forEach((r, i) => {
        const y = 250 + i * 40;
        const maxW = 520;
        const w = (r.v / 100) * maxW;
        label(ctx, r.name, 28, y + 18, 12, C.ink, 600);
        ctx.fillStyle = 'rgba(39,68,110,0.06)';
        ctx.fillRect(190, y, maxW, 26);
        const target = w;
        barsRef.current[i] += (target - barsRef.current[i]) * 0.12;
        ctx.fillStyle = r.color;
        ctx.fillRect(190, y, barsRef.current[i], 26);
        const vText = r.sd ? `${r.v.toFixed(1)} ± ${r.sd.toFixed(1)}` : r.v.toFixed(1);
        label(ctx, vText, 724, y + 19, 13, r.color, 700);
        if (r.sd) {
          const cx = 190 + w;
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx - 10, y + 6);
          ctx.lineTo(cx - 10, y + 20);
          ctx.moveTo(cx + 10, y + 6);
          ctx.lineTo(cx + 10, y + 20);
          ctx.moveTo(cx - 10, y + 13);
          ctx.lineTo(cx + 10, y + 13);
          ctx.stroke();
        }
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const notes: Record<Key, string> = {
    coco: 'COCO 版固定图像与出题流程，三种训练数据在同一题库上比较：85.1、73.8、21.5（p7 Table 4）。',
    wild: 'In-the-Wild 版换用人工图像与描述，与 BLIP-2、OpenFlamingo 比较：67.3 ± 2.0、38.1 ± 1.0、19.1 ± 0.4（p7 Table 5）。',
  };

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>基准</label>
        <div className="chip-row">
          <button className={`chip ${bench === 'coco' ? 'active' : ''}`} onClick={() => setBench('coco')}>COCO 版</button>
          <button className={`chip ${bench === 'wild' ? 'active' : ''}`} onClick={() => setBench('wild')}>In-the-Wild 版</button>
        </div>
      </div>
      <div className={`feedback ${bench === 'wild' ? 'warn' : 'good'}`}>{notes[bench]}</div>
    </div>
  );
};
