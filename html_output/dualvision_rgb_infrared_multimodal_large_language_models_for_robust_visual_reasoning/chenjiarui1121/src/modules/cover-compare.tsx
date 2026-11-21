import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';
import { useReducedMotion } from './dv-kit';

// Re-staging of Fig. 1 (p.1): the same square at dusk, the same question, the same
// darkening RGB photo on both sides. Only the right side also receives the thermal photo.
// The answers are illustrative (示意), following the figure, not model outputs.

const ease = (t: number) => t * t * (3 - 2 * t);

export function CoverCompare({ moduleId }: WidgetProps) {
  const { progress, playing } = useCoverPlayback();
  const reduced = useReducedMotion();
  const isNew = moduleId === 'newMethod';
  const t = reduced && !playing ? 1 : Math.max(0, Math.min(1, (progress - 0.08) / 0.7));
  const bright = 1 - 0.88 * ease(t);
  const lost = !isNew && bright < 0.32;
  const answer = lost ? '答：？？（看不清）' : '答：有，广场上有不少人';
  return <div className="dv-cover">
    <div className="dv-cover-row">
      <figure className="dv-cover-shot">
        <img src="./images/fig1-rgb.jpg" alt="教堂广场的可见光照片，随时间变暗" width={320} height={240} style={{ filter: `brightness(${bright.toFixed(2)})` }} />
        <figcaption>RGB · 亮度 ×{bright.toFixed(2)}</figcaption>
      </figure>
      {isNew
        ? <figure className="dv-cover-shot">
          <img src="./images/fig1-ir.jpg" alt="同一广场的红外热成像，人体呈亮白色" width={320} height={240} />
          <figcaption>红外 · 不受光照影响</figcaption>
        </figure>
        : <div className="dv-cover-empty"><span>没有红外输入</span></div>}
    </div>
    <div className="dv-cover-qa">
      <span className="dv-q">问：画面里有人吗？</span>
      <span className={`dv-a ${lost ? 'is-bad' : t > 0.6 ? 'is-good' : ''}`}>{answer}</span>
    </div>
  </div>;
}
