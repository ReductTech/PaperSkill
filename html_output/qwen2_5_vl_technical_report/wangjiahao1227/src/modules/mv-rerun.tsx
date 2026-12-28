import React, { useState } from 'react';
import { C, text, card, box, hRuler, useCanvas, W, H, line } from './mv-kit';

/** s03 — the author's rerun: true box [120,150,360,390], predicted right edge 483 (+123 px). */
export function MvRerun() {
  const [showPred, setShowPred] = useState(true);
  const [run, setRun] = useState(1);

  const ref = useCanvas(
    (ctx) => {
      const s = 0.64;
      const ox = 40;
      const oy = 48;
      const iw = 800 * s;
      const ih = 600 * s;

      // synthetic 800x600 test image
      card(ctx, ox, oy, iw, ih, { fill: '#fff', stroke: C.line, radius: 6, width: 1.6 });
      for (let gx = 0; gx <= 800; gx += 100) line(ctx, ox + gx * s, oy, ox + gx * s, oy + ih, 'rgba(104,119,143,0.12)', 1);
      for (let gy = 0; gy <= 600; gy += 100) line(ctx, ox, oy + gy * s, ox + iw, oy + gy * s, 'rgba(104,119,143,0.12)', 1);

      // the red circle: bbox [120,150,360,390] -> centre (240,270), radius 120
      ctx.save();
      ctx.fillStyle = 'rgba(196,63,82,0.78)';
      ctx.beginPath();
      ctx.arc(ox + 240 * s, oy + 270 * s, 120 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ground truth box
      box(ctx, ox + 120 * s, oy + 150 * s, 240 * s, 240 * s, { tone: C.green, width: 2.6, dash: [8, 5], label: '真值框', labelPos: 'tl', labelSize: 16 });

      if (showPred) {
        // predicted box [119,145,483,386]
        const px = ox + 119 * s;
        const py = oy + 145 * s;
        const pw = (483 - 119) * s;
        const ph = (386 - 145) * s;
        box(ctx, px, py, pw, ph, { tone: C.red, width: 3, label: '预测框', labelPos: 'tr', labelSize: 16 });
        // extra right band
        const gx = ox + 360 * s;
        const bandW = (483 - 360) * s;
        ctx.save();
        ctx.fillStyle = 'rgba(196,63,82,0.16)';
        ctx.fillRect(gx, py, bandW, Math.max(ph, 240 * s));
        ctx.restore();
        line(ctx, gx, py - 12, gx, py + Math.max(ph, 240 * s) + 12, C.green, 1.6, [5, 4]);
        // double arrow + label
        const ay = oy + 330 * s + 120 * s + 26;
        line(ctx, gx, ay, gx + bandW, ay, C.red, 2.6);
        line(ctx, gx, ay - 8, gx, ay + 8, C.red, 2.6);
        line(ctx, gx + bandW, ay - 8, gx + bandW, ay + 8, C.red, 2.6);
        text(ctx, `+${483 - 360} px`, (gx + gx + bandW) / 2, ay + 26, { size: 21, tone: C.red, align: 'center', weight: 700 });
      }

      // x-axis ruler 0..800
      hRuler(ctx, ox, oy + ih + 8, iw, 800, { h: 22, step: 50, labelStep: 200, fontSize: 12, tone: C.woodDark });

      // right panel
      const rx = 650;
      text(ctx, '作者实测 · 重跑 1.0 档', rx, 58, { size: 19, tone: C.muted, weight: 600 });
      card(ctx, rx + 238, 38, 150, 28, { fill: C.purpleSoft, stroke: 'rgba(124,58,237,0.35)', radius: 14 });
      text(ctx, '非论文数据', rx + 313, 57, { size: 16, tone: C.purple, align: 'center', weight: 600 });

      // GT card
      card(ctx, rx, 84, 768, 84, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '真值框（画的红圆）', rx + 18, 114, { size: 17, tone: C.muted });
      text(ctx, '[120, 150, 360, 390]', rx + 18, 150, { size: 28, tone: C.green, weight: 700 });
      text(ctx, '800 × 600 测试图', rx + 520, 150, { size: 17, tone: C.muted });

      // prediction card
      card(ctx, rx, 182, 768, 84, { fill: '#fff', stroke: 'rgba(196,63,82,0.35)', radius: 12 });
      text(ctx, `预测框（第 ${run} / 2 次重跑）`, rx + 18, 212, { size: 17, tone: C.muted });
      text(ctx, '[119, 145, 483, 386]', rx + 18, 248, { size: 28, tone: C.red, weight: 700 });
      text(ctx, run === 2 ? '与第 1 次一致' : '重跑一致', rx + 560, 248, { size: 17, tone: C.purple, weight: 600 });

      // big number
      text(ctx, '右边界：360 → 483', rx, 314, { size: 20, tone: C.ink2, weight: 600 });
      text(ctx, '+123', rx, 382, { size: 62, tone: C.red, weight: 700 });
      text(ctx, 'px', rx + 156, 380, { size: 28, tone: C.red, weight: 700 });
      text(ctx, '往右多出一大截', rx + 230, 372, { size: 22, tone: C.red, weight: 600 });

      text(ctx, '另外三边：左 −1 · 上 −5 · 下 −4 px（几乎不动）', rx, 428, { size: 20, tone: C.ink, weight: 500 });
      text(ctx, '两次重跑，预测结果一致 → 不是偶然抖动', rx, 462, { size: 19, tone: C.purple, weight: 600 });
    },
    [showPred, run],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 48px' }}>
        <span style={{ fontSize: 20, color: C.ink2 }}>重跑：</span>
        {[1, 2].map((r) => (
          <button
            key={r}
            onClick={() => setRun(r)}
            style={{
              fontSize: 19,
              padding: '6px 22px',
              borderRadius: 18,
              border: `1.5px solid ${run === r ? C.blue : C.line}`,
              background: run === r ? C.blue : '#fff',
              color: run === r ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: run === r ? 600 : 500,
            }}
          >
            第 {r} 次
          </button>
        ))}
        <span style={{ flex: 1 }} />
        <button
          onClick={() => setShowPred((v) => !v)}
          style={{
            fontSize: 19,
            padding: '6px 22px',
            borderRadius: 18,
            border: `1.5px solid ${showPred ? C.red : C.line}`,
            background: showPred ? C.red : '#fff',
            color: showPred ? '#fff' : C.ink2,
            cursor: 'pointer',
            fontWeight: showPred ? 600 : 500,
          }}
        >
          {showPred ? '预测框：已叠加（点击只看真值）' : '只显示真值框（点击叠加预测框）'}
        </button>
      </div>
    </div>
  );
}
