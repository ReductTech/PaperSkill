import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 480;

type Route = {
  name: string;
  tone: string;
  stages: string[];
  fuse: number[];
  online: boolean;
  caption: string[];
  rows: [string, string][];
  good: string;
  bad: string;
  speed: string;
};

const ROUTES: Route[] = [
  {
    name: 'GLIP',
    tone: C.blue,
    stages: ['图像', 'neck 融合', 'head'],
    fuse: [1],
    online: true,
    caption: ['词在推理时现场编码，', '进到 neck 的深层融合'],
    rows: [
      ['检测器', 'ATSS + Swin-T'],
      ['文本编码', 'BERT'],
      ['词的时机', '每次推理，在线'],
    ],
    good: '把检测写成短语定位，对齐做得最久',
    bad: '0.12 FPS，先别谈部署',
    speed: '0.12 FPS',
  },
  {
    name: 'Grounding DINO',
    tone: C.purple,
    stages: ['图像', '编码器融合', '解码器'],
    fuse: [1, 2],
    online: true,
    caption: ['词进 Transformer，', '连查询都由词引导'],
    rows: [
      ['检测器', 'DINO + Swin-T'],
      ['文本编码', 'BERT'],
      ['词的时机', '每次推理，在线'],
    ],
    good: '语言引导最彻底，能接描述与指代',
    bad: '1.5 FPS，仍像离线批处理',
    speed: '1.5 FPS',
  },
  {
    name: 'YOLO-World',
    tone: C.green,
    stages: ['主干', 'PAN 融合', '检测头'],
    fuse: [1],
    online: false,
    caption: ['融合搬进 PAN，W 提前编码，', '还能烤进权重'],
    rows: [
      ['检测器', 'YOLOv8-L'],
      ['文本编码', 'CLIP'],
      ['词的时机', '一次，可烤进权重'],
    ],
    good: '延迟低，能上边缘设备',
    bad: '容量换速度，小目标最吃亏',
    speed: '52.0 FPS',
  },
];

const CX = [40, 490, 940];
const CW = 420;

export function YoloRoutes() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(2);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    ROUTES.forEach((r, i) => {
      const x = CX[i];
      const on = sel === i;
      ctx.fillStyle = on ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.55)';
      roundRect(ctx, x, 40, CW, 428, 12);
      ctx.fill();
      ctx.strokeStyle = on ? r.tone : 'rgba(39,68,110,0.12)';
      ctx.lineWidth = on ? 2.4 : 1.3;
      ctx.stroke();

      text(ctx, r.name, x + 20, 84, { size: 22, tone: on ? r.tone : C.ink, weight: '700' });
      text(ctx, r.speed, x + CW - 20, 84, { size: 19, tone: r.tone, align: 'right', weight: '700' });

      const py = 128;
      const segW = 112;
      const gap = 22;
      r.stages.forEach((s, k) => {
        const sx = x + 20 + k * (segW + gap);
        const hot = r.fuse.includes(k);
        ctx.fillStyle = hot ? 'rgba(240,126,71,0.16)' : 'rgba(39,68,110,0.06)';
        roundRect(ctx, sx, py, segW, 46, 7);
        ctx.fill();
        if (hot) {
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        text(ctx, s, sx + segW / 2, py + 29, {
          size: 16,
          tone: hot ? C.ink : C.muted,
          align: 'center',
          weight: hot ? '600' : '',
        });
        if (k < 2) {
          const ax = sx + segW + 3;
          ctx.strokeStyle = 'rgba(39,68,110,0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ax, py + 23);
          ctx.lineTo(ax + gap - 9, py + 23);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ax + gap - 8, py + 23);
          ctx.lineTo(ax + gap - 16, py + 18);
          ctx.lineTo(ax + gap - 16, py + 28);
          ctx.closePath();
          ctx.fillStyle = 'rgba(39,68,110,0.45)';
          ctx.fill();
        }
      });

      const wx = x + 20 + (r.fuse[0] + 0.5) * segW + r.fuse[0] * gap;
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wx, py - 2);
      ctx.lineTo(wx, py - 30);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx, py);
      ctx.lineTo(wx - 6, py - 10);
      ctx.lineTo(wx + 6, py - 10);
      ctx.closePath();
      ctx.fillStyle = C.orange;
      ctx.fill();
      text(ctx, r.online ? '词' : 'W', wx + 9, py - 14, { size: 16, tone: C.orange, weight: '700' });

      r.caption.forEach((ln, k) => text(ctx, ln, x + 20, 210 + k * 24, { size: 16, tone: C.muted }));

      r.rows.forEach(([k, v], j) => {
        const ry = 268 + j * 40;
        text(ctx, k, x + 20, ry, { size: 15, tone: C.muted });
        text(ctx, v, x + 118, ry, { size: 17, tone: C.ink });
      });

      ctx.fillStyle = on ? 'rgba(240,126,71,0.10)' : 'rgba(39,68,110,0.04)';
      roundRect(ctx, x + 16, 388, CW - 32, 62, 8);
      ctx.fill();
      text(ctx, '＋', x + 30, 414, { size: 17, tone: C.green, weight: '700' });
      text(ctx, r.good, x + 50, 414, { size: 16, tone: C.ink });
      text(ctx, '－', x + 30, 438, { size: 17, tone: C.red, weight: '700' });
      text(ctx, r.bad, x + 50, 438, { size: 16, tone: C.muted });
    });
  }, [sel]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const i = CX.findIndex((v) => x >= v - 10 && x <= v + CW + 10);
    if (i >= 0) setSel(i);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div style={{ fontSize: 18, color: C.muted }}>
        点任意一列：同样的输入，三条路线把「词」放在不同的位置、不同的时机——速度差就出在这里。
      </div>
    </div>
  );
}
