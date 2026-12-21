import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';
import { ClueThread, Mosaic } from './dh-kit';

export function HeroDhOld({ moduleId }: WidgetProps) {
  const { progress, playing } = useCoverPlayback();
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = reduced && !playing ? .72 : Math.min(1, progress * 1.15);
  const x = 70 + t * 470;
  const y = 245 - t * 110;
  return <div className="dh-cover">
    <Mosaic className="dh-cover-mosaic" rows={4} cols={8} seed={4} />
    <svg className="dh-cover-overlay" viewBox="0 0 700 360" aria-hidden="true">
      <ClueThread x1={110} y1={260} x2={610} y2={92} width={2} color="#c43f52" />
      <circle cx={110} cy={260} r="10" fill="#c43f52" /><circle cx={610} cy={92} r="10" fill="#c43f52" />
      <g transform={`translate(${x} ${y})`}>
        <line x1="38" y1="38" x2="92" y2="92" stroke="#92400e" strokeWidth="15" strokeLinecap="round" />
        <circle r="47" fill="#fff9e9" fillOpacity=".5" stroke="#92400e" strokeWidth="10" />
        <circle r="31" fill="none" stroke="#c43f52" strokeWidth="4" strokeDasharray="8 7" />
      </g>
    </svg>
    <div className="dh-cover-feedback is-fail">{t < .9 ? '只看一块，远处理纹还在镜外' : '局部看清了，却错过远处重复纹样'}</div>
  </div>;
}
