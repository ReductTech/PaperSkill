import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function ThemeVignette({
  mode = 'camera',
  accent = '#27446e',
  label,
}: {
  mode?: 'camera' | 'ring' | 'lighttable' | 'album' | 'darkroom';
  accent?: string;
  label?: string;
}) {
  return (
    <div className="cclip-vignette" aria-hidden="true">
      <svg viewBox="0 0 96 64" width="76" height="50">
        {mode === 'camera' && (
          <g>
            <rect x="10" y="16" width="76" height="40" rx="9" fill="#eef3fb" stroke={accent} strokeWidth="3.5" />
            <path d="M30 16 L36 8 H60 L66 16" fill="#d7deea" stroke={accent} strokeWidth="3" />
            <circle cx="48" cy="36" r="13" fill="#fff" stroke={accent} strokeWidth="3.5" />
            <circle cx="48" cy="36" r="6" fill={accent} />
          </g>
        )}
        {mode === 'ring' && (
          <g>
            <circle cx="48" cy="32" r="22" fill="#eef3fb" stroke="#27446e" strokeWidth="3.5" />
            <circle cx="48" cy="32" r="15" fill="none" stroke="#f07e47" strokeWidth="4" strokeDasharray="10 6" />
            <circle cx="48" cy="32" r="6" fill={accent} />
          </g>
        )}
        {mode === 'lighttable' && (
          <g>
            <rect x="8" y="10" width="80" height="44" rx="8" fill="#eef3fb" stroke={accent} strokeWidth="3" />
            <rect x="16" y="18" width="26" height="28" rx="4" fill="#fff" stroke="#228d5c" strokeWidth="2.5" />
            <rect x="54" y="18" width="26" height="28" rx="4" fill="#fff" stroke="#7c3aed" strokeWidth="2.5" />
            <path d="M42 32 H54" stroke="#228d5c" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}
        {mode === 'album' && (
          <g>
            <rect x="14" y="12" width="68" height="42" rx="7" fill="#fff" stroke={accent} strokeWidth="3" />
            <path d="M26 12 V54" stroke={accent} strokeWidth="3" />
            <rect x="34" y="20" width="38" height="14" rx="3" fill="#b8c9a7" />
            <path d="M34 42 H68" stroke="#68778f" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}
        {mode === 'darkroom' && (
          <g>
            <rect x="12" y="12" width="72" height="40" rx="8" fill="#21324a" stroke={accent} strokeWidth="3" />
            <circle cx="34" cy="32" r="9" fill="#c43f52" opacity="0.85" />
            <rect x="50" y="22" width="24" height="20" rx="4" fill="#f5f8f0" />
          </g>
        )}
      </svg>
      {label && <span>{label}</span>}
    </div>
  );
}

export function CoverOldMethod() {
  const { progress, playing } = useCoverPlayback();
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p = reduced && !playing ? 0.92 : clamp(progress / 0.85, 0, 1);

  const stage = p < 0.35 ? 0 : p < 0.7 ? 1 : 2;
  const streetScore = stage === 0 ? 67.7 : stage === 1 ? 47.5 : 23.9;
  const domainScore = stage === 0 ? 35.8 : stage === 1 ? 74.2 : 43.3;
  const cameraX = 80 + p * 390;

  return (
    <div className="cclip-cover-scene">
      <svg viewBox="0 0 664 324" role="img" aria-label="全量微调动画：从通用街景走向Flickr30K与COCO后，通用零样本识别严重退化">
        <rect x="0" y="0" width="664" height="324" rx="16" fill="#f5f8f0" />
        {/* Gallery track */}
        <path d="M56 236 H608" stroke="#d7deea" strokeWidth="6" strokeLinecap="round" />
        {/* Stop 0: Street */}
        <g transform="translate(86, 92)">
          <rect x="-54" y="-44" width="108" height="86" rx="12" fill="#ffffff" stroke="#27446e" strokeWidth="2.5" />
          <path d="M-32 16 L-12 -12 L6 8 L20 -4 L34 16 Z" fill="#b8c9a7" opacity={0.3 + (streetScore / 70) * 0.7} />
          <text x="0" y="34" textAnchor="middle" fill="#21324a" fontSize="16" fontWeight="700">街景底力 {streetScore.toFixed(1)}%</text>
        </g>
        {/* Stop 1: Flickr30K */}
        <g transform="translate(332, 92)">
          <rect x="-54" y="-44" width="108" height="86" rx="12" fill="#ffffff" stroke={stage >= 1 ? '#f07e47' : '#d7deea'} strokeWidth="2.5" />
          <circle cx="0" cy="-6" r="18" fill={stage >= 1 ? '#f07e47' : '#d7deea'} opacity="0.28" />
          <text x="0" y="34" textAnchor="middle" fill="#21324a" fontSize="16" fontWeight="700">新展馆 {domainScore.toFixed(1)}%</text>
        </g>
        {/* Stop 2: Old Album Degradation */}
        <g transform="translate(566, 92)">
          <rect x="-66" y="-44" width="132" height="86" rx="12" fill={stage === 2 ? '#fdf2f4' : '#ffffff'} stroke={stage === 2 ? '#c43f52' : '#d7deea'} strokeWidth="2.5" />
          <text x="0" y="-8" textAnchor="middle" fill={stage === 2 ? '#c43f52' : '#68778f'} fontSize="18" fontWeight="800">
            {stage === 2 ? '街景遗忘!' : '回看街景'}
          </text>
          <text x="0" y="24" textAnchor="middle" fill={stage === 2 ? '#c43f52' : '#68778f'} fontSize="17" fontWeight="700">
            ZS {streetScore.toFixed(1)}%
          </text>
        </g>
        {/* Moving Camera rewriting whole body */}
        <g transform={`translate(${cameraX}, 208)`}>
          <rect x="-34" y="-20" width="68" height="42" rx="10" fill={stage === 2 ? '#c43f52' : '#f07e47'} />
          <circle cx="0" cy="1" r="13" fill="#ffffff" />
          <circle cx="0" cy="1" r="6" fill={stage === 2 ? '#c43f52' : '#27446e'} />
          <path d="M-24 -26 L24 -26" stroke="#c43f52" strokeWidth="4" strokeDasharray="6 4" opacity={stage > 0 ? 1 : 0} />
        </g>
        {/* Outcome pill */}
        <rect x="24" y="262" width="616" height="46" rx="10" fill="#fdf2f4" stroke="#c43f52" strokeWidth="1.5" />
        <text x="332" y="292" textAnchor="middle" fill="#c43f52" fontSize="20" fontWeight="700">
          {stage === 0 ? '未微调 CLIP：新展馆图文对不上 (35.8%)' : stage === 1 ? '全量重写第 1 站：新域涨至 74.2%，街景跌至 47.5%' : '连续全量重写第 2 站：ImageNet 零样本暴跌至 23.9%'}
        </text>
      </svg>
    </div>
  );
}
