import React, { useState } from 'react';
import { C, text, card, dot, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 528;
const SPAN = 30; // seconds timeline

export function QwMrope() {
  const [fps, setFps] = useState(2);
  const [ev, setEv] = useState(13);
  const oldId = Math.round(ev * fps);
  const newId = ev;

  const ref = useCanvas(
    (ctx) => {
      // header: MRoPE three axes
      card(ctx, 48, 20, 1376, 96, { fill: C.faint, stroke: 'transparent', radius: 12 });
      text(ctx, 'MRoPE：旋转角拆成时间 / 高度 / 宽度三分量', 70, 54, { size: 21, tone: C.ink, weight: 700 });
      text(ctx, '每个 patch 同时拿到 T / H / W 三组位置 ID，各转一份角度。', 70, 84, { size: 18, tone: C.ink2 });
      [
        ['T · temporal（时间）', '第几帧 / 绝对秒', C.purple, 690],
        ['H · height（高度）', 'patch 第几行', C.blue, 935],
        ['W · width（宽度）', 'patch 第几列', C.green, 1175],
      ].forEach(([k, v, tone, x]) => {
        text(ctx, k as string, x as number, 56, { size: 17, tone: tone as string, weight: 700 });
        text(ctx, v as string, x as number, 84, { size: 17, tone: C.ink2 });
      });

      // callout: link to absolute pixel coordinates
      card(ctx, 48, 130, 1376, 82, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.25)', radius: 12 });
      text(ctx, '为什么能写出高精度的绝对像素坐标：底层原因', 70, 158, { size: 20, tone: C.green, weight: 700 });
      text(ctx, 'MRoPE 把每个 patch 的“第几行 / 第几列 / 第几帧”空间结构，直接焊进了它的位置向量（讲解判断，非论文实验）。', 70, 186, { size: 19, tone: C.ink });

      // timeline
      const x0 = 110;
      const x1 = 1330;
      const y = 298;
      const px = (s: number) => x0 + (s / SPAN) * (x1 - x0);
      card(ctx, x0 - 20, 232, x1 - x0 + 40, 236, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '同一段 30 秒视频，同一个事件（秒）', 92, 264, { size: 20, tone: C.ink, weight: 600 });

      // tick seconds
      for (let s = 0; s <= SPAN; s += 5) {
        ctx.fillStyle = 'rgba(104,119,143,0.35)';
        ctx.fillRect(px(s), y - 6, 1, 150);
        text(ctx, `${s}s`, px(s), y + 166, { size: 17, tone: C.muted, align: 'center' });
      }

      // row 1: Qwen2-VL frame index
      const rowA = y;
      const onRight = ev <= 22;
      const lx = onRight ? px(ev) + 8 : px(ev) - 8;
      const lal = onRight ? ('left' as const) : ('right' as const);
      text(ctx, 'Qwen2-VL：时间 ID = 帧序号', 92, rowA + 8, { size: 19, tone: C.red, weight: 600 });
      for (let s = 0; s <= SPAN; s += 1 / fps) {
        const ok = Math.abs(s - Math.round(s)) < 1e-6;
        dot(ctx, px(s), rowA + 34, ok ? 4.2 : 3.2, ok ? 'rgba(196,63,82,0.6)' : 'rgba(196,63,82,0.4)');
      }
      // event marker A
      ctx.save();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(px(ev), rowA - 2);
      ctx.lineTo(px(ev), rowA + 62);
      ctx.stroke();
      ctx.restore();
      text(ctx, `第 ${oldId} 帧`, lx, rowA + 24, { size: 19, tone: C.red, weight: 700, align: lal });

      // row 2: Qwen2.5 absolute time
      const rowB = y + 92;
      text(ctx, 'Qwen2.5-VL：时间 ID 对准绝对时间', 92, rowB + 8, { size: 19, tone: C.green, weight: 600 });
      for (let s = 0; s <= SPAN; s += 1 / fps) {
        const ok = Math.abs(s - Math.round(s)) < 1e-6;
        dot(ctx, px(s), rowB + 34, ok ? 4.2 : 3.2, ok ? 'rgba(34,141,92,0.6)' : 'rgba(34,141,92,0.4)');
      }
      ctx.save();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(px(ev), rowB - 2);
      ctx.lineTo(px(ev), rowB + 62);
      ctx.stroke();
      ctx.restore();
      text(ctx, `时间 ID ≈ ${newId}（示意：1 秒记 1 个 ID）`, lx, rowB + 24, { size: 19, tone: C.green, weight: 700, align: lal });

      // right-bottom summary
      card(ctx, 92, 478, 1290, 36, { fill: C.greenSoft, stroke: 'transparent', radius: 8 });
      text(ctx, `切到 ${fps} fps：同一事件，帧序号写法是第 ${oldId} 帧（跟着抽帧率漂），绝对时间写法仍是第 ${ev} 秒`, 112, 502, { size: 19, tone: C.ink });
    },
    [fps, ev],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 48px' }}>
        <span style={{ fontSize: 21, color: C.ink2 }}>事件出现在</span>
        <input type="range" min={1} max={SPAN} step={1} value={ev} onChange={(e) => setEv(Number(e.target.value))} style={{ flex: 1, accentColor: C.green }} />
        <span style={{ fontSize: 21, color: C.ink, fontWeight: 600, minWidth: 72 }}>{ev} 秒</span>
        <span style={{ fontSize: 21, color: C.ink2, marginLeft: 12 }}>抽帧率</span>
        {[1, 2, 4].map((f) => (
          <button
            key={f}
            onClick={() => setFps(f)}
            style={{
              fontSize: 19, padding: '5px 14px', borderRadius: 16, cursor: 'pointer',
              border: '1.5px solid ' + C.purple,
              background: fps === f ? C.purple : '#fff', color: fps === f ? '#fff' : C.purple,
              fontWeight: fps === f ? 700 : 500,
            }}
          >
            {f} fps
          </button>
        ))}
      </div>
    </div>
  );
}
