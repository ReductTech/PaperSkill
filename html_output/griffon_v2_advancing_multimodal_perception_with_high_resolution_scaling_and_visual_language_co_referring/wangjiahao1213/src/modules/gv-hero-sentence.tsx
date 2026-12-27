import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, wrap, measure } from './gv-kit';

const CW = 664;
const CH = 380;

const STRING =
  'chair-[0.561, 0.512, 0.648, 0.753] & chair-[0.454, 0.512, 0.551, 0.743] & chair-[0.496, 0.515, 0.53, 0.542]';

const BOXES = [
  [0.561, 0.512, 0.648, 0.753],
  [0.454, 0.512, 0.551, 0.743],
  [0.496, 0.515, 0.53, 0.542],
];

/** Cover, right side: the box is spelled out token by token, then it stops. */
export function GvHeroSentence() {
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
    const shown = STRING.slice(0, Math.round(STRING.length * t));
    const done = (shown.match(/\]/g) || []).length;

    text(ctx, '生成式：把框念成一句话', 24, 34, { size: 20, tone: C.ink2, weight: 600 });

    card(ctx, 24, 52, 616, 96, { fill: '#fff', stroke: C.line, radius: 10 });
    const lines = wrap(ctx, shown, 580, 17, 500);
    lines.slice(0, 3).forEach((ln, i) => text(ctx, ln, 40, 82 + i * 24, { size: 17, tone: C.ink }));
    if (t < 1) {
      const last = lines[lines.length - 1] ?? '';
      const lx = 40 + measure(ctx, last, 17, 500) + 2;
      const ly = 82 + (Math.min(lines.length, 3) - 1) * 24;
      ctx.save();
      ctx.fillStyle = C.orange;
      ctx.fillRect(lx, ly - 14, 8, 18);
      ctx.restore();
    }

    // thumbnail: boxes appear as their closing bracket is spoken
    const sx = 24;
    const sy = 172;
    const sw = 280;
    const sh = 150;
    card(ctx, sx, sy, sw, sh, { fill: C.paper, stroke: C.line, radius: 8 });
    ctx.save();
    ctx.strokeStyle = 'rgba(104,119,143,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + sh * 0.62);
    ctx.lineTo(sx + sw - 10, sy + sh * 0.62);
    ctx.stroke();
    ctx.restore();

    BOXES.slice(0, done).forEach((b, i) => {
      const bx = sx + b[0] * sw;
      const by = sy + b[1] * sh;
      const bw = (b[2] - b[0]) * sw;
      const bh = (b[3] - b[1]) * sh;
      ctx.save();
      ctx.fillStyle = 'rgba(34,141,92,0.14)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.restore();
      text(ctx, `${i + 1}`, bx + 6, by + 20, { size: 15, tone: C.green, weight: 700 });
    });

    const rx = 328;
    text(ctx, '念到 ] 就是一个框', rx, 196, { size: 19, tone: C.green, weight: 600 });
    text(ctx, '& 只是句子里的分隔符', rx, 232, { size: 19, tone: C.ink2 });
    text(ctx, '念完就停，不用预设个数', rx, 268, { size: 19, tone: C.ink2 });
    text(ctx, '整串里没有置信度', rx, 304, { size: 19, tone: C.orange });

    text(ctx, '三个框念完就结束：框数是内容决定的，不是结构决定的', 24, 356, {
      size: 17,
      tone: C.muted,
    });
  }, [progress]);

  return <canvas ref={ref} />;
}
