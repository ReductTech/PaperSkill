import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, text, card, dot, box, caliper, hRuler, useCanvas, arrow } from './mv-kit';

const CW = 664;
const CH = 384;

/** Cover, left: the paper's reported localization scores, measured cleanly with the ruler. */
export function MvHeroPaper() {
  const { progress } = useCoverPlayback();
  const ref = useCanvas(
    (ctx) => {
      const t = Math.min(1, Math.max(0, progress));
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      text(ctx, '论文报出的成绩（Qwen2.5-VL-72B）', 34, 40, { size: 21, tone: C.muted });
      // red target circle
      dot(ctx, 176, 168, 46, 'rgba(196,63,82,0.85)');
      dot(ctx, 176, 168, 46, C.red, 'rgba(196,63,82,0.25)');
      // tight green box
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.65 * ease;
      box(ctx, 122, 114, 108 * (0.55 + 0.45 * ease), 108 * (0.55 + 0.45 * ease), {
        tone: C.green,
        width: 3.2,
        label: '框得住',
        labelPos: 'tl',
        labelSize: 17,
      });
      ctx.restore();
      // ruler under the box
      hRuler(ctx, 70, 268, 390, 800, { step: 80, labelStep: 160, fontSize: 14, tone: C.woodDark });
      caliper(ctx, 70 + (120 / 800) * 390, 320, (240 / 800) * 390, C.green, { label: '量得准', size: 17 });

      // stats column
      const rows: Array<[string, string]> = [
        ['RefCOCO val', '92.7'],
        ['OCRBench', '885'],
        ['CountBench', '93.6'],
      ];
      rows.forEach(([k, v], i) => {
        const y = 96 + i * 66;
        card(ctx, 486, y, 146, 54, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.35)', radius: 10 });
        text(ctx, k, 498, y + 21, { size: 15, tone: C.ink2 });
        text(ctx, v, 620, y + 40, { size: 26, tone: C.green, align: 'right', weight: 700 });
      });
      text(ctx, '分数漂亮，尺子从左量到右都贴边', 34, 362, { size: 17, tone: C.muted });
    },
    [progress],
    { w: CW, h: CH },
  );
  return <canvas ref={ref} />;
}

/** Cover, right: the author's rerun — the right edge of a large target drifts far past the truth. */
export function MvHeroDrift() {
  const { progress } = useCoverPlayback();
  const ref = useCanvas(
    (ctx) => {
      const t = Math.min(1, Math.max(0, progress));
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      text(ctx, '作者实测（非论文数据）', 34, 40, { size: 21, tone: C.muted });
      // red circle = the target, drawn at the true location
      dot(ctx, 168, 172, 48, 'rgba(196,63,82,0.85)');
      dot(ctx, 168, 172, 48, C.red, 'rgba(196,63,82,0.25)');

      // ground-truth box (dashed green)
      box(ctx, 112, 116, 222, 112, { tone: C.green, width: 2.6, dash: [8, 5], label: '真值', labelPos: 'tl', labelSize: 16 });
      // predicted box: right edge extended by the measured +123 px (illustrative scale)
      const grow = 118 * ease;
      box(ctx, 112, 116, 222 + grow, 112, {
        tone: C.red,
        width: 3.2,
        label: `预测 右边界 +${Math.round(123 * ease)}px`,
        labelPos: 'tr',
        labelSize: 16,
      });
      // arrow marking the extra part
      if (ease > 0.12) {
        arrow(ctx, 334, 250, 334 + grow, 250, C.red, 3, 9);
        text(ctx, '外扩', 334 + grow / 2, 272, { size: 16, tone: C.red, align: 'center', weight: 700 });
      }

      // ruler: 0..800 px on the line below
      hRuler(ctx, 56, 300, 420, 800, { step: 80, labelStep: 160, fontSize: 14, tone: C.woodDark, hi: [360, 360 + 123 * ease], hiTone: 'rgba(196,63,82,0.5)' });
      text(ctx, '+123 px', 524, 338, { size: 38, tone: C.red, weight: 700 });
      text(ctx, '真值 360 → 预测 483', 524, 366, { size: 15, tone: C.ink2 });
    },
    [progress],
    { w: CW, h: CH },
  );
  return <canvas ref={ref} />;
}
