import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 460;

const PROMPTS = [
  { p: '图钉', s: 0.35, why: '过线，框住了' },
  { p: 'pushpin', s: 0.3, why: '也过线，但更低' },
  { p: '一个银色的小图钉', s: 0.21, why: '没过线：框没了' },
];

const ROW_Y = [86, 190, 294];
const BAR_X = 690;
const BAR_MAX = 420;
const SCALE = 0.6;
const THR = 0.25;

export function YoloPrompt() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(0);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 左：同一个物体
    ctx.fillStyle = '#dcc9a8';
    roundRect(ctx, 60, 74, 330, 250, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(39,68,110,0.16)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(225, 200, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(224, 200, 3, 20);

    ctx.strokeStyle = C.green;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(205, 180, 40, 56);
    text(ctx, '框没变，物体没变', 225, 352, { size: 18, tone: C.muted, align: 'center' });

    // 0.25 竖线
    const tx = BAR_X + (THR / SCALE) * BAR_MAX;
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, 66);
    ctx.lineTo(tx, 350);
    ctx.stroke();
    ctx.restore();
    text(ctx, '阈值 0.25', tx + 8, 62, { size: 17, tone: C.ink, weight: '600' });

    PROMPTS.forEach((it, i) => {
      const y = ROW_Y[i];
      const on = sel === i;
      const pass = it.s >= THR;

      if (on) {
        ctx.fillStyle = 'rgba(240,126,71,0.07)';
        roundRect(ctx, 430, y - 14, 960, 88, 10);
        ctx.fill();
      }

      // 词卡
      ctx.fillStyle = '#fffdf4';
      roundRect(ctx, 440, y, 226, 56, 8);
      ctx.fill();
      ctx.strokeStyle = on ? C.orange : 'rgba(39,68,110,0.18)';
      ctx.lineWidth = on ? 2.6 : 1.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(39,68,110,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(448, y + 18);
      ctx.lineTo(658, y + 18);
      ctx.moveTo(448, y + 38);
      ctx.lineTo(658, y + 38);
      ctx.stroke();
      text(ctx, it.p, 553, y + 36, { size: 19, tone: C.ink, align: 'center', weight: '600' });

      // 条形
      ctx.fillStyle = 'rgba(39,68,110,0.08)';
      roundRect(ctx, BAR_X, y + 12, BAR_MAX, 32, 6);
      ctx.fill();
      ctx.fillStyle = pass ? 'rgba(34,141,92,0.75)' : 'rgba(196,63,82,0.72)';
      roundRect(ctx, BAR_X, y + 12, Math.max(8, (it.s / SCALE) * BAR_MAX), 32, 6);
      ctx.fill();
      text(ctx, it.s.toFixed(2), 1100, y + 36, {
        size: 19,
        tone: C.ink,
        align: 'right',
        weight: '700',
      });

      text(ctx, it.why, 1160, y + 36, {
        size: 19,
        tone: pass ? C.green : C.red,
        weight: on ? '700' : '600',
      });
    });

    text(ctx, '数值为示意：只用来展示同一框在不同提示词下的排序变化，不是实测相似度。', 60, 400, {
      size: 17,
      tone: C.muted,
    });
    text(ctx, '词变了，w 就变了；s = α·L2(e)·L2(w)ᵀ + β，框的分数跟着变。', 60, 432, {
      size: 19,
      tone: C.ink,
    });
  }, [sel]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const y = (e.clientY - r.top) * (H / r.height);
    const i = ROW_Y.findIndex((v) => y > v - 14 && y < v + 74);
    if (i >= 0) setSel(i);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div style={{ fontSize: 18, color: C.muted }}>
        点任意一张词卡：同一个框，换一种说法，分数就会上下跳——阈值附近，一跳就是「有」和「没有」。
      </div>
    </div>
  );
}
