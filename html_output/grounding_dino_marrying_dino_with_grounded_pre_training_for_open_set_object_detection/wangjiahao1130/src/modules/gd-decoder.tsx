import React, { useEffect, useRef, useState } from 'react';
import { C, drawBox, drawItem, drawStall, setupCanvas, type ItemKind } from './gd-kit';

const W = 1440;
const H = 462;

type Cand = { kind: ItemKind; x: number; y: number; s: number; right: string; wrong: string };

const CANDS: Cand[] = [
  { kind: 'cup', x: 132, y: 344, s: 0.95, right: 'cup', wrong: 'vase' },
  { kind: 'plant', x: 268, y: 330, s: 0.75, right: 'plant', wrong: 'bowl' },
  { kind: 'frame', x: 386, y: 340, s: 0.85, right: 'frame', wrong: 'plate' },
];

const STEPS = ['自注意力', '图像交叉注意力', '文本交叉注意力', 'FFN'];

export function GdDecoder() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(0);
  const [textCross, setTextCross] = useState(true);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 左：桌面上的三个候选
    ctx.save();
    drawStall(ctx, 560, H, { lampX: 60 });
    CANDS.forEach((c, i) => {
      drawItem(ctx, c.kind, c.x, c.y, c.s, { dim: sel !== i });
      drawBox(ctx, c.x - 46, c.y - 104, 92, 110, {
        tone: sel === i ? C.orange : 'rgba(31,42,58,0.35)',
        label: `候选 ${i + 1}`,
        lw: sel === i ? 3.5 : 2,
      });
    });
    ctx.fillStyle = C.muted;
    ctx.font = '21px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('挑出来的三个候选', 132, 42);
    ctx.restore();

    // 中：放大窗口
    const picked = CANDS[sel];
    ctx.save();
    ctx.translate(590, 0);
    ctx.fillStyle = 'rgba(255,253,248,0.9)';
    ctx.beginPath();
    ctx.roundRect(0, 60, 380, 330, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.save();
    ctx.beginPath();
    ctx.rect(6, 66, 368, 318);
    ctx.clip();
    ctx.translate(190, 260);
    ctx.scale(2.1, 2.1);
    drawItem(ctx, picked.kind, 0, 0, 1);
    ctx.restore();
    ctx.fillStyle = C.ink;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('拿起来细看', 190, 96);
    const label = textCross ? picked.right : picked.wrong;
    ctx.fillStyle = textCross ? C.green : C.red;
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.fillText(`判定：${label}`, 190, 364);
    ctx.restore();

    // 右：解码器一层四步
    ctx.save();
    ctx.translate(1006, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('解码器每层四步', 0, 46);
    STEPS.forEach((s, i) => {
      const y = 70 + i * 84;
      const off = i === 2 && !textCross;
      ctx.beginPath();
      ctx.roundRect(0, y, 404, 66, 10);
      ctx.fillStyle = off ? 'rgba(191,63,80,0.08)' : i === 2 ? 'rgba(217,116,48,0.12)' : 'rgba(255,253,248,0.9)';
      ctx.fill();
      ctx.strokeStyle = off ? C.red : i === 2 ? C.orange : 'rgba(31,42,58,0.14)';
      ctx.lineWidth = i === 2 ? 2.5 : 1.6;
      if (off) ctx.setLineDash([7, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = off ? C.red : C.ink;
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText(s, 18, y + 42);
      if (i === 2) {
        ctx.fillStyle = off ? C.red : C.orange;
        ctx.font = '19px system-ui, sans-serif';
        ctx.fillText(off ? '已去掉' : '比 DINO 多这一步', 210, y + 42);
      }
    });
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('共 6 层', 0, 414);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(572, 20);
    ctx.lineTo(572, H - 24);
    ctx.moveTo(988, 20);
    ctx.lineTo(988, H - 24);
    ctx.stroke();
    ctx.restore();
  }, [sel, textCross]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const i = CANDS.findIndex((c) => Math.abs(x - c.x) < 50 && y > c.y - 110 && y < c.y + 10);
    if (i >= 0) setSel(i);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {CANDS.map((c, i) => (
          <button
            key={c.right}
            onClick={() => setSel(i)}
            style={{
              fontSize: 23,
              padding: '7px 20px',
              borderRadius: 10,
              border: `2px solid ${sel === i ? C.orange : 'rgba(31,42,58,0.18)'}`,
              background: sel === i ? 'rgba(217,116,48,0.12)' : '#fffdf8',
              color: C.ink,
              cursor: 'pointer',
            }}
          >
            候选 {i + 1}
          </button>
        ))}
        <button
          onClick={() => setTextCross((v) => !v)}
          style={{
            fontSize: 23,
            padding: '7px 20px',
            borderRadius: 10,
            border: `2px solid ${textCross ? C.green : C.red}`,
            background: textCross ? 'rgba(47,143,91,0.10)' : 'rgba(191,63,80,0.10)',
            color: C.ink,
            cursor: 'pointer',
            marginLeft: 10,
          }}
        >
          文本交叉注意力：{textCross ? '保留' : '去掉'}
        </button>
        <span style={{ fontSize: 21, color: textCross ? C.green : C.red }}>
          {textCross ? '框贴住，名字也对' : '框还贴得住，但名字叫错了'}
        </span>
      </div>
    </div>
  );
}
