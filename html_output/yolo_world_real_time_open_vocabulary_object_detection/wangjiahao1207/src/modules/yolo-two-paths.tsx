import React, { useEffect, useRef, useState } from 'react';
import { C, book, card, plank, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 500;

export function YoloTwoPaths() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [t2i, setT2i] = useState(true);
  const [i2t, setI2t] = useState(false);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 书架（右）
    const sx = 700;
    [430, 320, 210].forEach((y, ri) => {
      plank(ctx, sx, y, 660, 10);
      for (let i = 0; i < 12; i += 1) {
        const bh = 78 - ((i * 19) % 4) * 9;
        const hot = t2i && ri === 1 && (i === 3 || i === 7);
        book(ctx, sx + 12 + i * 52, y - bh, 42, bh, i + ri * 5, {
          glow: hot ? 0.55 : 0,
        });
      }
    });
    text(ctx, '多尺度图像特征（三层书脊）', sx + 12, 480, { size: 20, tone: C.muted });

    // 词卡（左）
    text(ctx, '读者报的词', 70, 96, { size: 22, tone: C.muted });
    const label = i2t ? '园艺·绿脊厚本' : '园艺';
    card(ctx, 70, 130, 250, 78, '园艺', { on: t2i, tone: t2i ? C.orange : C.line });
    if (i2t) {
      card(ctx, 70, 236, 250, 78, label, { on: true, tone: C.purple });
      text(ctx, '被图像改写过一次', 70, 340, { size: 19, tone: C.purple });
    } else {
      text(ctx, '还没看图像', 70, 340, { size: 19, tone: C.muted });
    }

    // 两条通路
    const drawArrow = (y: number, dir: 1 | -1, tone: string, label: string, on: boolean) => {
      ctx.save();
      ctx.strokeStyle = on ? tone : 'rgba(33,50,74,0.18)';
      ctx.lineWidth = on ? 5 : 2;
      ctx.setLineDash(on ? [] : [8, 7]);
      ctx.beginPath();
      const x1 = dir === 1 ? 350 : 660;
      const x2 = dir === 1 ? 660 : 350;
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2, y);
      ctx.lineTo(x2 - dir * 16, y - 8);
      ctx.lineTo(x2 - dir * 16, y + 8);
      ctx.closePath();
      ctx.fillStyle = on ? tone : 'rgba(33,50,74,0.2)';
      ctx.fill();
      text(ctx, label, (x1 + x2) / 2, y - 14, { size: 20, tone: on ? tone : C.muted, align: 'center', weight: on ? '600' : '' });
      ctx.restore();
    };
    drawArrow(170, 1, C.orange, '文本 → 图像', t2i);
    drawArrow(280, -1, C.purple, '图像 → 文本', i2t);

    // RepVL-PAN 框
    ctx.save();
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    roundRect(ctx, 330, 110, 350, 250, 14);
    ctx.stroke();
    ctx.restore();
    text(ctx, 'RepVL-PAN', 505, 400, { size: 24, tone: C.blue, align: 'center', weight: '700' });
    text(ctx, t2i && i2t ? '两条都开：词和画面互相修正' : t2i || i2t ? '只开一条：信息只往一边流' : '两条都关：退回普通 YOLO', 505, 434, {
      size: 20,
      tone: t2i && i2t ? C.green : C.muted,
      align: 'center',
    });
  }, [t2i, i2t]);

  const btn = (on: boolean) => ({
    fontSize: 22,
    padding: '8px 20px',
    borderRadius: 10,
    border: `2px solid ${on ? C.orange : 'rgba(33,50,74,0.18)'}`,
    background: on ? 'rgba(240,126,71,0.12)' : '#fffdf8',
    color: C.ink,
    cursor: 'pointer' as const,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={() => setT2i((v) => !v)} style={btn(t2i)}>
          文本 → 图像：{t2i ? '开' : '关'}
        </button>
        <button onClick={() => setI2t((v) => !v)} style={btn(i2t)}>
          图像 → 文本：{i2t ? '开' : '关'}
        </button>
        <span style={{ fontSize: 20, color: C.muted }}>两条通路各自独立，可以单独拆掉做消融</span>
      </div>
    </div>
  );
}
