import React, { useState } from 'react';
import { C, text, card, dot, line, useCanvas, W, H } from './mv-kit';

const PTS = [
  { name: '大圆偏右', d: 240, err: 123, x1: 120, note: '完整预测框 [119,145,483,386]' },
  { name: '大圆居中', d: 240, err: 127, x1: 200, note: '仅报告右边界差值' },
  { name: '大圆偏左', d: 240, err: 120, x1: 20, note: '仅报告右边界差值' },
  { name: '小圆居中', d: 60, err: 6, x1: 270, note: '仅报告右边界差值' },
];

const PX0 = 110;
const PX1 = 1010;
const PY0 = 420;
const PY1 = 90;

function sx(d: number) {
  return PX0 + (d / 280) * (PX1 - PX0);
}
function sy(e: number) {
  return PY0 - (e / 140) * (PY0 - PY1);
}

/** s06 — right-edge error vs target diameter; click a point to read its values. */
export function MvScatter() {
  const [sel, setSel] = useState(0);

  const ref = useCanvas(
    (ctx) => {
      // axes
      line(ctx, PX0, PY1 - 10, PX0, PY0, C.muted, 2);
      line(ctx, PX0, PY0, PX1 + 14, PY0, C.muted, 2);
      // grid + y ticks
      for (let v = 0; v <= 140; v += 20) {
        const y = sy(v);
        line(ctx, PX0, y, PX1, y, v === 0 ? C.muted : 'rgba(104,119,143,0.18)', v === 0 ? 2 : 1);
        text(ctx, String(v), PX0 - 10, y + 5, { size: 15, tone: C.muted, align: 'right' });
      }
      // x ticks
      for (let d = 0; d <= 280; d += 40) {
        const x = sx(d);
        line(ctx, x, PY0, x, PY1, 'rgba(104,119,143,0.14)', 1);
        text(ctx, String(d), x, PY0 + 24, { size: 15, tone: C.muted, align: 'center' });
      }
      text(ctx, '目标直径（px）', (PX0 + PX1) / 2, PY0 + 52, { size: 18, tone: C.ink2, align: 'center', weight: 600 });
      ctx.save();
      ctx.translate(52, (PY0 + PY1) / 2);
      ctx.rotate(-Math.PI / 2);
      text(ctx, '右边界误差（px）', 0, 0, { size: 18, tone: C.ink2, align: 'center', weight: 600 });
      ctx.restore();

      // points
      PTS.forEach((p, i) => {
        const x = sx(p.d);
        const y = sy(p.err);
        const on = i === sel;
        if (on) {
          ctx.save();
          ctx.fillStyle = 'rgba(39,68,110,0.10)';
          ctx.beginPath();
          ctx.arc(x, y, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        dot(ctx, x, y, on ? 11 : 8, on ? C.blue : 'rgba(39,68,110,0.75)', on ? '#fff' : undefined);
      });

      // callouts for the three big-circle points (staggered to avoid overlap)
      const offs: Array<[number, number, 'left' | 'right']> = [
        [70, -44, 'left'],
        [70, -4, 'left'],
        [70, 36, 'left'],
      ];
      PTS.slice(0, 3).forEach((p, i) => {
        const x = sx(p.d);
        const y = sy(p.err);
        const [dx, dy, al] = offs[i];
        line(ctx, x, y, x - 16, y + dy * 0.4, 'rgba(104,119,143,0.6)', 1.2);
        text(ctx, `${p.name} +${p.err}`, x - dx, y + dy, { size: 16, tone: i === sel ? C.blue : C.ink2, align: 'right', weight: i === sel ? 700 : 500 });
      });
      // small-circle callout
      {
        const p = PTS[3];
        const x = sx(p.d);
        const y = sy(p.err);
        line(ctx, x + 10, y - 6, x + 30, y - 28, 'rgba(104,119,143,0.6)', 1.2);
        text(ctx, `${p.name} +${p.err}`, x + 34, y - 30, { size: 16, tone: sel === 3 ? C.blue : C.ink2, weight: sel === 3 ? 700 : 500 });
      }

      // guides
      line(ctx, sx(240), sy(127), sx(240), PY0, 'rgba(240,126,71,0.5)', 1.5, [5, 5]);
      text(ctx, '三个大圆：直径都是 240px，位置不同，误差都在 120–127px', PX1 - 6, PY0 - 42, { size: 16, tone: C.support, align: 'right', weight: 600 });

      // detail card
      const p = PTS[sel];
      const cx = 1062;
      card(ctx, cx, 64, 372, 392, { fill: '#fff', stroke: C.line, radius: 14 });
      text(ctx, p.name, cx + 24, 106, { size: 25, tone: C.ink, weight: 700 });
      text(ctx, `目标直径 ${p.d} px`, cx + 24, 144, { size: 18, tone: C.muted });
      text(ctx, `右边界误差 +${p.err} px`, cx + 24, 194, { size: 30, tone: C.red, weight: 700 });
      card(ctx, cx + 24, 214, 324, 1, { fill: C.line, stroke: 'transparent', radius: 0 });
      text(ctx, `真值 x1 = ${p.x1}，x2 = ${p.x1 + p.d}`, cx + 24, 250, { size: 18, tone: C.ink2 });
      text(ctx, p.note, cx + 24, 282, { size: 16, tone: C.muted });
      text(ctx, sel === 3 ? '小目标：几乎不偏' : '无论靠左还是靠右，大圆都往右飘', cx + 24, 320, { size: 18, tone: sel === 3 ? C.green : C.blue, weight: 600 });
      text(ctx, '只有 4 个点，不能当作统计规律；', cx + 24, 372, { size: 15, tone: C.muted });
      text(ctx, '只能说：这组实验里跟尺寸强相关、跟位置无关。', cx + 24, 396, { size: 15, tone: C.muted });
      text(ctx, '作者实测，非论文数据', cx + 24, 436, { size: 15, tone: C.purple, weight: 600 });
    },
    [sel],
    { w: W, h: H },
  );

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cv = ref.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const lx = ((e.clientX - r.left) / r.width) * W;
    const ly = ((e.clientY - r.top) / r.height) * H;
    let best = -1;
    let bd = 1e9;
    PTS.forEach((p, i) => {
      const d = (sx(p.d) - lx) ** 2 + (sy(p.err) - ly) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0 && bd < 48 * 48) setSel(best);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px' }}>
        {PTS.map((p, i) => (
          <button
            key={p.name}
            onClick={() => setSel(i)}
            style={{
              fontSize: 18,
              padding: '5px 18px',
              borderRadius: 17,
              border: `1.5px solid ${sel === i ? C.blue : C.line}`,
              background: sel === i ? C.blue : '#fff',
              color: sel === i ? '#fff' : C.ink2,
              cursor: 'pointer',
              fontWeight: sel === i ? 600 : 500,
            }}
          >
            {p.name}
          </button>
        ))}
        <span style={{ fontSize: 17, color: C.muted, marginLeft: 8 }}>也可直接点图上的点</span>
      </div>
    </div>
  );
}
