import React, { useEffect, useRef, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { C, book, card, plank, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 470;

const ROWS = [
  { y: 360, tag: 'P3' },
  { y: 270, tag: 'P4' },
  { y: 180, tag: 'P5' },
];
const GX = 90;
const GW = 720;
const CELL = GW / 3;

const NOTES = ['靠左的书脊', '中间那摞', '靠右的书脊', '上层的光', '正中的书', '下层的边', '深色的脊', '浅色的脊', '最右一列'];

export function YoloIpool() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState<{ r: number; c: number } | null>({ r: 1, c: 1 });
  const [on, setOn] = useState(true);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    ROWS.forEach((r, ri) => {
      plank(ctx, 70, r.y, GW + 40, 10);
      for (let i = 0; i < 14; i += 1) {
        const bh = 62 - ((i * 29) % 4) * 7;
        book(ctx, 84 + i * 52, r.y - bh, 42, bh, i + ri * 6, {
          dim: on && pick ? !(pick.r === ri) : false,
        });
      }
      // 3×3 取景格
      for (let c = 0; c < 3; c += 1) {
        const x = GX + c * CELL;
        const y = r.y - 74;
        const sel = pick?.r === ri && pick?.c === c;
        ctx.save();
        ctx.strokeStyle = sel ? C.purple : 'rgba(39,68,110,0.18)';
        ctx.lineWidth = sel ? 3 : 1.5;
        if (!sel) ctx.setLineDash([6, 5]);
        ctx.strokeRect(x, y, CELL - 6, 70);
        ctx.restore();
        if (sel && on) {
          ctx.fillStyle = 'rgba(124,58,237,0.14)';
          ctx.fillRect(x, y, CELL - 6, 70);
          text(ctx, '取这一块', x + (CELL - 6) / 2, y + 42, { size: 17, tone: C.purple, align: 'center', weight: '600' });
        }
      }
      text(ctx, r.tag, 40, r.y - 20, { size: 20, tone: C.muted, weight: '600' });
    });

    // 右：27 token → 卡片
    text(ctx, '池化出 27 个 token', 880, 60, { size: 22, tone: C.muted });
    for (let i = 0; i < 27; i += 1) {
      const x = 880 + (i % 9) * 46;
      const y = 80 + Math.floor(i / 9) * 40;
      const sel = pick && on && Math.floor(i / 9) === pick.r && i % 9 === pick.c;
      ctx.fillStyle = sel ? C.purple : 'rgba(124,58,237,0.28)';
      roundRect(ctx, x, y, 34, 26, 4);
      ctx.fill();
    }
    text(ctx, '每个尺度 3×3，共 3×3×3', 880, 214, { size: 18, tone: C.muted });

    const base = '园艺';
    const after = on && pick ? `${base}·${NOTES[pick.r * 3 + pick.c]}` : base;
    card(ctx, 880, 250, 430, 78, after, { on: on && !!pick, tone: on && pick ? C.purple : C.line });
    text(ctx, on && pick ? '卡片被图像改写了一次' : '没有图像信息，卡片保持原样', 880, 364, {
      size: 20,
      tone: on && pick ? C.purple : C.red,
    });

    // 箭头
    ctx.save();
    ctx.strokeStyle = on ? C.purple : 'rgba(33,50,74,0.2)';
    ctx.lineWidth = on ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(860, 190);
    ctx.lineTo(880, 190);
    ctx.stroke();
    ctx.restore();
  }, [pick, on]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    if (x < GX || x > GX + GW) return;
    const ri = ROWS.findIndex((row) => y > row.y - 78 && y < row.y - 4);
    if (ri < 0) return;
    const ci = Math.floor((x - GX) / CELL);
    if (ci >= 0 && ci < 3) setPick({ r: ri, c: ci });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} onClick={hit} style={{ cursor: 'pointer' }} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => setOn((v) => !v)}
          style={{
            fontSize: 22,
            padding: '8px 18px',
            borderRadius: 10,
            border: `2px solid ${on ? C.purple : 'rgba(33,50,74,0.18)'}`,
            background: on ? 'rgba(124,58,237,0.10)' : '#fffdf8',
            color: C.ink,
            cursor: 'pointer',
          }}
        >
          图像改写文本：{on ? '开' : '关'}
        </button>
        <span style={{ fontSize: 30, color: C.ink }}>
          <SymbolHint meaning="27 个池化后的图像 token，每个 D 维">X̃</SymbolHint> ∈ ℝ
          <sup>27×D</sup>，
          <SymbolHint meaning="文本嵌入矩阵">W</SymbolHint>′ ={' '}
          <SymbolHint meaning="文本嵌入矩阵">W</SymbolHint> + MHA(
          <SymbolHint meaning="文本嵌入矩阵">W</SymbolHint>, <SymbolHint meaning="27 个图像 token">X̃</SymbolHint>,{' '}
          <SymbolHint meaning="27 个图像 token">X̃</SymbolHint>)
        </span>
      </div>
    </div>
  );
}
