import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 520;
const BW = 560;
const BH = 300;
const CX = 412;
const CY = 252;
const REL = [0.34, 0.3, 0.6, 0.66];
const ABS = [REL[0] * BW, REL[1] * BH, REL[2] * BW, REL[3] * BH];

export function GvAbsRel() {
  const [s, setS] = useState(1.3);
  const absFrac = ABS[0] / (BW * s);
  const drift = Math.round(Math.abs(REL[0] * BW * s - ABS[0]));

  const ref = useCanvas(
    (ctx) => {
      card(ctx, 40, 4, 744, 496, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '同一张样张，只改画布大小', 64, 44, { size: 22, tone: C.muted });

      const x0 = CX - (BW * s) / 2;
      const y0 = CY - (BH * s) / 2;
      const w = BW * s;
      const h = BH * s;

      // the sheet
      card(ctx, x0, y0, w, h, { fill: C.paper, stroke: C.line, radius: 6 });
      // shelf rows
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i === 1 ? '#d9cdb4' : '#e6dcc6';
        ctx.fillRect(x0 + 0.06 * w, y0 + (0.12 + i * 0.26) * h, 0.88 * w, 0.1 * h);
      }
      // the target: one booklet on the middle shelf
      const ox = x0 + REL[0] * w;
      const oy = y0 + REL[1] * h;
      const ow = (REL[2] - REL[0]) * w;
      const oh = (REL[3] - REL[1]) * h;
      ctx.fillStyle = 'rgba(166,152,120,0.55)';
      ctx.fillRect(ox, oy, ow, oh);
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.5)';
      ctx.lineWidth = 1.4;
      for (let k = 1; k < 3; k += 1) {
        ctx.beginPath();
        ctx.moveTo(ox, oy + (k * oh) / 3);
        ctx.lineTo(ox + ow, oy + (k * oh) / 3);
        ctx.stroke();
      }
      ctx.restore();

      // relative box: same fractions, always on the booklet
      ctx.save();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 3;
      ctx.strokeRect(ox, oy, ow, oh);
      ctx.restore();

      // absolute box: pixel offsets frozen at 1x
      const ax = x0 + ABS[0];
      const ay = y0 + ABS[1];
      const aw = ABS[2] - ABS[0];
      const ah = ABS[3] - ABS[1];
      ctx.save();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(ax, ay, aw, ah);
      ctx.restore();

      if (Math.abs(s - 1) > 0.03) {
        ctx.save();
        ctx.strokeStyle = 'rgba(196,63,82,0.65)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ax + aw / 2, ay + ah / 2);
        ctx.lineTo(ox + ow / 2, oy + oh / 2);
        ctx.stroke();
        ctx.restore();
        text(ctx, `偏了 ${drift} px`, ox + ow + 12, oy + oh / 2 + 6, {
          size: 19,
          tone: C.red,
          weight: 600,
        });
      }

      // legend
      text(ctx, '实线绿：相对坐标（框跟着内容）', 64, 448, { size: 19, tone: C.green, weight: 600 });
      text(ctx, '虚线红：绝对坐标（像素写死，框不跟）', 64, 476, { size: 19, tone: C.red, weight: 600 });

      // ---- right panel
      card(ctx, 804, 4, 628, 496, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, `画布 ${(BW * s).toFixed(0)} × ${(BH * s).toFixed(0)} px`, 828, 44, { size: 21, tone: C.muted });

      card(ctx, 828, 66, 580, 118, { fill: C.greenSoft, stroke: 'transparent', radius: 10 });
      text(ctx, '相对坐标：0.340', 852, 110, { size: 28, tone: C.green, weight: 700 });
      text(ctx, '画布怎么缩放，这个数都不变，框永远压在册子上。', 852, 144, { size: 20, tone: C.ink2 });
      text(ctx, '代价：它不知道这张纸印了多大。', 852, 172, { size: 20, tone: C.muted });

      card(ctx, 828, 192, 580, 148, { fill: C.redSoft, stroke: 'transparent', radius: 10 });
      text(ctx, `绝对坐标：${ABS[0].toFixed(0)} px`, 852, 232, { size: 26, tone: C.red, weight: 700 });
      text(ctx, `现在指向 ${absFrac.toFixed(3)}（本该 0.340）`, 852, 262, { size: 20, tone: C.ink2 });
      text(ctx, '像素写死在 1 倍画布上，纸一变框就滑走。', 852, 292, { size: 20, tone: C.ink2 });
      text(ctx, '好处：它知道这张纸的真实尺寸。', 852, 320, { size: 20, tone: C.muted });

      card(ctx, 828, 348, 580, 132, { fill: C.faint, stroke: 'transparent', radius: 10 });
      text(ctx, '精度的天花板也不同', 852, 380, { size: 20, tone: C.muted });
      const lines = [
        '三位小数 = 千分之一边长：',
        '1022 图上约 1 px，8000 图上约 8 px。',
        '像素反过来：多准就是多准，换尺寸要重算。',
      ];
      lines.forEach((ln, i) => text(ctx, ln, 852, 408 + i * 24, { size: 20, tone: i === 0 ? C.muted : C.ink2 }));
    },
    [s],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '0 48px' }}>
        <span style={{ fontSize: 24, color: C.ink2 }}>画布缩放</span>
        <input
          type="range"
          min={0.7}
          max={1.4}
          step={0.05}
          value={s}
          onChange={(e) => setS(Number(e.target.value))}
          style={{ flex: 1, accentColor: C.blue }}
        />
        <span style={{ fontSize: 24, color: C.ink, fontWeight: 600, minWidth: 92 }}>×{s.toFixed(2)}</span>
      </div>
    </div>
  );
}
