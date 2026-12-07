import React from 'react';
import type { WidgetProps } from './registry';

// Shared drawing kit for the "two notebooks" world. Every scene widget imports
// these primitives so the desk, books, ink and labels read as one tutorial.

export const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  rule: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
  sheet: '#fffdf6',
  sheet2: '#f4eddd',
  desk: '#f0e8d6',
  desk2: '#f8f5ec',
  night: '#2b3550',
  frost: 'rgba(214,232,246,0.72)',
};

/** Quiet desk field with a horizontal desk edge. */
export function DeskBg({ w, h, night = false }: { w: number; h: number; night?: boolean }) {
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} fill={night ? C.night : C.desk2} />
      <rect x={0} y={h * 0.62} width={w} height={h * 0.38} fill={night ? '#222b42' : C.desk} />
      <rect x={0} y={h * 0.62} width={w} height={3} fill={night ? '#3b486a' : '#e4d8c0'} />
    </g>
  );
}

/** A bound notebook seen from the front, with spine, rings, label and optional tabs. */
export function Notebook({
  x, y, w, h, cover, label, locked = false, tabs = 0, tabColor = C.sheet,
}: {
  x: number; y: number; w: number; h: number; cover: string; label?: string;
  locked?: boolean; tabs?: number; tabColor?: string;
}) {
  const r = 10;
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y + h + 14} rx={w * 0.52} ry={12} fill="#000" opacity={0.10} />
      <rect x={x + 10} y={y + 8} width={w} height={h} rx={r} fill={C.sheet2} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={cover} />
      <rect x={x} y={y} width={26} height={h} rx={r} fill="#000" opacity={0.14} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x + 13} cy={y + 34 + i * ((h - 68) / 3)} r={5} fill={C.sheet} opacity={0.85} />
      ))}
      {label ? (
        <g>
          <rect x={x + 52} y={y + 40} width={w - 96} height={74} rx={8} fill={C.sheet} opacity={0.94} />
          <text x={x + w / 2 + 13} y={y + 88} textAnchor="middle" fontSize={27} fontWeight={800} fill={C.ink}>{label}</text>
        </g>
      ) : null}
      {Array.from({ length: Math.min(tabs, 6) }).map((_, i) => (
        <g key={`t${i}`}>
          <rect x={x + w - 2} y={y + 52 + i * 40} width={22} height={30} rx={4} fill={tabColor} stroke={C.line} />
          <text x={x + w + 9} y={y + 73 + i * 40} textAnchor="middle" fontSize={17} fontWeight={800} fill={C.ink}>{i + 1}</text>
        </g>
      ))}
      {locked ? (
        <g>
          <rect x={x + w - 44} y={y + h - 56} width={30} height={22} rx={5} fill={C.sheet} stroke={C.muted} strokeWidth={2} />
          <path d={`M${x + w - 38} ${y + h - 56} v-9 a9 9 0 0 1 18 0 v9`} fill="none" stroke={C.muted} strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
}

/** An open two-page book with a central spine. */
export function OpenBook({ x, y, w, h, left, right, spine = C.sheet2 }: {
  x: number; y: number; w: number; h: number; left: string; right: string; spine?: string;
}) {
  const gap = 10;
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y + h + 16} rx={w * 0.52} ry={13} fill="#000" opacity={0.10} />
      <rect x={x - 8} y={y + 8} width={w + 16} height={h} rx={14} fill={C.sheet2} />
      <rect x={x} y={y} width={w / 2 - gap / 2} height={h} rx={10} fill={left} />
      <rect x={x + w / 2 + gap / 2} y={y} width={w / 2 - gap / 2} height={h} rx={10} fill={right} />
      <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill={spine} opacity={0.85} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={x + 14} x2={x + w - 14} y1={y + 34 + i * ((h - 44) / 8)} y2={y + 34 + i * ((h - 44) / 8)} stroke={C.rule} strokeWidth={1} opacity={0.55} />
      ))}
    </g>
  );
}

/** Wavy handwriting lines. */
export function Handwriting({ x, y, w, h, lines = 4, opacity = 1, color = C.blue }: {
  x: number; y: number; w: number; h: number; lines?: number; opacity?: number; color?: string;
}) {
  const step = h / lines;
  return (
    <g opacity={opacity}>
      {Array.from({ length: lines }).map((_, i) => {
        const yy = y + step * (i + 0.55);
        let d = `M${x} ${yy}`;
        for (let k = 1; k <= 8; k++) {
          d += ` q ${w / 16} ${k % 2 ? -6 : 6} ${w / 8} 0`;
        }
        return <path key={i} d={d} fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" opacity={0.85} />;
      })}
    </g>
  );
}

/** Deterministic red scribble that cancels an area. */
export function Scribble({ x, y, w, h, opacity = 1, seed = 1, weight = 3, lines = 3 }: {
  x: number; y: number; w: number; h: number; opacity?: number; seed?: number; weight?: number; lines?: number;
}) {
  const rnd = (i: number) => {
    const s = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  return (
    <g opacity={opacity * 0.85} stroke={C.red} strokeWidth={weight} strokeLinecap="round" fill="none">
      {Array.from({ length: lines }).map((_, l) => {
        let d = `M${x + 8} ${y + 12 + l * (h - 24) / Math.max(1, lines - 1)}`;
        for (let i = 1; i <= 5; i++) {
          d += ` L${x + 8 + ((w - 16) * i) / 5} ${y + y0(l, i, rnd, h)}`;
        }
        return <path key={l} d={d} />;
      })}
    </g>
  );
}

function y0(l: number, i: number, rnd: (i: number) => number, h: number) {
  return 10 + rnd(l * 10 + i) * (h - 20);
}

export function Arrow({ x1, y1, x2, y2, color = C.blue, width = 3, dashed = false, opacity = 1 }: {
  x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; dashed?: boolean; opacity?: number;
}) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - Math.cos(a) * 14;
  const hy = y2 - Math.sin(a) * 14;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width}
        strokeDasharray={dashed ? '10 8' : undefined} strokeLinecap="round" />
      <path d={`M${x2} ${y2} L${hx - Math.sin(a) * 9} ${hy + Math.cos(a) * 9} L${hx + Math.sin(a) * 9} ${hy - Math.cos(a) * 9} Z`} fill={color} />
    </g>
  );
}

/** Desk lamp whose glow changes between day and night. */
export function Lamp({ x, y, night = false, scale = 1 }: { x: number; y: number; night?: boolean; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx={0} cy={-96} r={night ? 78 : 58} fill={C.orange} opacity={night ? 0.20 : 0.12} />
      <rect x={-34} y={-6} width={68} height={12} rx={6} fill={C.muted} />
      <path d="M0 -6 L0 -66 L34 -104" fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
      <path d="M18 -118 L56 -86 L26 -78 Z" fill={night ? C.orange : '#e8c17a'} stroke={C.muted} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={36} cy={-92} r={7} fill={night ? '#ffd9a8' : '#fff2cf'} />
    </g>
  );
}

export function BookStack({ x, y, count, scale = 1 }: { x: number; y: number; count: number; scale?: number }) {
  const n = Math.min(count, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i}>
          <rect x={-70} y={-14 - i * 22} width={140} height={20} rx={4}
            fill={i % 2 ? C.blue : C.purple} opacity={0.9} stroke={C.sheet} strokeWidth={1.5} />
          <rect x={-64} y={-12 - i * 22} width={128} height={4} fill={C.sheet} opacity={0.6} />
        </g>
      ))}
      {count > 9 ? <text x={0} y={-14 - n * 22 - 10} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.muted}>+{count - 9}</text> : null}
    </g>
  );
}

export function StickyNote({ x, y, rot = 0, color = '#ffe9a8', size = 34 }: {
  x: number; y: number; rot?: number; color?: string; size?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={3} fill={color} stroke="#d9c27a" strokeWidth={1.6} />
      <line x1={-size / 2 + 6} y1={-2} x2={size / 2 - 6} y2={-2} stroke={C.muted} strokeWidth={1.6} opacity={0.55} />
    </g>
  );
}

/** Tiny inline book thumbnail for legend/method cards. */
export function MiniBook({ x, y, w, h, cover, label }: { x: number; y: number; w: number; h: number; cover: string; label?: string }) {
  return (
    <g>
      <rect x={x + 3} y={y + 3} width={w} height={h} rx={4} fill={C.sheet2} />
      <rect x={x} y={y} width={w} height={h} rx={4} fill={cover} />
      <rect x={x} y={y} width={7} height={h} rx={3} fill="#000" opacity={0.15} />
      {label ? <text x={x + w / 2 + 3} y={y + h / 2 + 6} textAnchor="middle" fontSize={Math.min(18, h * 0.42)} fontWeight={800} fill={C.sheet}>{label}</text> : null}
    </g>
  );
}

/** Registered but never mounted: lets the assembler ship the shared kit file. */
export function PCKit(_props: WidgetProps) {
  return null;
}
