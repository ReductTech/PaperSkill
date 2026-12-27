import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas, cropMarks } from './gv-kit';

const CW = 1472;
const CH = 556;

export function GvCeiling() {
  const [res, setRes] = useState(448);
  // the reference detail is 6% of the sheet width; everything below is arithmetic on that share
  const detailPx = Math.round(0.06 * res);
  const tokens = Math.pow(Math.ceil(res / 14 / 2), 2);
  const verdict =
    detailPx < 32
      ? { label: '看不清', tone: C.red, note: '边缘和缝隙都糊在一起' }
      : detailPx < 46
        ? { label: '勉强', tone: C.yellow, note: '大件能认，小件靠猜' }
        : { label: '看得清', tone: C.green, note: '边框、铆钉、小字都分得开' };

  const ref = useCanvas(
    (ctx) => {
      // ---------- left: the sheet on the viewing table
      const sx = 40;
      const sy = 8;
      const sw = 470;
      const sh = 290;
      card(ctx, sx, sy, sw, sh, { fill: C.paper, stroke: C.line, shadow: true, radius: 12 });
      cropMarks(ctx, sx, sy, sw, sh, 'rgba(104,119,143,0.5)', 16);

      // shelf plan drawn as blocks
      const rows = [0.18, 0.44, 0.70];
      rows.forEach((ry, i) => {
        ctx.fillStyle = i === 1 ? '#d9cdb4' : '#e6dcc6';
        ctx.fillRect(sx + 26, sy + ry * sh, sw - 52, 74);
        for (let k = 0; k < 6; k += 1) {
          ctx.fillStyle = ['#b9a887', '#a9b8c9', '#c9a9a0', '#9fb8a5'][k % 4];
          ctx.fillRect(sx + 38 + k * 70, sy + ry * sh + 12, 52, 50);
        }
      });

      // the detail region
      const dx = sx + 26 + 2 * 70 + 6;
      const dy = sy + 0.44 * sh + 12;
      const dw = sw * 0.06;
      ctx.save();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 3;
      ctx.strokeRect(dx, dy, dw, 40);
      ctx.restore();
      text(ctx, '这块要认', dx + dw / 2, sy + 0.44 * sh - 8, {
        size: 20,
        tone: C.orange,
        align: 'center',
        weight: 600,
      });

      text(ctx, `整张 ${res} px 输入`, sx + sw / 2, sy + sh + 36, {
        size: 24,
        tone: C.ink,
        align: 'center',
        weight: 600,
      });

      // ---------- middle: magnifier
      const cx = 700;
      const cy = 150;
      const r = 122;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#fbfaf6';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      // draw the detail as an px x px mosaic blown up to 2r
      const cells = Math.min(detailPx, 72);
      const cell = (r * 2) / cells;
      for (let i = 0; i < cells; i += 1) {
        for (let j = 0; j < cells; j += 1) {
          const v = (i * 37 + j * 91 + i * j * 7) % 11;
          const base = 200 + (v % 4) * 12;
          ctx.fillStyle = `rgb(${base - 20},${base - 8},${base - 34})`;
          if (v > 7) ctx.fillStyle = 'rgba(196,63,82,0.55)';
          if (v < 2) ctx.fillStyle = 'rgba(39,68,110,0.42)';
          ctx.fillRect(cx - r + i * cell, cy - r + j * cell, cell + 0.4, cell + 0.4);
        }
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = C.ink2;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.68, cy + r * 0.68);
      ctx.lineTo(cx + r * 0.98, cy + r * 0.98);
      ctx.stroke();
      ctx.restore();

      text(ctx, `这块在输入里只有 ${detailPx} × ${detailPx} 像素`, cx, cy + r + 40, {
        size: 24,
        tone: C.ink,
        align: 'center',
        weight: 600,
      });

      // ---------- right: token cost of the whole sheet
      const rx = 880;
      card(ctx, rx, 8, 552, 356, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '整张图要占多少 token', rx + 28, 50, { size: 28, tone: C.ink2, weight: 600 });
      text(ctx, `${tokens}`, rx + 28, 122, { size: 44, tone: C.blue, weight: 700 });
      text(ctx, 'token（按 14 像素一格、步长 2 压缩后）', rx + 140, 120, {
        size: 22,
        tone: C.muted,
      });

      // budget bar against 4096
      const barW = 480;
      const used = Math.min(1, tokens / 4096);
      ctx.fillStyle = C.faint;
      ctx.fillRect(rx + 28, 148, barW, 20);
      ctx.fillStyle = tokens >= 4096 ? C.red : C.blue;
      ctx.fillRect(rx + 28, 148, Math.max(6, barW * used), 20);
      text(ctx, 'LLM 上限 4096', rx + 28 + barW, 192, { size: 20, tone: C.muted, align: 'right' });

      const vs = wrap(ctx, verdict.note, 480, 24, 500);
      text(ctx, verdict.label, rx + 28, 254, { size: 34, tone: verdict.tone, weight: 700 });
      vs.forEach((ln, i) => text(ctx, ln, rx + 152, 246 + i * 30, { size: 24, tone: C.ink2 }));

      const lines = [
        '分辨率不是越大越好：边长翻一倍，token 数翻四倍。',
        '所以论文不缩图，而是缩编码后的特征图。',
      ];
      lines.forEach((ln, i) => text(ctx, ln, rx + 28, 300 + i * 28, { size: 22, tone: C.muted }));

      // ---------- bottom strip: the three failures from the paper
      const by = 414;
      text(ctx, '分辨率不够时，论文点名的三种出错', 40, by - 6, { size: 24, tone: C.ink2, weight: 600 });
      const fails = ['区域问答没有依据', '字符任务小字认错', '密集场景计数偏'];
      fails.forEach((f, i) => {
        const bx = 40 + i * 478;
        card(ctx, bx, by + 22, 452, 52, {
          fill: C.redSoft,
          stroke: 'rgba(196,63,82,0.22)',
          radius: 10,
        });
        text(ctx, f, bx + 20, by + 57, { size: 23, tone: C.red });
      });
    },
    [res],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 44px' }}>
        <span style={{ fontSize: 24, color: C.ink2 }}>输入边长</span>
        <input
          type="range"
          min={448}
          max={1022}
          step={14}
          value={res}
          onChange={(e) => setRes(Number(e.target.value))}
          style={{ flex: 1, accentColor: C.blue }}
        />
        <span style={{ fontSize: 26, color: C.ink, fontWeight: 600, minWidth: 96 }}>{res} px</span>
      </div>
    </div>
  );
}
