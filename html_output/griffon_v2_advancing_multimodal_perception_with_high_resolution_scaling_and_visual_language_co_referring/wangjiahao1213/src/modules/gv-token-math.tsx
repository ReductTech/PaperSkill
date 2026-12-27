import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas, cropMarks } from './gv-kit';

const CW = 1472;
const CH = 536;
const PATCH = 14;

export function GvTokenMath() {
  const [res, setRes] = useState(1022);
  const [stride, setStride] = useState(2);

  const raw = Math.ceil(res / PATCH);
  const side = Math.ceil(raw / stride);
  const tokens = side * side;
  const ratio = tokens / 4096;

  const ref = useCanvas(
    (ctx) => {
      // ---------- left: the grid the encoder actually sees
      const gx = 48;
      const gy = 8;
      const gs = 356;
      card(ctx, gx - 16, gy - 8, gs + 32, gs + 108, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, `编码器看到 ${raw} × ${raw} 格`, gx, gy + 14, { size: 24, tone: C.muted, weight: 600 });
      const top = gy + 30;
      const cell = gs / Math.max(raw, 1);
      for (let i = 0; i < raw; i += 1) {
        for (let j = 0; j < raw; j += 1) {
          const v = (i * 31 + j * 71 + i * j * 3) % 13;
          ctx.fillStyle =
            v > 9 ? 'rgba(196,63,82,0.34)' : v < 3 ? 'rgba(39,68,110,0.30)' : 'rgba(166,152,120,0.30)';
          ctx.fillRect(gx + i * cell, top + j * cell, cell + 0.3, cell + 0.3);
        }
      }
      cropMarks(ctx, gx, top, gs, gs, 'rgba(104,119,143,0.45)', 12);

      // stride grouping overlay: draw the coarse boundaries
      ctx.save();
      ctx.strokeStyle = 'rgba(34,141,92,0.55)';
      ctx.lineWidth = 1.2;
      const step = stride * cell;
      for (let k = 0; k <= side; k += 1) {
        const p = gx + k * step;
        if (p > gx + gs + 0.5) break;
        ctx.beginPath();
        ctx.moveTo(p, top);
        ctx.lineTo(p, top + gs);
        ctx.stroke();
        const q = top + k * step;
        if (q > top + gs + 0.5) break;
        ctx.beginPath();
        ctx.moveTo(gx, q);
        ctx.lineTo(gx + gs, q);
        ctx.stroke();
      }
      ctx.restore();

      text(ctx, `每 ${stride} × ${stride} 格并成一个 token`, gx, top + gs + 28, {
        size: 24,
        tone: C.green,
        weight: 600,
      });
      text(ctx, `→ ${side} × ${side} = ${tokens} 个 token`, gx, top + gs + 58, {
        size: 24,
        tone: C.ink,
        weight: 600,
      });

      // ---------- right: the arithmetic readout
      const rx = 520;
      card(ctx, rx, 0, 912, 462, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, 'Hv = W · Conv(Zv)', rx + 32, 52, { size: 34, tone: C.ink, weight: 700 });
      text(ctx, '整张图先缩到 1022，再按步长并格：坐标系因此是固定的', rx + 32, 88, {
        size: 22,
        tone: C.muted,
      });

      // three readouts
      const items = [
        { k: '输入边长', v: `${res} px`, s: `patch ${PATCH} → ${raw} 格` },
        { k: '并格步长', v: `× ${stride}`, s: `${stride} × ${stride} 格 → 1 token` },
        { k: '视觉 token', v: `${tokens}`, s: `预算的 ${(ratio * 100).toFixed(0)}%` },
      ];
      items.forEach((it, i) => {
        const y = 130 + i * 92;
        text(ctx, it.k, rx + 32, y, { size: 22, tone: C.muted });
        text(ctx, it.v, rx + 220, y + 8, {
          size: 40,
          tone: i === 2 ? (ratio > 1 ? C.red : C.blue) : C.ink,
          weight: 700,
        });
        text(ctx, it.s, rx + 430, y + 2, { size: 22, tone: C.muted });
      });

      // budget bar
      const bx = rx + 32;
      const by = 392;
      const bw = 848;
      ctx.fillStyle = C.faint;
      ctx.fillRect(bx, by, bw, 16);
      ctx.fillStyle = ratio > 1 ? C.red : ratio > 0.8 ? C.orange : C.blue;
      ctx.fillRect(bx, by, Math.min(bw, Math.max(4, bw * ratio)), 16);
      ctx.save();
      ctx.strokeStyle = 'rgba(196,63,82,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + bw, by - 7);
      ctx.lineTo(bx + bw, by + 23);
      ctx.stroke();
      ctx.restore();
      text(ctx, 'LLM 输入上限 4096', bx + bw, by + 44, { size: 22, tone: C.muted, align: 'right' });

      // ---------- bottom takeaway
      card(ctx, 40, 478, 1392, 56, { fill: C.faint, stroke: C.line, radius: 10 });
      const msg =
        stride === 1
          ? '不并格：token 数就是格数，1022 直接吃掉 5329 个位置'
          : `${res} / ${PATCH} = ${raw} 格，按 ${stride} 并格后剩 ${side} × ${side}；边长翻一倍，token 正好翻四倍`;
      text(ctx, msg, 64, 514, { size: 24, tone: C.ink2 });
    },
    [res, stride],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '0 48px' }}>
        <span style={{ fontSize: 24, color: C.ink2, minWidth: 96 }}>输入边长</span>
        <input
          type="range"
          min={448}
          max={1022}
          step={14}
          value={res}
          onChange={(e) => setRes(Number(e.target.value))}
          style={{ flex: 1, accentColor: C.blue }}
        />
        <span style={{ fontSize: 24, color: C.ink, fontWeight: 600, minWidth: 92 }}>{res} px</span>
        <span style={{ fontSize: 24, color: C.ink2 }}>并格步长</span>
        {[1, 2, 4].map((s) => (
          <button
            key={s}
            onClick={() => setStride(s)}
            style={{
              fontSize: 24,
              padding: '4px 20px',
              borderRadius: 20,
              border: `1.5px solid ${s === stride ? C.green : C.line}`,
              background: s === stride ? C.green : '#fff',
              color: s === stride ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: s === stride ? 600 : 500,
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
