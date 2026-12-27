import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 480;

const A = { x: 380, y: 54 };
const B = { x: 100, y: 388 };
const Cc = { x: 650, y: 388 };

const DOTS = [
  { x: 376, y: 142, name: 'YOLO-World', tone: C.green },
  { x: 246, y: 292, name: 'Grounding DINO', tone: C.purple },
  { x: 190, y: 344, name: 'GLIP', tone: C.blue },
];

const CASES = [
  {
    q: '实时视频流（≥30 FPS）',
    pick: 'YOLO-World',
    tone: C.green,
    why: ['只有它站在 52 FPS 这一档；', '0.12 与 1.5 FPS 的两条路线，连抽帧都跟不上。'],
  },
  {
    q: '用一句话找任意物体，可以等',
    pick: 'Grounding DINO / GLIP',
    tone: C.purple,
    why: ['融合更彻底、描述更自由，', '代价是慢一到两个数量级；离线跑批完全可接受。'],
  },
  {
    q: '小目标质检（图钉、硬币）',
    pick: '先改输入，别急着换模型',
    tone: C.orange,
    why: ['切块或提高输入分辨率，', '让小目标在 P3 上占满一格；', '换更强模型这次没测，别猜。'],
  },
];

const ROW_Y = [64, 154, 244];

export function YoloTradeoff() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(2);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 三角
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(Cc.x, Cc.y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(39,68,110,0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(39,68,110,0.22)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    text(ctx, '速度', A.x, A.y - 16, { size: 19, tone: C.ink, align: 'center', weight: '700' });
    text(ctx, '开放描述的通用性', B.x + 6, B.y + 32, { size: 18, tone: C.muted, align: 'center' });
    text(ctx, '小目标召回', Cc.x - 8, Cc.y + 32, { size: 18, tone: C.muted, align: 'center' });

    // 未测区
    ctx.save();
    ctx.strokeStyle = 'rgba(104,119,143,0.7)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(592, 336, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    text(ctx, '?', 592, 345, { size: 24, tone: C.muted, align: 'center', weight: '700' });
    text(ctx, '这次没测', 592, 392, { size: 15, tone: C.muted, align: 'center' });

    // 点
    DOTS.forEach((d) => {
      ctx.fillStyle = d.tone;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 9, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, d.name, d.x + 16, d.y + 6, { size: 16, tone: C.ink, weight: '600' });
    });

    text(ctx, '三个角不可能同时拿满：往速度走，就要让出容量。', 60, 466, { size: 17, tone: C.muted });

    // 右：场景
    CASES.forEach((c, i) => {
      const y = ROW_Y[i];
      const on = sel === i;
      ctx.fillStyle = on ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.55)';
      roundRect(ctx, 730, y, 670, 74, 10);
      ctx.fill();
      ctx.strokeStyle = on ? c.tone : 'rgba(39,68,110,0.12)';
      ctx.lineWidth = on ? 2.4 : 1.2;
      ctx.stroke();
      text(ctx, c.q, 754, y + 32, { size: 19, tone: C.ink, weight: on ? '700' : '600' });
      text(ctx, '→ ' + c.pick, 754, y + 58, { size: 17, tone: c.tone, weight: '600' });
    });

    // 理由
    ctx.fillStyle = 'rgba(39,68,110,0.05)';
    roundRect(ctx, 730, 320, 670, 132, 10);
    ctx.fill();
    const c = CASES[sel];
    text(ctx, '为什么', 754, 350, { size: 15, tone: C.muted });
    c.why.forEach((ln, i) => text(ctx, ln, 754, 380 + i * 26, { size: 17, tone: C.ink }));
  }, [sel]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const y = (e.clientY - r.top) * (H / r.height);
    const i = ROW_Y.findIndex((v) => y >= v - 6 && y <= v + 80);
    if (i >= 0) setSel(i);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div style={{ fontSize: 18, color: C.muted }}>
        点右边任意一个场景：看它落在三角的哪一角，以及为什么不选另外两条。
      </div>
    </div>
  );
}
