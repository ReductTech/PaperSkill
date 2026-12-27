import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, dot } from './gv-kit';

const CW = 664;
const CH = 380;

/** Cover, left side: a detector pre-allocates N slots, fills some, drops the rest. */
export function GvHeroClassic() {
  const { progress } = useCoverPlayback();
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
    cv.width = Math.round(CW * dpr);
    cv.height = Math.round(CH * dpr);
    cv.style.width = '100%';
    cv.style.height = 'auto';
    cv.style.display = 'block';
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    const t = Math.min(1, Math.max(0, progress));

    text(ctx, '检测头：先排好 12 个槽位', 24, 34, { size: 20, tone: C.ink2, weight: 600 });

    const cols = 4;
    const slotW = 132;
    const slotH = 62;
    const gapX = 16;
    const gapY = 14;
    const x0 = 30;
    const y0 = 52;
    const filled = [0, 1, 3, 5, 8];
    const filledNow = filled.slice(0, Math.round(t * filled.length));

    for (let i = 0; i < 12; i += 1) {
      const cx = x0 + (i % cols) * (slotW + gapX);
      const cy = y0 + Math.floor(i / cols) * (slotH + gapY);
      const on = filledNow.includes(i);
      card(ctx, cx, cy, slotW, slotH, {
        fill: on ? '#fff' : '#fbfcfe',
        stroke: on ? 'rgba(39,68,110,0.45)' : 'rgba(104,119,143,0.32)',
        dash: on ? undefined : [5, 4],
        radius: 8,
        width: 1.2,
      });
      if (on) {
        // a box + a score chip, the two things a head must emit per slot
        ctx.save();
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(cx + 14, cy + 16, 46, 30);
        ctx.restore();
        dot(ctx, cx + 37, cy + 31, 2.2, C.blue);
        text(ctx, `${(0.62 + (i % 5) * 0.06).toFixed(2)}`, cx + 70, cy + 26, {
          size: 15,
          tone: C.orange,
          weight: 600,
        });
        text(ctx, '类', cx + 70, cy + 46, { size: 14, tone: C.muted });
      } else {
        text(ctx, '空', cx + slotW / 2, cy + slotH / 2 + 6, {
          size: 16,
          tone: 'rgba(104,119,143,0.55)',
          align: 'center',
        });
      }
    }

    text(ctx, '槽位数写死在结构里：定少了漏，定多了空转', 24, 336, {
      size: 18,
      tone: C.muted,
    });
    text(ctx, '每个槽位还得自己带一个置信度', 24, 362, { size: 18, tone: C.muted });
  }, [progress]);

  return <canvas ref={ref} />;
}
