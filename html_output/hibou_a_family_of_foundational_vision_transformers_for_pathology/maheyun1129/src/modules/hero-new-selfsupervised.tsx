import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { FieldDesk, GUIDE, SpecimenCard, WaxPin } from './field-guide-kit';

export function HeroNewSelfSupervised() {
  const { progress } = useCoverPlayback();
  const rotationA = -10 - progress * 12;
  const rotationB = 12 + progress * 18;
  const filled = Math.round(progress * 4);
  return (
    <div className="hibou-cover-scene" aria-label="新方法比较同一标本的无标签多视角并形成可复用特征">
      <svg viewBox="0 0 660 310" role="img">
        <g transform="scale(.448 .498)"><FieldDesk width={1472} height={622} /></g>
        <rect x="34" y="36" width="412" height="220" rx="10" fill="#f4f7ef" stroke="#c8d4bf" />
        <SpecimenCard x={86} y={62} w={112} h={138} variant={2} stain={-0.25} rotation={rotationA} label="观察 1" />
        <SpecimenCard x={228} y={62} w={112} h={138} variant={2} stain={0.55} rotation={rotationB} label="观察 2" />
        <path d="M199 130 C210 97 214 97 226 130" fill="none" stroke={GUIDE.blue} strokeWidth="4" strokeDasharray="8 7" />
        <WaxPin x={212} y={116} />
        <text x="205" y="225" textAnchor="middle" fontSize="28" fontWeight="720" fill={GUIDE.blue}>无标签 · 同一标本</text>
        <rect x="455" y="57" width="161" height="171" rx="10" fill="#f7f3e7" stroke="#cfc6b4" />
        <text x="535" y="86" textAnchor="middle" fontSize="28" fontWeight="750" fill={GUIDE.green}>稳定特征</text>
        {[0, 1, 2, 3].map(i => (
          <g key={i}>
            <rect x="479" y={102 + i * 27} width="112" height="17" rx="8" fill="#e5ebe2" stroke="#cbd4c5" />
            <rect x="479" y={102 + i * 27} width={i < filled ? 104 : 12} height="17" rx="8" fill={GUIDE.green} opacity={i < filled ? .78 : .25} />
          </g>
        ))}
        <path d="M397 136 H448" stroke={GUIDE.green} strokeWidth="5" strokeLinecap="round" markerEnd="url(#new-arrow)" />
        <defs><marker id="new-arrow" markerWidth="10" markerHeight="10" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill={GUIDE.green} /></marker></defs>
        <text x="320" y="285" textAnchor="middle" fontSize="28" fontWeight="750" fill={GUIDE.green}>
          先从无标签观察中学到特征
        </text>
      </svg>
    </div>
  );
}
