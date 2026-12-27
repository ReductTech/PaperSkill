import React from 'react';
import type { Pt } from './rota-kit';

/* 新芽导读版共用图元：统一颜色、面板、文字、箭头，SVG 页面全部复用。 */
export const G = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d8cfc0',
  bg: '#fffdf7',
  wall: '#efe6d6',
  wallDeep: '#e2d5c0',
  shadow: '#27446e',
  target: '#f07e47',
  hit: '#228d5c',
  miss: '#c43f52',
  aux: '#7c3aed',
  lamp: '#f0d9b5',
};

export function poly(pts: Pt[], cx: number, cy: number, s: number) {
  return pts.map((p) => `${(cx + p.x * s).toFixed(1)},${(cy + p.y * s).toFixed(1)}`).join(' ');
}

type TextProps = {
  x: number; y: number; size?: number; color?: string; weight?: number;
  anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode;
};

export const Tx: React.FC<TextProps> = ({ x, y, size = 24, color = G.ink, weight = 400, anchor = 'start', opacity, children }) => (
  <text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={anchor} opacity={opacity}>{children}</text>
);

export const Panel: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; stroke?: string; r?: number }> =
  ({ x, y, w, h, fill = G.bg, stroke = G.line, r = 16 }) => (
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={2} />
  );

/** 小胶囊标签：圆角矩形 + 居中文字。 */
export const Chip: React.FC<{
  x: number; y: number; w: number; h?: number; label: string; size?: number;
  fill?: string; color?: string; stroke?: string; weight?: number;
}> = ({ x, y, w, h = 46, label, size = 24, fill = 'transparent', color = G.ink, stroke = G.line, weight = 600 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={2} />
    <Tx x={x + w / 2} y={y + h / 2 + size * 0.36} size={size} color={color} weight={weight} anchor="middle">{label}</Tx>
  </g>
);

/** 水平箭头，从 (x1,y) 到 (x2,y)。 */
export const Arrow: React.FC<{ x1: number; y: number; x2: number; color?: string; width?: number }> =
  ({ x1, y, x2, color = G.muted, width = 3 }) => {
    const dir = x2 > x1 ? 1 : -1;
    const head = 12;
    return (
      <g>
        <line x1={x1} y1={y} x2={x2 - dir * head} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round" />
        <polygon points={`${x2},${y} ${x2 - dir * head},${y - 7} ${x2 - dir * head},${y + 7}`} fill={color} />
      </g>
    );
  };

/** 房间：墙面 + 地面 + 台灯，和旧版同一套视觉语言。 */
export const Room: React.FC<{ x: number; y: number; w: number; h: number; lampX?: number }> =
  ({ x, y, w, h, lampX }) => {
    const floorY = y + h * 0.74;
    const lx = x + (lampX ?? w * 0.12);
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} rx={12} fill={G.wall} />
        <rect x={x} y={floorY} width={w} height={y + h - floorY} fill={G.wallDeep} />
        <line x1={x} y1={floorY} x2={x + w} y2={floorY} stroke={G.line} strokeWidth={2} />
        <rect x={lx - 2} y={y + 18} width={4} height={floorY - y - 24} fill={G.ink} />
        <polygon points={`${lx - 34},${y + 26} ${lx + 34},${y + 26} ${lx + 18},${y + 6} ${lx - 18},${y + 6}`} fill={G.lamp} />
      </g>
    );
  };

/** 目标轮廓：橙色虚线多边形。 */
export const TargetPoly: React.FC<{ pts: Pt[]; cx: number; cy: number; s: number }> = ({ pts, cx, cy, s }) => (
  <polygon points={poly(pts, cx, cy, s)} fill="none" stroke={G.target} strokeWidth={3} strokeDasharray="9 7" strokeLinejoin="round" />
);

/** 实心影子多边形。 */
export const ShadowPoly: React.FC<{ pts: Pt[]; cx: number; cy: number; s: number; mode?: 'blue' | 'green' | 'miss' }> =
  ({ pts, cx, cy, s, mode = 'blue' }) => {
    const fill = mode === 'green' ? 'rgba(34,141,92,0.42)' : mode === 'miss' ? 'rgba(196,63,82,0.34)' : 'rgba(39,68,110,0.38)';
    const stroke = mode === 'green' ? G.hit : mode === 'miss' ? G.miss : G.shadow;
    return <polygon points={poly(pts, cx, cy, s)} fill={fill} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" />;
  };
