import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';
import { ClueThread, Mosaic } from './dh-kit';

export function HeroDhNew({ moduleId }: WidgetProps) {
  const { progress, playing } = useCoverPlayback();
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = reduced && !playing ? 1 : Math.min(1, progress * 1.12);
  const centers = [[110, 270], [285, 215], [445, 140], [610, 92]];
  return <div className="dh-cover">
    <Mosaic className="dh-cover-mosaic" rows={4} cols={8} seed={4} highlight={[12, 29, 47]} />
    <svg className="dh-cover-overlay" viewBox="0 0 700 360" aria-hidden="true">
      {centers.map(([x, y], index) => <g key={index} opacity={t > index * .12 ? 1 : .15}>
        <ClueThread x1={350} y1={42} x2={x} y2={y} width={index === 2 ? 7 : 4} color={index === 2 ? '#228d5c' : '#27446e'} />
        <circle cx={x} cy={y} r={index === 2 ? 14 : 9} fill={index === 2 ? '#228d5c' : '#27446e'} />
      </g>)}
      <g transform="translate(350 42)">
        <circle r="34" fill="#27446e" stroke="#f5f8f0" strokeWidth="5" />
        <text y="7" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">CLS</text>
      </g>
    </svg>
    <div className="dh-cover-feedback is-ok">{t < .72 ? '全幅图块同时进入注意力……' : '跨区域证据汇入 CLS，全局鉴定完成'}</div>
  </div>;
}
