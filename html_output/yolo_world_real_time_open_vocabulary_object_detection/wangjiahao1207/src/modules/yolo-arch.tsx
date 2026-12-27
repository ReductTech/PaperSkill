import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 500;

const LANES = [
  {
    tag: 'P5',
    stride: '32',
    grid: '20×20',
    role: '语义最抽象，负责大物体',
    detail: '小目标在这里常常不到 1 格，细节已经被下采样抹平',
  },
  {
    tag: 'P4',
    stride: '16',
    grid: '40×40',
    role: '中间层，中等物体的主场',
    detail: '细节和语义各占一半，是多数物体的主要来源',
  },
  {
    tag: 'P3',
    stride: '8',
    grid: '80×80',
    role: '细节最多，小目标只能靠它',
    detail: '图钉、硬币这类物体，只有在这一层还占得满一格',
  },
];

const LY = [130, 218, 306];
const LH = 64;
const BUS = 500;

export function YoloArch() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [lv, setLv] = useState(2);
  const [on, setOn] = useState(true);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    const arrow = (x1: number, y1: number, x2: number, y2: number, tone: string, dash = false) => {
      ctx.save();
      ctx.strokeStyle = tone;
      ctx.lineWidth = 2.2;
      if (dash) ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 9 * Math.cos(a - 0.4), y2 - 9 * Math.sin(a - 0.4));
      ctx.lineTo(x2 - 9 * Math.cos(a + 0.4), y2 - 9 * Math.sin(a + 0.4));
      ctx.closePath();
      ctx.fillStyle = tone;
      ctx.fill();
      ctx.restore();
    };

    // 输入图
    ctx.fillStyle = '#e8eeff';
    roundRect(ctx, 40, 150, 150, 230, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(39,68,110,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // 板 + 图钉 + 罐子
    ctx.fillStyle = '#dcc9a8';
    ctx.fillRect(52, 170, 126, 150);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(52, 170, 126, 8);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(96, 210, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(95, 210, 3, 14);
    ctx.fillStyle = C.blue;
    roundRect(ctx, 128, 246, 40, 62, 6);
    ctx.fill();
    text(ctx, '输入图', 115, 366, { size: 17, tone: C.muted, align: 'center' });

    // 主干
    ctx.fillStyle = 'rgba(39,68,110,0.08)';
    roundRect(ctx, 210, 150, 110, 230, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(39,68,110,0.3)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, 'YOLOv8', 265, 246, { size: 19, tone: C.ink, align: 'center', weight: '700' });
    text(ctx, '主干', 265, 272, { size: 19, tone: C.ink, align: 'center' });
    text(ctx, 'C3 / C4 / C5', 265, 330, { size: 16, tone: C.muted, align: 'center' });

    arrow(190, 265, 208, 265, 'rgba(39,68,110,0.5)');

    // 三层通路
    LANES.forEach((l, i) => {
      const y = LY[i];
      const active = lv === i;
      // 主干 → X
      arrow(320, y + LH / 2, 348, y + LH / 2, 'rgba(39,68,110,0.45)');

      ctx.fillStyle = active ? 'rgba(39,68,110,0.14)' : 'rgba(39,68,110,0.07)';
      roundRect(ctx, 350, y, 120, LH, 8);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      text(ctx, `X${i === 0 ? '5' : i === 1 ? '4' : '3'}`, 410, y + 27, {
        size: 20,
        tone: C.ink,
        align: 'center',
        weight: '700',
      });
      text(ctx, l.grid, 410, y + 49, { size: 16, tone: C.muted, align: 'center' });

      arrow(470, y + LH / 2, 518, y + LH / 2, 'rgba(39,68,110,0.45)');

      ctx.fillStyle = on ? 'rgba(240,126,71,0.13)' : 'rgba(39,68,110,0.06)';
      roundRect(ctx, 520, y, 170, LH, 8);
      ctx.fill();
      ctx.strokeStyle = on ? 'rgba(240,126,71,0.75)' : 'rgba(39,68,110,0.25)';
      ctx.lineWidth = on ? 2 : 1.4;
      if (!on) ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, on ? 'T-CSPLayer' : 'CSPLayer', 605, y + 27, {
        size: 18,
        tone: on ? C.orange : C.muted,
        align: 'center',
        weight: '700',
      });
      text(ctx, on ? '词来当门控' : '普通卷积融合', 605, y + 49, { size: 15, tone: C.muted, align: 'center' });

      arrow(690, y + LH / 2, 728, y + LH / 2, 'rgba(39,68,110,0.45)');

      ctx.fillStyle = active ? 'rgba(34,141,92,0.14)' : 'rgba(34,141,92,0.07)';
      roundRect(ctx, 730, y, 110, LH, 8);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      text(ctx, l.tag, 785, y + 27, { size: 21, tone: C.green, align: 'center', weight: '700' });
      text(ctx, `stride ${l.stride}`, 785, y + 49, { size: 15, tone: C.muted, align: 'center' });
    });

    // W 块
    ctx.fillStyle = on ? '#fff3e6' : 'rgba(39,68,110,0.05)';
    roundRect(ctx, 500, 30, 260, 66, 10);
    ctx.fill();
    ctx.strokeStyle = on ? C.orange : 'rgba(39,68,110,0.28)';
    ctx.lineWidth = 2.2;
    if (!on) ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, 'W = CLIP(词表)', 630, 62, { size: 21, tone: on ? C.ink : C.muted, align: 'center', weight: '700' });
    text(ctx, 'C 个词 × D 维，同一个 W 送到三层', 630, 84, { size: 15, tone: C.muted, align: 'center' });

    // 总线：W → 每层
    const busTone = on ? C.orange : 'rgba(39,68,110,0.3)';
    ctx.save();
    ctx.strokeStyle = busTone;
    ctx.lineWidth = 2.2;
    if (!on) ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(BUS, 96);
    ctx.lineTo(BUS, 338);
    ctx.stroke();
    ctx.restore();
    [162, 250, 338].forEach((cy) => {
      arrow(BUS, cy, 518, cy, busTone, !on);
    });

    // 三层 → I-Pooling
    ctx.save();
    ctx.strokeStyle = 'rgba(124,58,237,0.75)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(840, 162);
    ctx.lineTo(855, 162);
    ctx.moveTo(840, 250);
    ctx.lineTo(855, 250);
    ctx.moveTo(840, 338);
    ctx.lineTo(855, 338);
    ctx.moveTo(855, 162);
    ctx.lineTo(855, 429);
    ctx.stroke();
    ctx.restore();
    arrow(855, 429, 868, 429, 'rgba(124,58,237,0.85)');

    ctx.fillStyle = 'rgba(124,58,237,0.08)';
    roundRect(ctx, 870, 396, 250, 66, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(124,58,237,0.6)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text(ctx, 'I-Pooling Attention', 995, 424, { size: 18, tone: C.purple, align: 'center', weight: '700' });
    text(ctx, '三层各 3×3 → 27 个 token', 995, 446, { size: 15, tone: C.muted, align: 'center' });

    // 回写 W′
    ctx.save();
    ctx.strokeStyle = 'rgba(124,58,237,0.7)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(995, 396);
    ctx.lineTo(995, 122);
    ctx.lineTo(760, 122);
    ctx.stroke();
    ctx.restore();
    arrow(760, 122, 760, 98, 'rgba(124,58,237,0.85)');
    text(ctx, 'W′ = W + MHA(W, X̃, X̃)：反过来改词', 1000, 128, { size: 17, tone: C.purple });

    // 右侧读数
    const l = LANES[lv];
    ctx.fillStyle = 'rgba(39,68,110,0.06)';
    roundRect(ctx, 1140, 130, 268, 250, 12);
    ctx.fill();
    text(ctx, l.tag, 1164, 174, { size: 30, tone: C.green, weight: '700' });
    text(ctx, `stride ${l.stride} · ${l.grid}`, 1164, 204, { size: 18, tone: C.muted });
    text(ctx, l.role, 1164, 244, { size: 19, tone: C.ink, weight: '600' });
    const ls = l.detail.match(/.{1,13}/g) || [];
    ls.forEach((ln, i) => text(ctx, ln, 1164, 282 + i * 26, { size: 17, tone: C.muted }));
    text(ctx, on ? '这一层每个点都和 W 算一次' : '没有词，门控全为 1', 1164, 356, {
      size: 16,
      tone: on ? C.orange : C.red,
    });

    text(ctx, '点任意一层：看它负责什么尺度。CLIP 只编码一次词表，W 被送到三层各算一次。', 60, 486, {
      size: 18,
      tone: C.muted,
    });
  }, [lv, on]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const y = (e.clientY - r.top) * (H / r.height);
    const i = LANES.findIndex((_, k) => y >= LY[k] - 10 && y <= LY[k] + LH + 10);
    if (i >= 0) setLv(i);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => setOn((v) => !v)}
          style={{
            fontSize: 20,
            padding: '7px 16px',
            borderRadius: 9,
            border: `2px solid ${on ? C.orange : 'rgba(33,50,74,0.18)'}`,
            background: on ? 'rgba(240,126,71,0.12)' : '#fffdf8',
            color: C.ink,
            cursor: 'pointer',
          }}
        >
          文本分支：{on ? '开' : '关'}
        </button>
        <span style={{ fontSize: 18, color: C.muted }}>
          关掉之后，三层就只剩普通卷积融合——那正是改进前的 YOLO。
        </span>
      </div>
    </div>
  );
}
