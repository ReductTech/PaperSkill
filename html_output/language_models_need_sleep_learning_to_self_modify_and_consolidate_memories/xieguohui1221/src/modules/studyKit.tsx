import React from 'react';

export const STUDY_PALETTE = {
  bg: '#f7f6f1',
  woodLight: '#e3dac8',
  woodMid: '#c4b192',
  woodDark: '#8b7355',
  walnut: '#92400e',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
  ink: '#21324a',
  muted: '#68778f',
  border: '#d7deea',
};

/** Warm study room backdrop with subtle window light (day/wake vs night/sleep). */
export function StudyBackdrop({
  width = 900,
  height = 560,
  mode = 'wake',
}: {
  width?: number;
  height?: number;
  mode?: 'wake' | 'sleep' | 'dream';
}) {
  const sky =
    mode === 'wake'
      ? '#eef4f8'
      : mode === 'dream'
        ? '#efeafd'
        : '#e7edf5';
  const wall = mode === 'wake' ? '#f7f6f1' : mode === 'dream' ? '#f5f3fa' : '#f2f3f0';
  return (
    <g aria-hidden="true">
      <rect x="0" y="0" width={width} height={height} rx="18" fill={wall} />
      {/* Subtle arched window silhouette */}
      <rect x={width - 170} y="24" width="136" height="124" rx="14" fill={sky} stroke="#d7deea" strokeWidth="3" />
      <line x1={width - 102} y1="24" x2={width - 102} y2="148" stroke="#d7deea" strokeWidth="2.5" />
      <line x1={width - 170} y1="86" x2={width - 34} y2="86" stroke="#d7deea" strokeWidth="2.5" />
      {mode === 'wake' ? (
        <circle cx={width - 74} cy="56" r="16" fill="#f07e47" opacity="0.72" />
      ) : (
        <path
          d={`M ${width - 68} 44 A 15 15 0 1 0 ${width - 56} 66 A 12 12 0 1 1 ${width - 68} 44 Z`}
          fill={mode === 'dream' ? '#7c3aed' : '#27446e'}
          opacity="0.78"
        />
      )}
      {/* Study desk baseboard */}
      <rect x="0" y={height - 38} width={width} height="38" fill="#e6dfd0" />
      <line x1="0" y1={height - 38} x2={width} y2={height - 38} stroke="#c4b192" strokeWidth="3" />
    </g>
  );
}

/** Compact study-theme vignette icon for static/evidence slides (per contract.md §3). */
export function StudyVignette({
  variant = 'lamp',
  label,
}: {
  variant?: 'lamp' | 'shelf' | 'cards' | 'loupe';
  label: string;
}) {
  return (
    <div className="sleep-vignette" aria-label={label}>
      <svg viewBox="0 0 88 64" width="76" height="56" aria-hidden="true">
        <rect x="2" y="2" width="84" height="60" rx="12" fill="#f7f6f1" stroke="#d7deea" strokeWidth="2.5" />
        {variant === 'lamp' && (
          <g>
            <path d="M22 48 H66" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
            <path d="M36 48 V28 L48 20" fill="none" stroke="#27446e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M44 16 L62 24 L54 32 L38 24 Z" fill="#f07e47" />
            <path d="M46 32 L38 46 H62 L56 32 Z" fill="#f07e47" opacity="0.2" />
          </g>
        )}
        {variant === 'shelf' && (
          <g>
            <rect x="14" y="14" width="60" height="36" rx="4" fill="#e3dac8" stroke="#92400e" strokeWidth="2.5" />
            <line x1="14" y1="32" x2="74" y2="32" stroke="#92400e" strokeWidth="2.5" />
            <rect x="20" y="18" width="9" height="12" rx="1.5" fill="#27446e" />
            <rect x="31" y="18" width="9" height="12" rx="1.5" fill="#228d5c" />
            <rect x="42" y="18" width="9" height="12" rx="1.5" fill="#f07e47" />
            <rect x="20" y="36" width="14" height="11" rx="1.5" fill="#228d5c" />
            <rect x="37" y="36" width="14" height="11" rx="1.5" fill="#27446e" />
            <rect x="54" y="36" width="12" height="11" rx="1.5" fill="#7c3aed" />
          </g>
        )}
        {variant === 'cards' && (
          <g>
            <rect x="16" y="18" width="34" height="26" rx="5" fill="#ffffff" stroke="#27446e" strokeWidth="2.5" />
            <rect x="36" y="22" width="34" height="26" rx="5" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="2.5" />
            <line x1="43" y1="31" x2="62" y2="31" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="43" y1="39" x2="57" y2="39" stroke="#228d5c" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {variant === 'loupe' && (
          <g>
            <rect x="16" y="14" width="36" height="36" rx="4" fill="#ffffff" stroke="#c4b192" strokeWidth="2.5" />
            <line x1="22" y1="24" x2="44" y2="24" stroke="#68778f" strokeWidth="2.5" />
            <line x1="22" y1="33" x2="40" y2="33" stroke="#c43f52" strokeWidth="2.5" />
            <circle cx="54" cy="30" r="12" fill="#eef3fb" stroke="#27446e" strokeWidth="3" />
            <line x1="63" y1="39" x2="72" y2="48" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </svg>
      <span>{label}</span>
    </div>
  );
}

/** Wooden folio book spine used across bookshelves. */
export function FolioBook({
  x,
  y,
  w = 24,
  h = 46,
  fill,
  dashed = false,
  highlight = false,
  label,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill: string;
  dashed?: boolean;
  highlight?: boolean;
  label?: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={dashed ? 'none' : fill}
        stroke={highlight ? '#f07e47' : dashed ? '#8b7355' : '#21324a'}
        strokeWidth={highlight ? 3 : 1.6}
        strokeDasharray={dashed ? '5 4' : undefined}
        opacity={dashed ? 0.7 : 0.94}
      />
      {!dashed && (
        <line x1={x + 4} y1={y + 8} x2={x + w - 4} y2={y + 8} stroke="#ffffff" strokeWidth="1.5" opacity="0.55" />
      )}
      {label && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 5}
          textAnchor="middle"
          fill={dashed ? '#68778f' : '#ffffff'}
          fontSize="13"
          fontWeight="700"
        >
          {label}
        </text>
      )}
    </g>
  );
}
