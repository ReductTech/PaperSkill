import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { FieldDesk, GUIDE, SpecimenCard, WaxPin } from './field-guide-kit';

export function HeroOldSupervised() {
  const { progress } = useCoverPlayback();
  const labelled = Math.min(3, Math.floor(progress * 4));
  const armX = 285 + progress * 210;
  return (
    <div className="hibou-cover-scene" aria-label="旧方法逐张标注标本卡，标签速度落后于切片数量">
      <svg viewBox="0 0 660 310" role="img">
        <g transform="scale(.448 .498)"><FieldDesk width={1472} height={622} /></g>
        <rect x="34" y="36" width="412" height="220" rx="10" fill="#f0ebdf" stroke="#cfc6b4" />
        {[0, 1, 2, 3].map(i => (
          <SpecimenCard
            key={i}
            x={52 + i * 94}
            y={58}
            w={78}
            h={116}
            variant={i}
            label={i < labelled ? '已' : '待'}
            danger={i >= labelled}
          />
        ))}
        <rect x="474" y="57" width="142" height="171" rx="10" fill="#f7f3e7" stroke="#cfc6b4" />
        <text x="545" y="88" textAnchor="middle" fontSize="28" fontWeight="750" fill={GUIDE.red}>待标注</text>
        {[0, 1, 2].map(i => (
          <rect key={i} x={497 + i * 8} y={105 + i * 30} width="96" height="20" rx="3" fill="#fffdf6" stroke="#d9cfbd" transform={`rotate(${i % 2 ? -4 : 3} 545 115)`} />
        ))}
        <g transform={`translate(${armX} 162)`}>
          <path d="M-19 45 C-32 7 -7 -12 0 -38" fill="none" stroke="#c1885d" strokeWidth="12" strokeLinecap="round" />
          <circle cx="1" cy="-52" r="14" fill="#e3aa77" />
          <path d="M-9 -63 Q2 -77 14 -62" fill="#365a63" />
          <rect x="-28" y="-55" width="58" height="34" rx="6" fill="#fffdf6" stroke={GUIDE.orange} strokeWidth="3" />
          <path d="M-16 -40 H14 M-16 -31 H4" stroke={GUIDE.ink} strokeWidth="3" strokeLinecap="round" />
        </g>
        <WaxPin x={436} y={237} color={GUIDE.red} />
        <text x="318" y="285" textAnchor="middle" fontSize="28" fontWeight="750" fill={GUIDE.red}>
          标签跟不上切片数量
        </text>
      </svg>
    </div>
  );
}
