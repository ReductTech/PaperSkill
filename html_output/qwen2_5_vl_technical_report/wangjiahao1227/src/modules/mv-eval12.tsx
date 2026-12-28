import React, { useState } from 'react';
import { C, text, card, box, arrow, useCanvas, W, H } from './mv-kit';

const GROUPS = ['纯语义', '含位置词', '带干扰'];
const ERRS = [
  { name: '较小蓝方', iou: '0.33', key: 'A' },
  { name: '底部蓝方', iou: '0.47', key: 'B' },
];

/** s07 — 12 zero-shot synthetic referring expressions: 10/12 hits, 2 position errors, both right-edge. */
export function MvEval12() {
  const [sel, setSel] = useState(0);

  const ref = useCanvas(
    (ctx) => {
      // ---------- left: 12 items, 3 groups of 4 ----------
      card(ctx, 36, 20, 630, 460, { fill: C.paper, stroke: C.line, radius: 14 });
      text(ctx, '12 条零样本合成引用表达', 60, 60, { size: 22, tone: C.ink, weight: 700 });
      text(ctx, '作者实测 · 非论文数据', 642, 60, { size: 15, tone: C.purple, align: 'right', weight: 600 });

      let n = 1;
      GROUPS.forEach((g, gi) => {
        const gx = 58 + gi * 200;
        text(ctx, g, gx, 96, { size: 17, tone: C.ink2, weight: 600 });
        for (let k = 0; k < 4; k += 1) {
          const tx = gx + (k % 2) * 92;
          const ty = 108 + Math.floor(k / 2) * 64;
          card(ctx, tx, ty, 82, 52, { fill: '#fff', stroke: 'rgba(39,68,110,0.3)', radius: 8, width: 1.4 });
          text(ctx, `#${n}`, tx + 41, ty + 32, { size: 19, tone: C.blue, align: 'center', weight: 600 });
          n += 1;
        }
      });

      // summary numbers
      card(ctx, 58, 254, 586, 1, { fill: C.line, stroke: 'transparent', radius: 0 });
      text(ctx, '10', 64, 344, { size: 64, tone: C.green, weight: 700 });
      text(ctx, '/ 12', 152, 344, { size: 34, tone: C.green, weight: 700 });
      text(ctx, '命中（零样本）', 64, 380, { size: 18, tone: C.ink2 });
      text(ctx, '0', 300, 326, { size: 40, tone: C.ink, weight: 700 });
      text(ctx, '类别错', 300, 352, { size: 17, tone: C.ink2 });
      text(ctx, '2', 404, 326, { size: 40, tone: C.red, weight: 700 });
      text(ctx, '位置错', 404, 352, { size: 17, tone: C.red, weight: 600 });
      text(ctx, '两条位置错都是右边界外扩 ≈100px', 404, 380, { size: 15, tone: C.red });
      text(ctx, '（错例逐条对应的分组未公开，本页不把它们归到某一组）', 60, 428, { size: 15, tone: C.muted });
      text(ctx, '分类都对、框偏了 → 问题在「框到哪」而不是「是什么」', 60, 460, { size: 17, tone: C.ink2, weight: 600 });

      // ---------- right: selected error detail ----------
      const e = ERRS[sel];
      card(ctx, 700, 20, 736, 460, { fill: '#fff', stroke: C.line, radius: 14 });
      text(ctx, `位置错例 ${e.key} · ${e.name}`, 726, 62, { size: 24, tone: C.ink, weight: 700 });
      text(ctx, `IoU ${e.iou}（框偏得越多，IoU 越低）`, 726, 94, { size: 17, tone: C.ink2 });

      // illustration frame
      const fx = 726;
      const fy = 116;
      const fw = 430;
      const fh = 290;
      card(ctx, fx, fy, fw, fh, { fill: '#fbfbf9', stroke: C.line, radius: 8 });
      // blue square (GT)
      const bx = sel === 0 ? 806 : 826;
      const by = sel === 0 ? 206 : 296;
      const bs = sel === 0 ? 92 : 84;
      ctx.save();
      ctx.fillStyle = 'rgba(39,68,110,0.72)';
      ctx.fillRect(bx, by, bs, bs);
      ctx.restore();
      // GT box
      box(ctx, bx - 6, by - 6, bs + 12, bs + 12, { tone: C.green, width: 2.4, dash: [7, 4], label: '真值框', labelPos: 'tl', labelSize: 15 });
      // predicted: right edge +~100px (illustrative)
      box(ctx, bx - 6, by - 6, bs + 12 + 104, bs + 12, { tone: C.red, width: 2.8, label: '预测框', labelPos: 'tr', labelSize: 15 });
      ctx.save();
      ctx.fillStyle = 'rgba(196,63,82,0.16)';
      ctx.fillRect(bx + bs + 6, by - 6, 104, bs + 12);
      ctx.restore();
      // arrow under predicted extension
      arrow(ctx, bx + bs + 8, by + bs + 30, bx + bs + 110, by + bs + 30, C.red, 2.8, 9);
      text(ctx, '≈ +100 px', bx + bs + 60, by + bs + 54, { size: 19, tone: C.red, align: 'center', weight: 700 });
      text(ctx, '示意图：只示意外扩方向，不按实际坐标', fx + 14, fy + fh - 14, { size: 14, tone: C.muted });

      // facts column
      const cx = 1180;
      text(ctx, 'IoU', cx, 150, { size: 16, tone: C.muted });
      text(ctx, e.iou, cx, 196, { size: 40, tone: C.blue, weight: 700 });
      text(ctx, '类别', cx, 244, { size: 16, tone: C.muted });
      text(ctx, '对', cx, 280, { size: 26, tone: C.green, weight: 700 });
      text(ctx, '右边界', cx, 326, { size: 16, tone: C.muted });
      text(ctx, '≈ +100 px', cx, 360, { size: 26, tone: C.red, weight: 700 });
      text(ctx, '左/上/下', cx, 398, { size: 15, tone: C.muted });
      text(ctx, '未报告', cx, 420, { size: 16, tone: C.ink2 });

      text(ctx, sel === 0 ? '错例 A：较小蓝方' : '错例 B：底部蓝方', 726, 446, { size: 17, tone: C.ink, weight: 700 });
      text(ctx, sel === 0 ? '错例 B：底部蓝方 IoU 0.47' : '错例 A：较小蓝方 IoU 0.33', 1150, 446, { size: 16, tone: C.muted, align: 'right' });
    },
    [sel],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px' }}>
        {ERRS.map((e, i) => (
          <button
            key={e.key}
            onClick={() => setSel(i)}
            style={{
              fontSize: 18,
              padding: '5px 18px',
              borderRadius: 17,
              border: `1.5px solid ${sel === i ? C.red : C.line}`,
              background: sel === i ? C.red : '#fff',
              color: sel === i ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: sel === i ? 600 : 500,
            }}
          >
            错例 {e.key} · {e.name}（IoU {e.iou}）
          </button>
        ))}
        <span style={{ fontSize: 17, color: C.muted, marginLeft: 8 }}>点错例，看它的框往哪边偏</span>
      </div>
    </div>
  );
}
