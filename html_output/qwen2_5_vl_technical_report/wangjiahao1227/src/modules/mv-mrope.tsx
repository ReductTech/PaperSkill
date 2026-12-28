import React, { useState } from 'react';
import { C, text, card, dot, line, useCanvas, W, H } from './mv-kit';

/** s01 — MRoPE's three spatial/temporal components: drag a patch, watch (T, H, W) move. */
export function MvMrope() {
  const [col, setCol] = useState(5);
  const [row, setRow] = useState(3);

  const ref = useCanvas(
    (ctx) => {
      const x0 = 100;
      const y0 = 92;
      const cols = 12;
      const rows = 8;
      const cw = 52;
      const ch = 41;

      // column ruler (W ids)
      card(ctx, x0, 40, cols * cw, 30, { fill: C.wood, stroke: C.woodDark, radius: 5, width: 1.2 });
      for (let c = 1; c <= cols; c += 1) {
        const cx = x0 + (c - 1) * cw;
        line(ctx, cx, 40, cx, 56, C.woodDark, 1.5);
        const on = c === col;
        text(ctx, String(c), cx + cw / 2, 62, { size: 14, tone: on ? C.orange : C.ink2, align: 'center', weight: on ? 700 : 500, alpha: on ? 1 : 0.85 });
      }
      // row ruler (H ids)
      card(ctx, 46, y0, 30, rows * ch, { fill: C.wood, stroke: C.woodDark, radius: 5, width: 1.2 });
      for (let r = 1; r <= rows; r += 1) {
        const ry = y0 + (r - 1) * ch;
        line(ctx, 46, ry, 62, ry, C.woodDark, 1.5);
        const on = r === row;
        text(ctx, String(r), 88, ry + ch / 2 + 1, { size: 14, tone: on ? C.orange : C.ink2, align: 'right', weight: on ? 700 : 500, baseline: 'middle' });
      }

      // patch grid
      card(ctx, x0, y0, cols * cw, rows * ch, { fill: C.paper, stroke: C.line, radius: 4, width: 1.2 });
      for (let r = 0; r <= rows; r += 1) line(ctx, x0, y0 + r * ch, x0 + cols * cw, y0 + r * ch, C.line, 1);
      for (let c = 0; c <= cols; c += 1) line(ctx, x0 + c * cw, y0, x0 + c * cw, y0 + rows * ch, C.line, 1);

      // selected patch
      const px = x0 + (col - 1) * cw;
      const py = y0 + (row - 1) * ch;
      card(ctx, px + 2, py + 2, cw - 4, ch - 4, { fill: 'rgba(240,126,71,0.35)', stroke: C.orange, radius: 4, width: 2.6 });
      dot(ctx, px + cw / 2, py + ch / 2, 5, C.orange);

      // annotations: column and row guides
      line(ctx, px + cw / 2, 70, px + cw / 2, py, C.orange, 1.6, [4, 4]);
      line(ctx, 76, py + ch / 2, px, py + ch / 2, C.orange, 1.6, [4, 4]);
      // move caption below grid
      text(ctx, `选中的 patch：第 ${row} 行 · 第 ${col} 列（12×8 网格为教学示意）`, x0, 472, { size: 19, tone: C.ink2 });

      // three component cards on the right
      const cards: Array<{ key: string; tone: string; soft: string; value: string; title: string; desc: string }> = [
        { key: 'T', tone: C.blue, soft: C.blueSoft, value: '恒定', title: '时间分量 temporal', desc: '图像里所有 patch 共用一个时间 ID；视频才逐帧递增' },
        { key: 'H', tone: C.purple, soft: C.purpleSoft, value: String(row), title: '高度分量 height', desc: `第 ${row} 行 patch，沿画面从上往下数` },
        { key: 'W', tone: C.green, soft: C.greenSoft, value: String(col), title: '宽度分量 width', desc: `第 ${col} 列 patch，沿画面从左往右数` },
      ];
      cards.forEach((c, i) => {
        const cy = 36 + i * 112;
        card(ctx, 760, cy, 668, 98, { fill: '#fff', stroke: C.line, radius: 12, width: 1.6 });
        card(ctx, 774, cy + 14, 70, 70, { fill: c.soft, stroke: c.tone, radius: 10, width: 1.6 });
        text(ctx, c.key, 809, cy + 50, { size: 38, tone: c.tone, align: 'center', baseline: 'middle', weight: 700 });
        text(ctx, c.title, 862, cy + 32, { size: 17, tone: C.muted, weight: 600 });
        text(ctx, c.value, 1280, cy + 36, { size: 32, tone: c.tone, weight: 700 });
        text(ctx, c.desc, 862, cy + 66, { size: 19, tone: C.ink, weight: 500 });
      });
      text(ctx, '三轴写进同一个位置编码——每个 patch 自带「我在第几行、第几列」。', 760, 462, { size: 18, tone: C.ink2 });
    },
    [col, row],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px' }}>
        <span style={{ fontSize: 20, color: C.ink2 }}>列 W</span>
        <input type="range" min={1} max={12} step={1} value={col} onChange={(e) => setCol(Number(e.target.value))} style={{ flex: 1, accentColor: C.green }} />
        <span style={{ fontSize: 20, color: C.ink, fontWeight: 600, width: 28 }}>{col}</span>
        <span style={{ fontSize: 20, color: C.ink2, marginLeft: 10 }}>行 H</span>
        <input type="range" min={1} max={8} step={1} value={row} onChange={(e) => setRow(Number(e.target.value))} style={{ flex: 1, accentColor: C.purple }} />
        <span style={{ fontSize: 20, color: C.ink, fontWeight: 600, width: 28 }}>{row}</span>
      </div>
    </div>
  );
}
