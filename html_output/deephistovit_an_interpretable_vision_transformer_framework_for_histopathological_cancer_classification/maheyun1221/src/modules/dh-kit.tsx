import React from 'react';

export interface MosaicProps {
  rows?: number;
  cols?: number;
  seed?: number;
  className?: string;
  highlight?: number[];
  labels?: boolean;
}

const tileFill = ['#d8c6a5', '#c9a889', '#dfd2b7', '#b9a98d', '#d4b5a0', '#c2b79e'];

export function Mosaic({ rows = 5, cols = 8, seed = 1, className = '', highlight = [], labels = false }: MosaicProps) {
  const width = 700;
  const height = 360;
  const gap = 5;
  const tw = (width - gap * (cols + 1)) / cols;
  const th = (height - gap * (rows + 1)) / rows;
  return <svg className={`dh-mosaic ${className}`} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="博物馆马赛克示意图">
    <rect width={width} height={height} rx="18" fill="#f2ead9" />
    {Array.from({ length: rows * cols }, (_, index) => {
      const r = Math.floor(index / cols);
      const c = index % cols;
      const n = (index * 17 + seed * 31) % 13;
      const active = highlight.includes(index);
      return <g key={index}>
        <rect x={gap + c * (tw + gap)} y={gap + r * (th + gap)} width={tw} height={th} rx="7"
          fill={active ? '#f5c49f' : tileFill[n % tileFill.length]} stroke={active ? '#f07e47' : '#8c7b62' } strokeWidth={active ? 5 : 2} />
        <circle cx={gap + c * (tw + gap) + tw * (.32 + (n % 3) * .12)} cy={gap + r * (th + gap) + th * .42} r={Math.max(3, th * .1)} fill="#6b5b52" opacity=".55" />
        <path d={`M${gap + c * (tw + gap) + tw * .18} ${gap + r * (th + gap) + th * .72} Q${gap + c * (tw + gap) + tw * .52} ${gap + r * (th + gap) + th * (.5 + n * .025)} ${gap + c * (tw + gap) + tw * .82} ${gap + r * (th + gap) + th * .7}`} fill="none" stroke="#7d6a59" strokeWidth="2" opacity=".5" />
        {labels && <text x={gap + c * (tw + gap) + tw / 2} y={gap + r * (th + gap) + th / 2 + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#3f4d57">{index + 1}</text>}
      </g>;
    })}
  </svg>;
}

export function ClueThread({ x1, y1, x2, y2, width = 4, color = '#27446e' }: { x1: number; y1: number; x2: number; y2: number; width?: number; color?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="10 7" opacity=".82" />;
}

export function DhKit() {
  return <div className="dh-kit-hidden"><Mosaic rows={2} cols={3} /></div>;
}
