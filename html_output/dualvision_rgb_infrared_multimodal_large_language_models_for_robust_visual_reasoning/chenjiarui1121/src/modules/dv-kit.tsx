import React, { useEffect, useState } from 'react';
import type { WidgetProps } from './registry';

// Shared kit for the DualVision tutorial: semantic colours, the paper's result tables,
// the Supp. C.2 degradation parameters, Eq. 2 neighbourhoods and small drawing helpers.

export const C = {
  blue: '#27446e', green: '#228d5c', red: '#c43f52', orange: '#f07e47', purple: '#7c3aed',
  ink: '#21324a', muted: '#68778f', line: '#d7deea', soft: '#f6f8fc', glow: '#fff8e1',
  table: '#e9e1cc', body: '#2b3340', grey: '#9aa5b5', rgb: '#27446e', ir: '#b4541f',
};

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const fmt = (v: number, d = 1) => v.toFixed(d);

// ---------- degradations (Supp. C.2, p.13) ----------
export type DegType = 'dark' | 'blur' | 'fog';
export const TYPES: { id: DegType; zh: string }[] = [
  { id: 'dark', zh: '暗光' }, { id: 'blur', zh: '模糊' }, { id: 'fog', zh: '雾' },
];
export const TYPE_ZH: Record<DegType, string> = { dark: '暗光', blur: '模糊', fog: '雾' };
export const LEVELS = ['原图', '低', '中', '高', '最高'];
/** Index 0 = clean, then low / moderate / high / highest. */
export const PARAMS: Record<DegType, number[]> = {
  blur: [0, 5, 10, 15, 20],          // Gaussian radius
  dark: [1, 0.45, 0.3, 0.2, 0.1],    // brightness factor
  fog: [0, 0.7, 0.85, 0.92, 0.97],   // light-grey layer opacity
};
export function paramText(t: DegType, l: number) {
  const p = PARAMS[t][l];
  if (l === 0) return '未退化';
  return t === 'blur' ? `高斯模糊半径 ${p}` : t === 'dark' ? `亮度 × ${p}` : `浅灰雾层 ${Math.round(p * 100)}%`;
}
/** CSS rendering of one degradation. Blur radius is scaled from a 640-px-wide image (示意). */
export function degradeStyle(t: DegType, l: number, displayW: number) {
  const p = PARAMS[t][l];
  const blur = t === 'blur' ? p * displayW / 640 : 0;
  const bright = t === 'dark' ? p : 1;
  return { filter: `blur(${blur.toFixed(1)}px) brightness(${bright})`, fog: t === 'fog' ? p : 0 };
}

/** A photo with the paper's degradation applied; fog is an alpha blend with light grey. */
export function DegradedPhoto({ src, t, l, w, h, alt }: { src: string; t: DegType; l: number; w: number; h: number; alt: string }) {
  const s = degradeStyle(t, l, w);
  return <div className="dv-photo" style={{ width: w, height: h }}>
    <img src={src} alt={alt} width={w} height={h} style={{ filter: s.filter }} />
    {s.fog > 0 && <span className="dv-fog" style={{ opacity: s.fog }} />}
  </div>;
}

// ---------- results (DV-500 accuracy %, higher is better) ----------
export interface Series { orig: number; blur: number[]; dark: number[]; fog: number[] }
export const series = (s: Series, t: DegType) => [s.orig, ...s[t]];

export const DV: Series = { orig: 88.38, blur: [84.77, 84.37, 82.36, 82.57], dark: [88.38, 87.58, 87.58, 86.57], fog: [87.98, 87.17, 84.97, 80.76] };

/** Table 3 (p.8). group: open = open-source w/o finetuning, closed = commercial, ft = finetuned on DV-204K. */
export interface T3Row extends Series { name: string; group: 'open' | 'closed' | 'ft' | 'ours'; tokens: '2N' | 'N'; params: string }
export const T3: T3Row[] = [
  { name: 'LLaVA 1.5', group: 'open', tokens: '2N', params: '7B', orig: 81.2, blur: [79.0, 76.0, 73.2, 72.6], dark: [74.0, 72.8, 73.2, 71.2], fog: [81.0, 79.2, 78.4, 71.4] },
  { name: 'Qwen2-VL', group: 'open', tokens: '2N', params: '7B', orig: 89.8, blur: [77.8, 73.6, 70.8, 69.4], dark: [89.6, 85.6, 82.6, 78.4], fog: [85.0, 79.4, 75.2, 65.6] },
  { name: 'Qwen2.5-VL', group: 'open', tokens: '2N', params: '7B', orig: 90.2, blur: [75.0, 65.0, 61.0, 60.6], dark: [89.4, 83.8, 80.6, 72.8], fog: [85.8, 78.2, 71.4, 61.2] },
  { name: 'LLaVA-Next Interleave', group: 'open', tokens: '2N', params: '7B', orig: 88.6, blur: [81.4, 78.4, 75.2, 73.6], dark: [86.4, 86.0, 85.6, 81.4], fog: [85.0, 83.8, 79.8, 73.4] },
  { name: 'LLaMA-4 Scout', group: 'open', tokens: '2N', params: '17B', orig: 85.8, blur: [71.6, 62.6, 59.2, 57.6], dark: [79.4, 71.6, 66.4, 56.6], fog: [73.4, 63.6, 58.0, 54.0] },
  { name: 'Claude Opus 4', group: 'closed', tokens: '2N', params: '–', orig: 86.6, blur: [67.0, 60.8, 60.0, 58.8], dark: [83.6, 72.4, 64.6, 57.0], fog: [74.2, 63.8, 59.2, 56.2] },
  { name: 'Claude Sonnet 3.5 v2', group: 'closed', tokens: '2N', params: '–', orig: 87.4, blur: [77.8, 74.8, 70.8, 72.0], dark: [85.4, 78.8, 75.6, 68.0], fog: [80.0, 70.2, 68.4, 64.4] },
  { name: 'LLaVA 1.5（微调）', group: 'ft', tokens: '2N', params: '7B', orig: 87.15, blur: [83.50, 82.13, 81.93, 80.32], dark: [86.35, 85.94, 85.54, 84.94], fog: [85.94, 85.94, 84.74, 78.71] },
  { name: 'DualVision', group: 'ours', tokens: 'N', params: '7B', ...DV },
];
export const TEXT_ONLY = 48.8;

/** Table C (p.12): modalities, LLaVA-1.5-7B backbone. IR-only has one value (no RGB to degrade). */
export const TC = {
  rgb: { orig: 82.52, blur: [79.80, 75.00, 67.40, 63.00], dark: [75.60, 74.80, 75.20, 71.40], fog: [83.80, 82.20, 80.20, 68.60] } as Series,
  ir: 77.76,
  dv: DV,
};
/** Table D (p.12): fusion strategies, same backbone, data and degradation-aware training. */
export const TD: { name: string; s: Series }[] = [
  { name: '逐词元相加', s: { orig: 86.37, blur: [84.97, 83.17, 81.36, 80.56], dark: [85.37, 85.77, 85.37, 84.37], fog: [85.37, 83.57, 83.37, 78.96] } },
  { name: '自适应加权相加', s: { orig: 85.57, blur: [84.97, 83.37, 82.77, 80.56], dark: [85.77, 85.57, 83.77, 83.33], fog: [83.97, 83.97, 82.36, 80.32] } },
  { name: '拼接（2N 词元）', s: { orig: 87.15, blur: [83.50, 82.13, 81.93, 80.32], dark: [86.35, 85.94, 85.54, 84.94], fog: [85.94, 85.94, 84.74, 78.71] } },
  { name: 'DualVision', s: DV },
];
/** Table A (p.12): attention design, all with 3 blocks. */
export const TA: { id: 'global' | 'r1' | 'multi'; name: string; s: Series }[] = [
  { id: 'global', name: '全局交叉注意力', s: { orig: 88.18, blur: [83.94, 81.96, 81.76, 80.96], dark: [87.37, 87.58, 87.58, 85.57], fog: [86.17, 86.37, 84.37, 78.92] } },
  { id: 'r1', name: '固定 r = 1', s: { orig: 88.58, blur: [84.97, 83.37, 83.17, 81.96], dark: [88.78, 87.78, 87.17, 85.97], fog: [87.17, 86.17, 84.17, 80.56] } },
  { id: 'multi', name: '多尺度 r = 1, 2, 3', s: DV },
];
/** Table B (p.12): degradation-aware training. */
export const TB = {
  without: { orig: 88.18, blur: [84.17, 79.56, 76.91, 76.10], dark: [86.97, 85.57, 84.17, 81.76], fog: [86.57, 83.97, 81.76, 75.95] } as Series,
  with: DV,
};
/** Number of the 13 conditions where row i is the maximum (ties count for every tied row). */
export function wins(rows: Series[]) {
  const cols: number[][] = [[...rows.map(r => r.orig)]];
  (['blur', 'dark', 'fog'] as DegType[]).forEach(t => [0, 1, 2, 3].forEach(i => cols.push(rows.map(r => r[t][i]))));
  return rows.map((_, i) => cols.filter(c => c[i] >= Math.max(...c) - 1e-9).length);
}

// ---------- Eq. 2 neighbourhoods on the 24 × 24 token grid (336 / 14) ----------
export const G = 24;
export const N_TOK = G * G; // 576
export function neighbors(cx: number, cy: number, r: number, g = G) {
  const out: [number, number][] = [];
  for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
    if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1e-9) out.push([x, y]);
  }
  return out;
}
/** Σ_u |N_r(u)| over all RGB tokens (edges included). */
export function pairCount(r: number, g = G) {
  if (!isFinite(r)) return g * g * g * g;
  let s = 0;
  for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) s += neighbors(x, y, r, g).length;
  return s;
}
export const fmtInt = (v: number) => v.toLocaleString('en-US');

// ---------- interaction helpers ----------
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return reduced;
}
/** Pointer → SVG user coordinates, correct under the slide's CSS scaling. */
export function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}
/** Deterministic generator so a drawn batch is reproducible. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// ---------- drawings ----------
/** Camera back with its LCD showing the given content. */
export function CameraBack({ kind, children, label }: { kind: 'rgb' | 'ir'; children: React.ReactNode; label: string }) {
  return <div className={`dv-camback dv-camback-${kind}`}>
    <div className="dv-camback-top"><span className="dv-dot" /><b>{label}</b></div>
    <div className="dv-camback-lcd">{children}</div>
  </div>;
}

/** The kit is registered so its file is assembled; it renders a compact legend. */
export function DvKitLegend(_: WidgetProps) {
  return <div className="dv-legend" />;
}

/** SVG label rendered as HTML inside foreignObject (keeps text measurable for the slide audit). */
export function Label({ x, y, children, size = 26, anchor = 'start', fill = C.muted, weight = 400, halo = false }:
  { x: number; y: number; children: React.ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; weight?: number; halo?: boolean }) {
  const s = React.Children.toArray(children).join('');
  const w = Math.ceil([...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 1.02 : 0.66), 0) * size + 10);
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return <foreignObject x={x0} y={y - size * 1.02} width={w} height={size * 1.32} pointerEvents="none">
    <div className={`dv-svglabel${halo ? ' is-halo' : ''}`} style={{ fontSize: size, color: fill, fontWeight: weight, textAlign: anchor === 'middle' ? 'center' : anchor === 'end' ? 'right' : 'left' }}>{children}</div>
  </foreignObject>;
}

// ---------- the nine steps (same order as the meeting explainer) ----------
export const STEPS: { n: string; name: string }[] = [
  { n: '一', name: '模型读图' }, { n: '二', name: '注意力代价' }, { n: '三', name: '两种成像' },
  { n: '四', name: '退化掉分' }, { n: '五', name: '拼接' }, { n: '六', name: '局部交叉注意力' },
  { n: '七', name: '多尺度' }, { n: '八', name: '训练与数据' }, { n: '九', name: 'DV-500 评测' },
];

/** True when accuracy v (two decimals) can be written as k/n for an integer k. */
export function fitsDenom(v: number, n: number) {
  const k = Math.floor(v * n / 100);
  return [k, k + 1].some(c => Math.abs(Math.round(10000 * c / n) / 100 - v) < 0.0051);
}
export const allValues = (s: Series) => [s.orig, ...s.blur, ...s.dark, ...s.fog];

/** Two cameras on one tripod: schematic of an aligned RGB + thermal capture setup. */
export function SensorRig({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return <g transform={`translate(${x} ${y})`} aria-hidden="true">
    <path d="M40 92 L4 190 M40 92 L76 190 M40 92 L40 190" stroke="#5b6675" strokeWidth="6" strokeLinecap="round" />
    <rect x="0" y="0" width="70" height="40" rx="7" fill={C.body} /><circle cx="70" cy="20" r="13" fill="#3d5a80" stroke="#11161d" strokeWidth="4" />
    <rect x="0" y="46" width="70" height="40" rx="7" fill={C.body} /><circle cx="70" cy="66" r="11" fill="#7a3b2e" stroke="#11161d" strokeWidth="4" />
  </g>;
}
