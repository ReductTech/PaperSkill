import React, { useState } from 'react';
import { C, text, card, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 470;
const OW = 1344;
const OH = 896;
const BOX = [780, 214, 1024, 455]; // x1,y1,x2,y2 in original pixels

export function QwAbsPix() {
  const [mode, setMode] = useState<'abs' | 'norm'>('abs');
  const [w, setW] = useState(OW);
  const h = Math.round((OH * w) / OW);
  const k = w / OW;
  const scaled = BOX.map((v) => Math.round(v * k));

  const ref = useCanvas(
    (ctx) => {
      // photo (always shown in original proportions)
      const px = 48;
      const py = 66;
      const pw = 470;
      const ph = 314;
      card(ctx, px, py, pw, ph, { fill: '#fff', stroke: C.line, radius: 8 });
      card(ctx, px + 8, py + 8, pw - 16, ph - 16, { fill: C.paper, stroke: C.line, radius: 4 });
      // dish at BOX
      const bx = px + 8 + (BOX[0] / OW) * (pw - 16);
      const by = py + 8 + (BOX[1] / OH) * (ph - 16);
      const bw = ((BOX[2] - BOX[0]) / OW) * (pw - 16);
      const bh = ((BOX[3] - BOX[1]) / OH) * (ph - 16);
      ctx.fillStyle = 'rgba(232,116,60,0.42)';
      ctx.beginPath();
      ctx.ellipse(bx + bw / 2, by + bh / 2, bw * 0.38, bh * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = mode === 'abs' ? C.green : C.blue;
      ctx.lineWidth = 3.4;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.restore();
      text(ctx, `当前输入尺寸 ${w} × ${h}`, px, py - 18, { size: 21, tone: C.ink, weight: 600 });

      // top-left of box marker with pixel coords
      ctx.save();
      ctx.fillStyle = mode === 'abs' ? C.green : C.blue;
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // right cards
      const rx = 560;
      card(ctx, rx, 66, 860, 128, {
        fill: mode === 'abs' ? C.greenSoft : '#fff',
        stroke: mode === 'abs' ? 'rgba(34,141,92,0.35)' : C.line,
        radius: 12,
      });
      text(ctx, '绝对像素（Qwen2.5-VL 的写法）', rx + 26, 102, { size: 21, tone: C.green, weight: 700 });
      text(ctx, '区别点：自带输入尺寸', rx + 860 - 26, 102, { size: 19, tone: C.green, weight: 700, align: 'right' });
      text(ctx, `(${scaled[0]}, ${scaled[1]}) → (${scaled[2]}, ${scaled[3]})`, rx + 26, 144, { size: 36, tone: C.ink, weight: 700 });
      text(ctx, w === OW ? '就是原图上的坐标；输出框时按同一张图的像素直接说' : `图被换成 ${w} 宽后，像素写法跟着变成 ${scaled[0]}…`, rx + 26, 176, { size: 19, tone: C.ink2 });

      card(ctx, rx, 208, 860, 128, {
        fill: mode === 'norm' ? C.blueSoft : '#fff',
        stroke: mode === 'norm' ? 'rgba(39,68,110,0.35)' : C.line,
        radius: 12,
      });
      text(ctx, '归一化比例（旧写法：把边长当 1）', rx + 26, 244, { size: 21, tone: C.blue, weight: 700 });
      const nf = BOX.map((v, i) => (v / (i % 2 === 0 ? OW : OH)).toFixed(3));
      text(ctx, `(${nf[0]}, ${nf[1]}) → (${nf[2]}, ${nf[3]})`, rx + 26, 286, { size: 36, tone: C.ink, weight: 700 });
      text(ctx, '比例不随分辨率变，但要乘回去才知道具体是哪个像素', rx + 26, 318, { size: 19, tone: C.ink2 });

      // note for current input
      text(ctx, `归一化后乘回当前尺寸：(${Math.round(Number(nf[0]) * w)}, ${Math.round(Number(nf[1]) * h)}) → (${Math.round(Number(nf[2]) * w)}, ${Math.round(Number(nf[3]) * h)})`, rx + 6, 372, { size: 20, tone: C.ink2 });
      text(ctx, '区别点：绝对像素自带输入尺寸——坐标以这张输入图的真实像素计。', rx + 6, 400, { size: 18, tone: C.ink2 });
      text(ctx, '归一化比例不随尺寸变，但要乘回边长；示例框非论文数据。', rx + 6, 426, { size: 18, tone: C.muted });
    },
    [mode, w],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 48px' }}>
        <button
          onClick={() => setMode('abs')}
          style={{ fontSize: 21, padding: '6px 20px', borderRadius: 20, border: '1.5px solid ' + C.green, background: mode === 'abs' ? C.green : '#fff', color: mode === 'abs' ? '#fff' : C.green, cursor: 'pointer' }}
        >绝对像素</button>
        <button
          onClick={() => setMode('norm')}
          style={{ fontSize: 21, padding: '6px 20px', borderRadius: 20, border: '1.5px solid ' + C.blue, background: mode === 'norm' ? C.blue : '#fff', color: mode === 'norm' ? '#fff' : C.blue, cursor: 'pointer' }}
        >归一化比例</button>
        <span style={{ fontSize: 21, color: C.ink2, marginLeft: 16 }}>输入宽</span>
        <input type="range" min={672} max={1344} step={28} value={w} onChange={(e) => setW(Number(e.target.value))} style={{ flex: 1, accentColor: C.blue }} />
        <span style={{ fontSize: 21, color: C.ink, fontWeight: 600, minWidth: 92 }}>{w} px</span>
      </div>
    </div>
  );
}
