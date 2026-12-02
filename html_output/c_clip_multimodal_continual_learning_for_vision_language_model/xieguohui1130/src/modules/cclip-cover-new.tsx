import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { clamp } from './cclip-cover-old';

export function CoverNewMethod() {
  const { progress, playing } = useCoverPlayback();
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p = reduced && !playing ? 0.92 : clamp(progress / 0.85, 0, 1);

  const stage = p < 0.35 ? 0 : p < 0.7 ? 1 : 2;
  const streetScore = stage === 0 ? 67.7 : stage === 1 ? 63.1 : 65.3;
  const domainScore = stage === 0 ? 35.8 : stage === 1 ? 80.9 : 82.1;
  const cameraX = 80 + p * 390;

  return (
    <div className="cclip-cover-scene">
      <svg viewBox="0 0 664 324" role="img" aria-label="C-CLIP动画：通过LoRA低秩滤镜环与CKC对照看片台，兼顾新域检索提升与通用零样本保留">
        <rect x="0" y="0" width="664" height="324" rx="16" fill="#f5f8f0" />
        <path d="M56 236 H608" stroke="#b8c9a7" strokeWidth="6" strokeLinecap="round" />
        {/* Stop 0: Base CLIP */}
        <g transform="translate(86, 92)">
          <rect x="-54" y="-44" width="108" height="86" rx="12" fill="#ffffff" stroke="#27446e" strokeWidth="2.5" />
          <path d="M-32 16 L-12 -12 L6 8 L20 -4 L34 16 Z" fill="#228d5c" opacity="0.78" />
          <text x="0" y="34" textAnchor="middle" fill="#21324a" fontSize="16" fontWeight="700">街景底力 {streetScore.toFixed(1)}%</text>
        </g>
        {/* Stop 1: Light table CKC */}
        <g transform="translate(332, 92)">
          <rect x="-74" y="-44" width="148" height="86" rx="12" fill="#eef3fb" stroke="#7c3aed" strokeWidth="2.5" />
          <line x1="-22" y1="-10" x2="22" y2="-10" stroke="#228d5c" strokeWidth="4" />
          <circle cx="-26" cy="-10" r="10" fill="#27446e" />
          <circle cx="26" cy="-10" r="10" fill="#228d5c" />
          <text x="0" y="32" textAnchor="middle" fill="#21324a" fontSize="16" fontWeight="700">看片台对齐 {domainScore.toFixed(1)}%</text>
        </g>
        {/* Stop 2: Dual win */}
        <g transform="translate(566, 92)">
          <rect x="-66" y="-44" width="132" height="86" rx="12" fill="#eef9f3" stroke="#228d5c" strokeWidth="2.5" />
          <text x="0" y="-8" textAnchor="middle" fill="#228d5c" fontSize="18" fontWeight="800">双塔双赢</text>
          <text x="0" y="24" textAnchor="middle" fill="#228d5c" fontSize="17" fontWeight="700">ZS {streetScore.toFixed(1)}%</text>
        </g>
        {/* Camera with LoRA ring */}
        <g transform={`translate(${cameraX}, 208)`}>
          <rect x="-34" y="-20" width="68" height="42" rx="10" fill="#27446e" />
          <circle cx="0" cy="1" r="16" fill="none" stroke="#f07e47" strokeWidth="4" strokeDasharray="8 4" />
          <circle cx="0" cy="1" r="11" fill="#ffffff" />
          <circle cx="0" cy="1" r="5" fill="#228d5c" />
        </g>
        {/* Outcome pill */}
        <rect x="24" y="262" width="616" height="46" rx="10" fill="#eef9f3" stroke="#228d5c" strokeWidth="1.5" />
        <text x="332" y="292" textAnchor="middle" fill="#228d5c" fontSize="20" fontWeight="700">
          {stage === 0 ? '冻结旧权重：挂载低秩微调环 (29.1M vs 149M)' : stage === 1 ? '第 1 站看片台巩固：Flickr30K 80.9%，零样本保持 63.1%' : '合并 α=0.5 进第 2 站：街景稳守 65.3%，旧域还能反哺提升'}
        </text>
      </svg>
    </div>
  );
}
