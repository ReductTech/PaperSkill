import React, { useState } from 'react';
import { C, text, card, dot, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 470;

type Mode = 'box' | 'point' | 'count';
const DATA: Record<Mode, { title: string; bench: string; ours: [number, number, number]; rival: [string, number][] }> = {
  box: {
    title: '框（RefCOCO val）',
    bench: 'Referring Expression Comprehension',
    ours: [92.7, 90.0, 89.1],
    rival: [['Grounding DINO 90.6', 90.6], ['InternVL2.5-78B 93.7', 93.7], ['Gemini 1.5 Pro 73.2', 73.2]],
  },
  point: {
    title: '点（PointGrounding）',
    bench: '直接报一个点坐标',
    ours: [67.5, 67.3, 58.3],
    rival: [['Molmo-72B 69.2', 69.2]],
  },
  count: {
    title: '数（CountBench）',
    bench: 'detect-then-count 式提示',
    ours: [93.6, 0, 0],
    rival: [['GPT-4o 87.9', 87.9], ['Claude-3.5 Sonnet 89.7', 89.7], ['Molmo-72B 91.2', 91.2], ['Gemini 1.5 Pro 85.5', 85.5]],
  },
};

export function QwGroundFmt() {
  const [mode, setMode] = useState<Mode>('box');
  const d = DATA[mode];

  const ref = useCanvas(
    (ctx) => {
      const px = 48;
      const py = 36;
      const pw = 470;
      const ph = 314;
      card(ctx, px, py, pw, ph, { fill: '#fff', stroke: C.line, radius: 8 });
      card(ctx, px + 8, py + 8, pw - 16, ph - 16, { fill: C.paper, stroke: C.line, radius: 4 });
      // table with plates
      for (let i = 0; i < 3; i += 1) {
        for (let j = 0; j < 2; j += 1) {
          const cx = px + 120 + i * 130;
          const cy = py + 100 + j * 118;
          ctx.fillStyle = 'rgba(232,116,60,0.30)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, 44, 30, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      text(ctx, mode === 'box' ? '输出框：两颗坐标' : mode === 'point' ? '输出点：一颗坐标' : '输出数：数完再报', px + 16, py + 34, { size: 21, tone: C.ink, weight: 600 });

      if (mode === 'box') {
        ctx.save();
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 3.2;
        ctx.strokeRect(px + 320, py + 150, 120, 76);
        ctx.restore();
        text(ctx, '(780,214)-(1024,455)', px + 310, py + 248, { size: 17, tone: C.green, weight: 600 });
      } else if (mode === 'point') {
        dot(ctx, px + 384, py + 190, 7, C.green);
        text(ctx, '(x, y)', px + 400, py + 172, { size: 18, tone: C.green, weight: 600 });
        text(ctx, '一个点，不是框', px + 308, py + 250, { size: 17, tone: C.ink2 });
      } else {
        for (let i = 0; i < 6; i += 1) {
          const cx = px + 90 + (i % 3) * 130;
          const cy = py + 100 + Math.floor(i / 3) * 118;
          dot(ctx, cx, cy, 5, C.green);
        }
        text(ctx, '6 个', px + 330, py + 268, { size: 26, tone: C.green, weight: 700 });
      }
      text(ctx, d.bench, px, py + ph + 28, { size: 19, tone: C.muted });

      // right: bars
      const bx = 560;
      text(ctx, d.title, bx, 74, { size: 26, tone: C.ink, weight: 700 });
      text(ctx, '同一条基准，Qwen2.5-VL 三档 vs 对手', bx, 104, { size: 19, tone: C.muted });
      const rowH = 54;
      const y0 = 136;
      const maxW = 520;
      const rows: { label: string; v: number; tone: string }[] = [];
      if (mode === 'count') {
        rows.push({ label: 'Qwen2.5-VL-72B', v: 93.6, tone: C.green });
        d.rival.forEach(([l, v]) => rows.push({ label: l, v, tone: C.muted }));
      } else {
        rows.push({ label: 'Qwen2.5-VL-72B', v: d.ours[0], tone: C.green });
        rows.push({ label: 'Qwen2.5-VL-7B', v: d.ours[1], tone: C.green });
        if (d.ours[2] > 0) rows.push({ label: 'Qwen2.5-VL-3B', v: d.ours[2], tone: C.green });
        d.rival.forEach(([l, v]) => rows.push({ label: l, v, tone: C.muted }));
      }
      rows.forEach((r, i) => {
        const y = y0 + i * rowH;
        text(ctx, r.label, bx, y, { size: 19, tone: r.tone === C.green ? C.ink : C.ink2 });
        const w = (r.v / 100) * maxW;
        card(ctx, bx, y + 8, maxW, 18, { fill: C.faint, stroke: 'transparent', radius: 4 });
        card(ctx, bx, y + 8, w, 18, { fill: r.tone, stroke: 'transparent', radius: 4 });
        text(ctx, r.v.toFixed(1), bx + w + 10, y + 23, { size: 19, tone: r.tone === C.green ? C.green : C.ink2, weight: 600 });
      });
    },
    [mode],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 48px' }}>
        {(['box', 'point', 'count'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              fontSize: 21, padding: '6px 22px', borderRadius: 20, cursor: 'pointer',
              border: '1.5px solid ' + C.green,
              background: mode === m ? C.green : '#fff',
              color: mode === m ? '#fff' : C.green,
              fontWeight: mode === m ? 700 : 500,
            }}
          >
            {m === 'box' ? '框' : m === 'point' ? '点' : '数'}
          </button>
        ))}
        <span style={{ fontSize: 20, color: C.muted, marginLeft: 10 }}>同一张图、同一套输出：说框、说点、或先检出再数</span>
      </div>
    </div>
  );
}
