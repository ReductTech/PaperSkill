import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 470;

const LEVELS = [
  { tag: 'P3', stride: 8, note: '80×80：细节还在' },
  { tag: 'P4', stride: 16, note: '40×40：已经开始糊' },
  { tag: 'P5', stride: 32, note: '20×20：只剩一个色块' },
];

const PX = [420, 700, 980];
const PW = 250;

export function YoloSmallObj() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pin, setPin] = useState(14);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 左：输入局部（1:1）
    ctx.fillStyle = '#dcc9a8';
    roundRect(ctx, 60, 84, 320, 300, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(39,68,110,0.18)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const cx = 220;
    const cy = 234;
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(cx, cy, pin * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - pin * 0.04, cy, Math.max(1.5, pin * 0.08), pin * 0.9);

    ctx.strokeStyle = 'rgba(196,63,82,0.65)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - pin / 2 - 2, cy - pin / 2 - 2, pin + 4, pin + 4);
    ctx.setLineDash([]);

    text(ctx, `输入局部 1:1 · 图钉 ${pin} px`, 70, 110, { size: 16, tone: C.muted });

    // 右：三层格点
    LEVELS.forEach((l, i) => {
      const x = PX[i];
      const cov = pin / l.stride;
      const ok = cov >= 1;

      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      roundRect(ctx, x, 84, PW, 300, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(39,68,110,0.13)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      text(ctx, l.tag, x + 22, 128, { size: 26, tone: C.ink, weight: '700' });
      text(ctx, `stride ${l.stride}`, x + 78, 126, { size: 17, tone: C.muted });
      text(ctx, l.note, x + 22, 154, { size: 15, tone: C.muted });

      // 10 个格子
      const gx = x + 18;
      const gy = 176;
      const cell = 21;
      for (let k = 0; k < 10; k += 1) {
        ctx.fillStyle = 'rgba(39,68,110,0.05)';
        ctx.fillRect(gx + k * cell, gy, cell, cell);
        ctx.strokeStyle = 'rgba(39,68,110,0.18)';
        ctx.lineWidth = 1;
        ctx.strokeRect(gx + k * cell, gy, cell, cell);
      }

      // 覆盖条：从第 2 格开始
      const w = Math.min(9 * cell, cov * cell);
      ctx.fillStyle = ok ? 'rgba(34,141,92,0.55)' : 'rgba(196,63,82,0.5)';
      roundRect(ctx, gx + cell, gy + 3, w, cell - 6, 3);
      ctx.fill();

      text(ctx, ok ? `覆盖 ${cov.toFixed(1)} 格` : `只覆盖 ${cov.toFixed(1)} 格`, x + 22, 236, {
        size: 21,
        tone: ok ? C.green : C.red,
        weight: '700',
      });
      text(ctx, ok ? '还能占满至少一格' : '不足一格：这里没有它', x + 22, 264, {
        size: 16,
        tone: C.muted,
      });
      text(ctx, `1 格 = ${l.stride}×${l.stride} 像素`, x + 22, 300, { size: 15, tone: C.muted });
      text(ctx, `${pin} ÷ ${l.stride} = ${cov.toFixed(2)}`, x + 22, 334, { size: 15, tone: C.muted });
    });

    text(ctx, '几何上：物体在特征图上的大小 = 像素边长 ÷ stride。猜想的起点就在这里。', 60, 428, {
      size: 18,
      tone: C.ink,
    });
    text(ctx, '这是算术，不是实测；它解释「为什么可能漏」，还需要逐层可视化的证据才能定论。', 60, 452, {
      size: 16,
      tone: C.muted,
    });
  }, [pin]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <span style={{ fontSize: 20, color: C.ink }}>图钉边长</span>
        <input
          type="range"
          min={6}
          max={64}
          step={2}
          value={pin}
          onChange={(e) => setPin(Number(e.target.value))}
          style={{ flex: 1, minWidth: 260, maxWidth: 620, accentColor: C.red }}
        />
        <span style={{ fontSize: 19, color: C.ink, minWidth: 62 }}>{pin} px</span>
      </div>
    </div>
  );
}
