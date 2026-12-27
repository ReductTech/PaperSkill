import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 470;

const GROUPS: { name: string; def: string[]; judge: string[]; kind: 'rare' | 'small' | 'large' }[] = [
  {
    name: '稀有物体',
    def: ['不常出现在词表里的类别'],
    judge: ['只给类别名', '能不能靠词框到'],
    kind: 'rare',
  },
  {
    name: '小目标',
    def: ['图钉、硬币这类小东西', '边长常常只有十几像素'],
    judge: ['小框能不能压过', '0.25 这条线'],
    kind: 'small',
  },
  {
    name: '大物体',
    def: ['占屏面积大的主体', '如柜子、整张桌子'],
    judge: ['框是否稳定', '边界贴不贴合'],
    kind: 'large',
  },
];

const CX = [566, 856, 1146];
const CW = 254;

export function YoloExpSetup() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [thr, setThr] = useState(25);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 左：统一设置
    ctx.fillStyle = 'rgba(39,68,110,0.05)';
    roundRect(ctx, 60, 52, 480, 236, 12);
    ctx.fill();
    text(ctx, '统一设置', 88, 96, { size: 24, tone: C.ink, weight: '700' });

    const rows = [
      ['权重 / 输入', '同一套权重、同一批图，只换测试组'],
      ['阈值', '统一 0.25，三组用的是同一个数'],
      ['只看两件事', '框到了吗；框得准不准'],
    ];
    rows.forEach(([k, v], i) => {
      const y = 140 + i * 46;
      text(ctx, k, 88, y, { size: 17, tone: C.muted });
      text(ctx, v, 190, y, { size: 18, tone: C.ink });
    });

    // 阈值条
    ctx.fillStyle = 'rgba(240,126,71,0.06)';
    roundRect(ctx, 60, 304, 480, 130, 12);
    ctx.fill();
    text(ctx, '0.25 这条线在做什么', 88, 336, { size: 19, tone: C.ink, weight: '600' });

    const bx = 92;
    const bw = 416;
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, 'rgba(34,141,92,0.35)');
    g.addColorStop(0.5, 'rgba(240,126,71,0.45)');
    g.addColorStop(1, 'rgba(196,63,82,0.45)');
    ctx.fillStyle = g;
    roundRect(ctx, bx, 356, bw, 14, 7);
    ctx.fill();

    const mx = bx + (thr / 100) * bw;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx, 346);
    ctx.lineTo(mx, 380);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(mx, 342);
    ctx.lineTo(mx - 7, 332);
    ctx.lineTo(mx + 7, 332);
    ctx.closePath();
    ctx.fill();
    text(ctx, (thr / 100).toFixed(2), mx, 402, { size: 18, tone: C.ink, align: 'center', weight: '700' });

    text(ctx, '调低：框更多，误检更多', bx, 424, { size: 15, tone: C.green });
    text(ctx, '调高：漏检更多', bx + bw, 424, { size: 15, tone: C.red, align: 'right' });

    // 右：三组
    GROUPS.forEach((gp, i) => {
      const x = CX[i];
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      roundRect(ctx, x, 52, CW, 382, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(39,68,110,0.14)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 图标
      const iy = 118;
      if (gp.kind === 'rare') {
        ctx.strokeStyle = C.green;
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 92, iy - 34, 70, 68);
        ctx.setLineDash([]);
        ctx.fillStyle = C.blue;
        ctx.beginPath();
        ctx.moveTo(x + 112, iy - 20);
        ctx.quadraticCurveTo(x + 127, iy - 34, x + 142, iy - 20);
        ctx.lineTo(x + 138, iy + 26);
        ctx.lineTo(x + 116, iy + 26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = C.green;
        ctx.font = '700 26px system-ui, sans-serif';
        ctx.fillText('?', x + 178, iy - 18);
      } else if (gp.kind === 'small') {
        ctx.fillStyle = '#dcc9a8';
        roundRect(ctx, x + 62, iy - 44, 130, 88, 6);
        ctx.fill();
        ctx.fillStyle = '#c9a227';
        ctx.beginPath();
        ctx.arc(x + 96, iy + 8, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.red;
        ctx.beginPath();
        ctx.arc(x + 150, iy - 14, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + 149, iy - 14, 3, 16);
        ctx.strokeStyle = C.red;
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.8;
        ctx.strokeRect(x + 78, iy - 10, 92, 40);
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = '#cbb79a';
        roundRect(ctx, x + 74, iy - 50, 108, 100, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 128, iy - 50);
        ctx.lineTo(x + 128, iy + 50);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(x + 118, iy - 6, 5, 18);
        ctx.fillRect(x + 132, iy - 6, 5, 18);
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 2.4;
        ctx.strokeRect(x + 68, iy - 56, 120, 112);
      }

      text(ctx, gp.name, x + CW / 2, 208, { size: 23, tone: C.ink, align: 'center', weight: '700' });

      gp.def.forEach((ln, k) =>
        text(ctx, ln, x + CW / 2, 248 + k * 26, { size: 17, tone: C.muted, align: 'center' }),
      );

      text(ctx, '判据', x + 28, 336, { size: 16, tone: C.muted });
      gp.judge.forEach((ln, k) => text(ctx, ln, x + 28, 366 + k * 26, { size: 17, tone: C.ink }));
    });

    text(ctx, '阈值的方向是通用性质；具体每组漏了多少，属于实测，本页不代填。', 60, 456, {
      size: 17,
      tone: C.muted,
    });
  }, [thr]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 20, color: C.ink }}>阈值</span>
        <input
          type="range"
          min={5}
          max={95}
          step={5}
          value={thr}
          onChange={(e) => setThr(Number(e.target.value))}
          style={{ flex: 1, minWidth: 260, maxWidth: 520, accentColor: C.orange }}
        />
        <button
          onClick={() => setThr(25)}
          style={{
            fontSize: 19,
            padding: '6px 14px',
            borderRadius: 9,
            border: '2px solid rgba(33,50,74,0.18)',
            background: '#fffdf8',
            color: C.ink,
            cursor: 'pointer',
          }}
        >
          回到 0.25
        </button>
      </div>
    </div>
  );
}
