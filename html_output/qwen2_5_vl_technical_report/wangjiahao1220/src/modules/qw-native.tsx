import React, { useState } from 'react';
import { C, text, card, arrow, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 524;

export function QwNative() {
  const [w, setW] = useState(1344);
  const [h, setH] = useState(896);
  const gw = w / 14;
  const gh = h / 14;
  const patches = gw * gh;
  const tokens = patches / 4;

  const ref = useCanvas(
    (ctx) => {
      // frame for the dynamic-resolution photo
      const bx = 60;
      const by = 70;
      const scale = Math.min(430 / w, 310 / h);
      const bw = w * scale;
      const bh = h * scale;
      card(ctx, bx, by, bw, bh, { fill: C.paper, stroke: C.blue, radius: 6, width: 2 });
      // grid every 14 source px
      ctx.save();
      ctx.strokeStyle = 'rgba(39,68,110,0.18)';
      ctx.lineWidth = 1;
      const stepX = Math.max(8, 14 * scale);
      const stepY = Math.max(8, 14 * scale);
      for (let x = stepX; x < bw; x += stepX) {
        ctx.beginPath();
        ctx.moveTo(bx + x, by);
        ctx.lineTo(bx + x, by + bh);
        ctx.stroke();
      }
      for (let y = stepY; y < bh - 1; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(bx, by + y);
        ctx.lineTo(bx + bw, by + y);
        ctx.stroke();
      }
      ctx.restore();
      text(ctx, `输入 ${w} × ${h}`, bx, by - 18, { size: 24, tone: C.blue, weight: 600 });
      text(ctx, '任意长宽比都行，只要两条边都是 28 的倍数', bx, by + bh + 30, { size: 19, tone: C.muted });

      // patch grid readout
      text(ctx, `${gw} × ${gh}`, 580, 140, { size: 46, tone: C.ink, weight: 700 });
      text(ctx, `= ${patches} 个 14×14 patch`, 580, 180, { size: 22, tone: C.ink2 });

      arrow(ctx, 580, 206, 580, 244, C.muted, 2.5, 9);
      card(ctx, 560, 252, 300, 64, { fill: C.blueSoft, stroke: 'rgba(39,68,110,0.25)', radius: 10 });
      text(ctx, '相邻 4 块拼一组', 690, 278, { size: 20, tone: C.blue, align: 'center', weight: 600 });
      text(ctx, '两层 MLP：1 组 → 1 token', 690, 302, { size: 18, tone: C.ink2, align: 'center' });
      arrow(ctx, 690, 320, 690, 352, C.muted, 2.5, 9);

      text(ctx, `${tokens} token`, 580, 420, { size: 54, tone: C.green, weight: 700 });
      text(ctx, '= 任意分辨率，都只有原 patch 数的四分之一进 LLM', 580, 460, { size: 20, tone: C.ink2 });

      // right column: why 28
      card(ctx, 960, 50, 448, 160, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '为什么要 28 的倍数', 988, 84, { size: 21, tone: C.ink, weight: 700 });
      text(ctx, 'patch 是 14×14；推给 LLM 前', 988, 116, { size: 19, tone: C.ink2 });
      text(ctx, '相邻 4 块拼一组（2×2 = 28×28）', 988, 144, { size: 19, tone: C.ink2 });
      text(ctx, '再经两层 MLP 译成 1 个 token。', 988, 172, { size: 19, tone: C.ink2 });
      text(ctx, '图片保持原比例，边长对齐到 28 的倍数。', 988, 198, { size: 17, tone: C.muted });

      card(ctx, 960, 226, 448, 222, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.25)', radius: 12 });
      text(ctx, '合并器 MLP：一进一出，只改表示', 988, 260, { size: 20, tone: C.green, weight: 700 });
      text(ctx, '① 4 块拼一组时，数量已经变成 1/4；', 988, 290, { size: 18, tone: C.ink2 });
      text(ctx, 'MLP 1 组进、1 个 token 出——只改表示，', 988, 314, { size: 18, tone: C.ink2 });
      text(ctx, '不再减数量。', 988, 338, { size: 18, tone: C.ink2 });
      text(ctx, '② 理解钩子：拿掉不报错，LLM 内部投影能', 988, 366, { size: 18, tone: C.ink2 });
      text(ctx, '转维度，却要自己硬猜；合并器 = 提前翻好。', 988, 390, { size: 18, tone: C.ink2 });
      text(ctx, '（课堂理解：拿掉不报错；论文没做此消融）', 988, 434, { size: 15, tone: C.muted });

      text(ctx, '对照：固定 224/448 → token 固定、小字先丢；原生动态 → token 随图变长、细节不丢（代价：长图更贵，所以配窗口注意力）。', 48, 506, { size: 17, tone: C.muted });
    },
    [w, h],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 22, color: C.ink2 }}>宽</span>
        <input type="range" min={336} max={1400} step={28} value={w} onChange={(e) => setW(Number(e.target.value))} style={{ flex: 1, minWidth: 180, accentColor: C.blue }} />
        <span style={{ fontSize: 22, color: C.ink, fontWeight: 600, minWidth: 92 }}>{w} px</span>
        <span style={{ fontSize: 22, color: C.ink2, marginLeft: 20 }}>高</span>
        <input type="range" min={224} max={980} step={28} value={h} onChange={(e) => setH(Number(e.target.value))} style={{ flex: 1, minWidth: 180, accentColor: C.blue }} />
        <span style={{ fontSize: 22, color: C.ink, fontWeight: 600, minWidth: 92 }}>{h} px</span>
      </div>
    </div>
  );
}
