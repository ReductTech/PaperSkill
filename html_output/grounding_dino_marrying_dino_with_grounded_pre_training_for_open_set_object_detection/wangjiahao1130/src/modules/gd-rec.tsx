import React, { useEffect, useRef, useState } from 'react';
import { C, drawBox, drawItem, drawStall, setupCanvas } from './gd-kit';

const W = 980;
const H = 452;
const MW = 430;
const MH = 260;

const STEPS = [
  {
    y: 300, x: 20, w: 300, v: '50.41', data: '只 O365 + GoldG',
    verdict: '圈到了「最像的东西」，\n但不是你说的那个',
    tone: C.red, frame: { x: 234, y: 150, w: 72, h: 46 }, label: 'slipper',
  },
  {
    y: 220, x: 330, w: 300, v: '73.98', data: '加 RefC 训练（未微调）',
    verdict: '目标对了，但框还松，边缘没贴住',
    tone: C.orange, frame: { x: 112, y: 110, w: 96, h: 92 }, label: 'cup',
  },
  {
    y: 140, x: 640, w: 300, v: '89.19', data: '加 RefC 并微调',
    verdict: '目标对、框也紧，这才算指代做成了',
    tone: C.green, frame: { x: 114, y: 112, w: 70, h: 66 }, label: 'cup',
  },
];

export function GdRec() {
  const ref = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(0);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('RefCOCO val：同一套模型，三个台阶', 40, 46);
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('横轴是训练里加了多少指代数据，纵轴是 top-1 准确率', 40, 76);
    ctx.restore();

    STEPS.forEach((s, i) => {
      const on = sel === i;
      ctx.save();
      ctx.fillStyle = on ? 'rgba(217,116,48,0.14)' : 'rgba(31,42,58,0.06)';
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, H - 56 - s.y, 10);
      ctx.fill();
      ctx.strokeStyle = on ? C.orange : 'rgba(31,42,58,0.14)';
      ctx.lineWidth = on ? 3 : 1.6;
      ctx.stroke();

      ctx.fillStyle = on ? C.orange : C.ink;
      ctx.font = '600 38px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(s.v, s.x + 20, s.y + 46);
      ctx.fillStyle = C.muted;
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(s.data, s.x + 20, s.y + 74);
      ctx.restore();
    });

    ctx.save();
    ctx.translate(1000, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 23px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('它圈到了谁', 0, 40);
    ctx.restore();
  }, [sel]);

  useEffect(() => {
    const ctx = setupCanvas(miniRef.current as HTMLCanvasElement, MW, MH);
    if (!ctx) return;
    ctx.clearRect(0, 0, MW, MH);
    drawStall(ctx, MW, MH, { lampX: 56 });
    drawItem(ctx, 'cup', 148, 196, 0.94);
    drawItem(ctx, 'slipper', 268, 200, 0.86, { dim: sel !== 0 });
    const s = STEPS[sel];
    drawBox(ctx, s.frame.x, s.frame.y, s.frame.w, s.frame.h, { tone: s.tone, label: s.label, lw: 3 });
    ctx.fillStyle = 'rgba(255,253,248,0.86)';
    ctx.fillRect(0, 8, MW, 30);
    ctx.fillStyle = C.ink;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('目标：那个装热水的、有把儿的、蓝色的', 12, 29);
  }, [sel]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const i = STEPS.findIndex((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= H - 56);
    if (i >= 0) setSel(i);
  };

  const s = STEPS[sel];

  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 440 }}>
        <canvas ref={miniRef} style={{ display: 'block', borderRadius: 10 }} />
        <div style={{ fontSize: 24, fontWeight: 600, color: s.tone, lineHeight: 1.4, whiteSpace: 'pre-line' }}>{s.verdict}</div>
        <div style={{ fontSize: 21, color: C.muted, lineHeight: 1.45 }}>
          GLIP-T 同数据（O365+GoldG）：49.96；加 Cap4M 后 50.42。三级之间差的不是模型结构，是训练数据。
        </div>
      </div>
    </div>
  );
}
