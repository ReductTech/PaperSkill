import React from 'react';

/* Shared kit for the GETok tutorial.
   Recurring scene: the paper's Fig. 1 example "a bird carrying a worm", redrawn as SVG.
   Image coordinates live in a 1000 × 1000 square. The on-slide grid is 16 × 16 for readability;
   the paper uses 32 × 32 (stated on the grid page and in the notes). */

export const C = {
  ink: '#21324a', muted: '#68778f', line: '#d7deea',
  blue: '#27446e', green: '#228d5c', red: '#c43f52', orange: '#d97706', purple: '#6b4fbb',
};
export const N = 16;
export const CELL = 1000 / N;

type Pt = [number, number];
interface Shape { kind: 'ellipse' | 'poly'; cx?: number; cy?: number; rx?: number; ry?: number; pts?: Pt[] }

/** Parts of the bird. Each part plays the role of one "SAM proposal" in the greedy conversion page. */
export const PARTS: { id: string; zh: string; shape: Shape; seed: Pt; inBird: boolean }[] = [
  { id: 'body', zh: '身体', shape: { kind: 'ellipse', cx: 470, cy: 480, rx: 180, ry: 112 }, seed: [470, 490], inBird: true },
  { id: 'head', zh: '头', shape: { kind: 'ellipse', cx: 655, cy: 360, rx: 74, ry: 70 }, seed: [655, 360], inBird: true },
  { id: 'tail', zh: '尾巴', shape: { kind: 'poly', pts: [[320, 450], [150, 385], [165, 455], [300, 520]] }, seed: [230, 450], inBird: true },
  { id: 'wing', zh: '翅膀', shape: { kind: 'poly', pts: [[360, 420], [560, 400], [520, 520], [380, 500]] }, seed: [460, 450], inBird: true },
  { id: 'beak', zh: '嘴', shape: { kind: 'poly', pts: [[720, 345], [800, 370], [722, 385]] }, seed: [745, 365], inBird: true },
  { id: 'worm', zh: '虫子', shape: { kind: 'poly', pts: [[790, 372], [812, 372], [830, 470], [810, 470]] }, seed: [812, 420], inBird: false },
  { id: 'branch', zh: '树枝', shape: { kind: 'poly', pts: [[60, 640], [940, 600], [940, 630], [60, 672]] }, seed: [500, 638], inBird: false },
];

const inPoly = (x: number, y: number, pts: Pt[]) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
export const inShape = (s: Shape, x: number, y: number) =>
  s.kind === 'ellipse' ? ((x - s.cx!) / s.rx!) ** 2 + ((y - s.cy!) / s.ry!) ** 2 <= 1 : inPoly(x, y, s.pts!);
export const inBird = (x: number, y: number) => PARTS.some(p => p.inBird && inShape(p.shape, x, y));

/** IoU between the bird mask and the union of chosen parts, on a 100 × 100 raster. */
export function iouWithBird(partIds: string[]) {
  let inter = 0, uni = 0;
  for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) {
    const x = j * 10 + 5, y = i * 10 + 5;
    const g = inBird(x, y);
    const p = PARTS.some(pp => partIds.includes(pp.id) && inShape(pp.shape, x, y));
    if (g && p) inter++;
    if (g || p) uni++;
  }
  return uni ? inter / uni : 0;
}

export const cellOf = (x: number, y: number): Pt => [Math.min(N - 1, Math.floor(y / CELL)), Math.min(N - 1, Math.floor(x / CELL))];
export const cellCenter = (r: number, c: number): Pt => [c * CELL + CELL / 2, r * CELL + CELL / 2];

const shapeEl = (s: Shape, props: React.SVGProps<SVGElement>) => s.kind === 'ellipse'
  ? <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...(props as React.SVGProps<SVGEllipseElement>)} />
  : <polygon points={s.pts!.map(p => p.join(',')).join(' ')} {...(props as React.SVGProps<SVGPolygonElement>)} />;

/** The bird scene with optional grid and highlighted parts. */
export function Bird({ size = 520, grid = false, highlight = [], children, label, onCell }:
  { size?: number; grid?: boolean; highlight?: string[]; children?: React.ReactNode; label: string; onCell?: (r: number, c: number) => void }) {
  return <svg className="ld-scene" viewBox="0 0 1000 1000" width={size} height={size} role="img" aria-label={label}
    onClick={onCell ? e => {
      const b = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
      const x = ((e.clientX - b.left) / b.width) * 1000, y = ((e.clientY - b.top) / b.height) * 1000;
      const [r, c] = cellOf(x, y); onCell(r, c);
    } : undefined} style={onCell ? { cursor: 'pointer' } : undefined}>
    <rect width="1000" height="1000" fill="#eaf3fb" />
    <circle cx="860" cy="140" r="70" fill="#fde7a8" />
    <path d="M0 760 Q 300 700 600 760 T 1000 740 V1000 H0z" fill="#d7ead2" />
    {PARTS.filter(p => p.id === 'branch').map(p => shapeEl(p.shape, { key: p.id, fill: '#8a5a3b' }))}
    <path d="M300 650 q 40 -60 90 -30" stroke="#5f8f4e" strokeWidth="18" fill="none" />
    {PARTS.filter(p => p.id === 'worm').map(p => shapeEl(p.shape, { key: p.id, fill: '#e58fa1' }))}
    {PARTS.filter(p => p.inBird && p.id !== 'wing' && p.id !== 'beak').map(p => shapeEl(p.shape, { key: p.id, fill: '#4f86c6' }))}
    {PARTS.filter(p => p.id === 'wing').map(p => shapeEl(p.shape, { key: p.id, fill: '#3a6aa4' }))}
    {PARTS.filter(p => p.id === 'beak').map(p => shapeEl(p.shape, { key: p.id, fill: '#f2a93b' }))}
    <circle cx="675" cy="345" r="11" fill="#fff" /><circle cx="678" cy="345" r="6" fill="#1d2433" />
    <line x1="430" y1="590" x2="420" y2="625" stroke="#d98a2b" strokeWidth="10" />
    <line x1="510" y1="590" x2="515" y2="620" stroke="#d98a2b" strokeWidth="10" />
    {PARTS.filter(p => highlight.includes(p.id)).map(p => shapeEl(p.shape, { key: 'h' + p.id, fill: 'rgba(34,141,92,.35)', stroke: C.green, strokeWidth: 6 }))}
    {grid && Array.from({ length: N + 1 }, (_, i) => <g key={i} stroke="rgba(33,50,74,.22)" strokeWidth="2">
      <line x1={i * CELL} y1="0" x2={i * CELL} y2="1000" /><line x1="0" y1={i * CELL} x2="1000" y2={i * CELL} />
    </g>)}
    {children}
  </svg>;
}

export function Dot({ x, y, color = C.red, r = 16 }: { x: number; y: number; color?: string; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth="4" />;
}

export function Chips<T extends string>({ options, value, onChange, label }:
  { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return <div className="ld-row ld-wrap" role="group" aria-label={label}>
    {options.map(o => <button key={o.id} className={`ld-chip ${value === o.id ? 'is-on' : ''}`} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}
  </div>;
}

export interface BarRow { label: string; v: number; color?: string; strong?: boolean }
export function Bars({ rows, max, min = 0, width = 640, rowH = 46, labelW = 230, unit = '', label, digits = 1 }:
  { rows: BarRow[]; max: number; min?: number; width?: number; rowH?: number; labelW?: number; unit?: string; label: string; digits?: number }) {
  const H = rows.length * rowH + 8;
  const x = (v: number) => labelW + ((v - min) / (max - min)) * (width - labelW - 100);
  return <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} role="img" aria-label={label}>
    {rows.map((r, i) => <g key={r.label + i}>
      <text x={labelW - 12} y={i * rowH + rowH * 0.64} fontSize="24" textAnchor="end" fill={C.ink} fontWeight={r.strong ? 800 : 400}>{r.label}</text>
      <rect className="ld-bar" x={labelW} y={i * rowH + rowH * 0.18} width={Math.max(2, x(r.v) - labelW)} height={rowH * 0.62} rx="5" fill={r.color || '#8e9ab0'} />
      <text x={x(r.v) + 10} y={i * rowH + rowH * 0.64} fontSize="24" fill={r.color || C.ink} fontWeight="800">{r.v.toFixed(digits)}{unit}</text>
    </g>)}
  </svg>;
}

export const Tok = ({ children, tone = 'blue' }: { children: React.ReactNode; tone?: 'blue' | 'green' | 'red' | 'orange' | 'muted' }) =>
  <span className="ld-code" style={{ color: tone === 'muted' ? C.muted : C[tone], background: tone === 'muted' ? '#eef1f5' : undefined }}>{children}</span>;
