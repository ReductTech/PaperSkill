import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';

/** Text label rendered as HTML inside the SVG so long meanings never clip. */
function L({ x, y, w, size = 20, fill = '#68778f', anchor = 'middle', weight = 500, children }: {
  x: number; y: number; w: number; size?: number; fill?: string;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode;
}) {
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const align = anchor === 'middle' ? 'center' : anchor;
  return (
    <foreignObject x={left} y={y - size} width={w} height={size * 1.8}>
      <div style={{ font: `${weight} ${size}px/1.28 system-ui, sans-serif`, color: fill, textAlign: align as 'left' | 'center' | 'right' }}>{children}</div>
    </foreignObject>
  );
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Feather-like barbs inside a print: the visible high-frequency texture. */
function Barbs({ x, y, w, h, count, tone, seed, opacity = 0.75 }: {
  x: number; y: number; w: number; h: number; count: number; tone: string; seed: number; opacity?: number;
}) {
  const rnd = seeded(seed);
  const spines = 3;
  const items: React.ReactNode[] = [];
  for (let s = 0; s < spines; s++) {
    const sx = x + (w * (s + 1)) / (spines + 1);
    items.push(<path key={`sp${s}`} d={`M${sx} ${y + 4} L${sx + 6} ${y + h - 6}`} stroke={tone} strokeWidth={2.4} opacity={opacity * 0.8} fill="none" />);
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const by = y + 6 + t * (h - 12);
      const len = 14 + rnd() * 16;
      const dir = k % 2 ? 1 : -1;
      const bx = sx + 6 * t;
      items.push(
        <path
          key={`b${s}-${k}`}
          d={`M${bx} ${by} Q${bx + dir * len * 0.55} ${by - 5} ${bx + dir * len} ${by - 9}`}
          stroke={tone}
          strokeWidth={1.7}
          opacity={opacity * (0.5 + rnd() * 0.5)}
          fill="none"
        />,
      );
    }
  }
  return <g>{items}</g>;
}

const PRINT = { x: 250, y: 176, w: 236, h: 116 };

export function FdCover({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const isNew = moduleId === 'newMethod';
  const u = Math.max(0, Math.min(1, progress));

  // Old method: 40+ test prints; New method: one shot + filter + brush + two filters.
  const oldLayers = Math.min(6, 1 + Math.floor(u * 6));
  const passes = Math.min(50, 1 + Math.floor(u * 49));
  const newLayers = u < 0.22 ? 1 : Math.min(6, 2 + Math.floor((u - 0.2) * 5.4));
  const filterIn = isNew && u > 0.3;
  const brushIn = isNew && u > 0.5;
  const bandIn = isNew && u > 0.66;

  const textureCount = isNew ? [3, 5, 7, 9, 11, 13][newLayers - 1] : [3, 5, 7, 9, 11, 13][oldLayers - 1];
  const tone = isNew ? '#228d5c' : '#c43f52';

  return (
    <div className="fd-cover">
      <svg viewBox="0 0 664 324" role="img" aria-label={isNew ? '一次曝光后补一道局部光并压两张滤片，纹理一次到位' : '反复试印四十次才把纹理显出来'}>
        <rect width="664" height="324" rx="14" fill="#eef1e6" />
        <rect y="268" width="664" height="56" fill="#cfdcc4" />
        <ellipse cx="150" cy="286" rx="120" ry="22" fill="#76906a" opacity="0.14" />

        {/* enlarger column and head */}
        <rect x="66" y="86" width="12" height="182" rx="4" fill="#92400e" opacity="0.55" />
        <rect x="52" y="58" width="132" height="34" rx="8" fill="#21324a" opacity="0.82" />
        <rect x="86" y="92" width="64" height="12" rx="4" fill="#68778f" />
        <circle cx="118" cy="110" r="11" fill="#fbfaf4" stroke="#68778f" strokeWidth="2" />

        {/* light cone */}
        <path d="M118 120 L250 268 L378 268 Z" fill="#f6d9ad" opacity={isNew ? 0.55 : 0.3 + 0.1 * Math.abs(Math.sin(u * 9))} />

        {/* paper on the base */}
        <rect x={PRINT.x} y={PRINT.y} width={PRINT.w} height={PRINT.h + 16} rx="6" fill="#e3e0d2" />
        <rect x={PRINT.x} y={PRINT.y} width={PRINT.w} height={PRINT.h} rx="6" fill="#fbfaf4" />
        <rect x={PRINT.x + 14} y={PRINT.y + 12} width={PRINT.w - 28} height={PRINT.h - 24} rx="4" fill="#f2efe4" />
        <Barbs x={PRINT.x + 16} y={PRINT.y + 14} w={PRINT.w - 32} h={PRINT.h - 28} count={Math.max(2, textureCount)} tone={tone} seed={7} />
        <rect x={PRINT.x} y={PRINT.y} width={PRINT.w} height={PRINT.h} rx="6" fill="none" stroke="#d7deca" strokeWidth="2" />

        {/* old method: growing stack of test strips */}
        {!isNew && [0, 1, 2, 3, 4, 5].map(i => (
          <rect
            key={i}
            x={30 + i * 3}
            y={214 - i * 9}
            width={86}
            height={54}
            rx="3"
            fill="#fbfaf4"
            stroke="#c9c3b2"
            strokeWidth="1.5"
            opacity={u > (i + 1) / 7 ? 1 : 0.25}
          />
        ))}
        {!isNew && <L x={74} y={306} w={150} size={18} fill="#8c2635" weight={700}>第 {passes} 次试印</L>}

        {/* new method: compensation filter, brush stroke, two filter cards */}
        {filterIn && (
          <g opacity={Math.min(1, (u - 0.3) * 5)}>
            <rect x={PRINT.x - 6} y={PRINT.y - 6} width={PRINT.w + 12} height={PRINT.h + 12} rx="8" fill="#f07e47" opacity="0.16" stroke="#f07e47" strokeWidth="2" />
            <L x={PRINT.x + PRINT.w / 2} y={PRINT.y - 14} w={220} size={18} fill="#8a4415" weight={700}>总补偿滤片</L>
          </g>
        )}
        {brushIn && (
          <g opacity={Math.min(1, (u - 0.5) * 5)}>
            <path d={`M${PRINT.x + 60} ${PRINT.y + 86} Q${PRINT.x + 110} ${PRINT.y + 40} ${PRINT.x + 170} ${PRINT.y + 66}`} stroke="#228d5c" strokeWidth="13" strokeLinecap="round" fill="none" opacity="0.55" />
            <L x={PRINT.x + 118} y={PRINT.y + 108} w={220} size={18} fill="#186245" weight={700}>局部补光 Δr</L>
          </g>
        )}
        {bandIn && (
          <g opacity={Math.min(1, (u - 0.66) * 4)}>
            <rect x={470} y={92} width={56} height={72} rx="6" fill="#27446e" opacity="0.2" stroke="#27446e" strokeWidth="2" />
            <rect x={470} y={176} width={56} height={72} rx="6" fill="#f07e47" opacity="0.26" stroke="#f07e47" strokeWidth="2" />
            <L x={498} y={84} w={150} size={18} fill="#1d3557" weight={700}>低频</L>
            <L x={498} y={262} w={150} size={18} fill="#8a4415" weight={700}>高频</L>
            <L x={498} y={154} w={170} size={17} fill="#68778f">LFIM 门控</L>
          </g>
        )}

        <L x={400} y={36} w={250} size={21} fill="#21324a" weight={700} anchor="middle">
          {isNew ? '一次曝光 + 两道修补' : '一次一次试印'}
        </L>
        <L x={480} y={310} w={380} size={17} fill={isNew ? '#186245' : '#8c2635'} weight={700}>
          {isNew ? '0.078 s · 1 次前向' : '2.0–7.5 s · 50–200 次'}
        </L>
      </svg>
    </div>
  );
}
