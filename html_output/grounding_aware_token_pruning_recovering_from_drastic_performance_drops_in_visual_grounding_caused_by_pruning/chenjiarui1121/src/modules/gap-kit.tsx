import React, { useEffect, useState } from 'react';
import type { WidgetProps } from './registry';

// Shared kit for the GAP tutorial: one example input image (an audience photo drawn as an
// SVG string so patches can be cut out with CSS backgrounds), a 12 × 12 patch grid standing
// for LLaVA's 24 × 24, pruning scores (Eq. 4–7, illustrative values), position-ID assignment
// (standard renumbering vs GAP, Fig. 3) and the row-major cell an ID corresponds to.

export const IMG = 336;
export const G = 12;
export const N = G * G;
export const CELL = IMG / G;

export type Box = [number, number, number, number];
export type TargetId = 'cap' | 'kid' | 'back';

export const C = {
  blue: '#27446e', green: '#228d5c', red: '#c43f52', orange: '#f07e47', purple: '#7c3aed',
  ink: '#21324a', muted: '#68778f', line: '#d7deea', soft: '#f6f8fc', void: '#3a4352',
};

export const TARGETS: Record<TargetId, { name: string; short: string; box: Box }> = {
  cap: { name: '戴黄帽子的观众', short: '黄帽子观众', box: [88, 116, 138, 194] },
  kid: { name: '抱着爆米花桶的小孩', short: '爆米花小孩', box: [228, 178, 280, 256] },
  back: { name: '最后一排最右边的人', short: '后排最右的人', box: [256, 60, 304, 116] },
};

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const fmt = (v: number, d = 2) => Number(v.toFixed(d)).toString();
export const cellOf = (i: number) => ({ row: Math.floor(i / G), col: i % G });
export const cellBox = (i: number): Box => { const { row, col } = cellOf(i); return [col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL]; };

/** Deterministic pseudo-random generator for reproducible toy scores. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export function iou(a: Box, b: Box): number {
  const ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]));
  const iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const inter = ix * iy;
  const area = (r: Box) => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);
  const union = area(a) + area(b) - inter;
  return union > 0 ? inter / union : 0;
}

// ---------- the cinema photo ----------

interface Person { row: 0 | 1 | 2 | 3; cx: number; shirt: string; skin?: string; hair?: string; cap?: boolean; kid?: boolean; glasses?: boolean }
const ROWS = [
  { head: 78, r: 12, bottom: 118, seats: [56, 112, 168, 224, 280] },
  { head: 140, r: 15, bottom: 196, seats: [57, 113, 169, 225, 281] },
  { head: 206, r: 15, bottom: 258, seats: [28, 84, 140, 196, 252, 308] },
  { head: 278, r: 19, bottom: 336, seats: [70, 182, 294] },
];
const PEOPLE: Person[] = [
  { row: 0, cx: 56, shirt: '#8aa0b8', hair: '#4a3b30' },
  { row: 0, cx: 168, shirt: '#c9a27e', hair: '#2f2a28' },
  { row: 0, cx: 280, shirt: '#5f7d95', hair: '#6b4b32' },
  { row: 1, cx: 113, shirt: '#9db0c8', hair: '#3b2f28', cap: true },
  { row: 1, cx: 225, shirt: '#b08a6e', hair: '#22201f', glasses: true },
  { row: 1, cx: 281, shirt: '#8c7a6b', hair: '#5a4636' },
  { row: 2, cx: 28, shirt: '#a3b4c6', hair: '#3a302a' },
  { row: 2, cx: 140, shirt: '#d0a07a', hair: '#2a2523' },
  { row: 2, cx: 250, shirt: '#7fa7c9', hair: '#6b4a2c', kid: true },
  { row: 2, cx: 308, shirt: '#9a8fb0', hair: '#2f2a28' },
  { row: 3, cx: 70, shirt: '#6f8299', hair: '#3b2f28' },
  { row: 3, cx: 182, shirt: '#b59b82', hair: '#1f1d1c', glasses: true },
  { row: 3, cx: 294, shirt: '#8f9fb0', hair: '#5a4636' },
];

function personSvg(p: Person) {
  const R = ROWS[p.row];
  const r = p.kid ? 12 : R.r;
  const hy = p.kid ? 192 : R.head;
  const skin = p.skin || '#e9c6a5';
  const tw = r * 1.7;
  let s = `<path d="M${p.cx - tw} ${R.bottom} L${p.cx - tw} ${hy + r * 1.55} Q${p.cx - tw} ${hy + r * 0.95} ${p.cx - r * 0.7} ${hy + r * 0.95} L${p.cx + r * 0.7} ${hy + r * 0.95} Q${p.cx + tw} ${hy + r * 0.95} ${p.cx + tw} ${hy + r * 1.55} L${p.cx + tw} ${R.bottom} Z" fill="${p.shirt}"/>`;
  s += `<rect x="${p.cx - r * 0.32}" y="${hy + r * 0.6}" width="${r * 0.64}" height="${r * 0.5}" fill="${skin}"/>`;
  s += `<circle cx="${p.cx}" cy="${hy}" r="${r}" fill="${skin}"/>`;
  s += `<path d="M${p.cx - r} ${hy - 1} Q${p.cx - r} ${hy - r * 1.15} ${p.cx} ${hy - r * 1.05} Q${p.cx + r} ${hy - r * 1.15} ${p.cx + r} ${hy - 1} Q${p.cx + r * 0.5} ${hy - r * 0.55} ${p.cx} ${hy - r * 0.6} Q${p.cx - r * 0.5} ${hy - r * 0.55} ${p.cx - r} ${hy - 1} Z" fill="${p.hair || '#3b2f28'}"/>`;
  s += `<circle cx="${p.cx - r * 0.36}" cy="${hy + r * 0.05}" r="${r * 0.1}" fill="#2b2b2b"/><circle cx="${p.cx + r * 0.36}" cy="${hy + r * 0.05}" r="${r * 0.1}" fill="#2b2b2b"/>`;
  s += `<path d="M${p.cx - r * 0.3} ${hy + r * 0.45} Q${p.cx} ${hy + r * 0.62} ${p.cx + r * 0.3} ${hy + r * 0.45}" stroke="#9b6b55" stroke-width="${r * 0.09}" fill="none"/>`;
  if (p.glasses) s += `<g fill="none" stroke="#2b2b2b" stroke-width="${r * 0.08}"><circle cx="${p.cx - r * 0.36}" cy="${hy + r * 0.05}" r="${r * 0.24}"/><circle cx="${p.cx + r * 0.36}" cy="${hy + r * 0.05}" r="${r * 0.24}"/><path d="M${p.cx - r * 0.12} ${hy} L${p.cx + r * 0.12} ${hy}"/></g>`;
  if (p.cap) s += `<path d="M${p.cx - r * 1.05} ${hy - r * 0.35} Q${p.cx - r} ${hy - r * 1.55} ${p.cx} ${hy - r * 1.5} Q${p.cx + r} ${hy - r * 1.55} ${p.cx + r * 1.05} ${hy - r * 0.35} Z" fill="#e8b830"/><path d="M${p.cx - r * 1.05} ${hy - r * 0.38} L${p.cx + r * 1.6} ${hy - r * 0.42} L${p.cx + r * 1.05} ${hy - r * 0.2} Z" fill="#c99a1c"/><circle cx="${p.cx}" cy="${hy - r * 1.48}" r="${r * 0.14}" fill="#c99a1c"/>`;
  if (p.kid) {
    const bx = p.cx + 12, by = 214;
    s += `<path d="M${bx} ${by} L${bx + 18} ${by} L${bx + 15} ${by + 28} L${bx + 3} ${by + 28} Z" fill="#fbf6ea" stroke="#c9a46a" stroke-width="1"/>`;
    s += `<path d="M${bx + 4.5} ${by} L${bx + 5.5} ${by + 28} M${bx + 9} ${by} L${bx + 9} ${by + 28} M${bx + 13.5} ${by} L${bx + 12.5} ${by + 28}" stroke="#d9a441" stroke-width="2"/>`;
    s += `<g fill="#fff3c4" stroke="#e2c27a" stroke-width=".8"><circle cx="${bx + 4}" cy="${by - 2}" r="3.4"/><circle cx="${bx + 9}" cy="${by - 4}" r="3.6"/><circle cx="${bx + 14}" cy="${by - 2}" r="3.4"/></g>`;
    s += `<path d="M${p.cx - 8} ${by + 18} Q${bx} ${by + 22} ${bx + 4} ${by + 14}" stroke="${skin}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}

function theaterSvg() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${IMG} ${IMG}" width="${IMG * 2}" height="${IMG * 2}">`;
  s += `<rect width="${IMG}" height="${IMG}" fill="#cfd5de"/>`;
  s += `<rect width="${IMG}" height="60" fill="#e6e9ee"/><rect y="56" width="${IMG}" height="4" fill="#b9c1cc"/>`;
  s += `<rect x="140" y="14" width="56" height="22" rx="3" fill="#aeb8c6"/><rect x="146" y="19" width="44" height="12" rx="2" fill="#f4e6b8"/>`;
  [30, 88, 248, 306].forEach(x => { s += `<circle cx="${x}" cy="20" r="6" fill="#f3d9a4"/><circle cx="${x}" cy="20" r="11" fill="#f3d9a4" opacity=".35"/>`; });
  s += `<path d="M0 0 L22 0 Q14 30 22 60 L0 60 Z" fill="#9aa6b6"/><path d="M${IMG} 0 L${IMG - 22} 0 Q${IMG - 14} 30 ${IMG - 22} 60 L${IMG} 60 Z" fill="#9aa6b6"/>`;
  ROWS.forEach((R, i) => {
    const top = i === 0 ? 60 : ROWS[i - 1].bottom - 4;
    s += `<rect y="${top}" width="${IMG}" height="${R.bottom - top}" fill="${i % 2 ? '#d3d9e1' : '#cbd2db'}"/>`;
    const w = i === 3 ? 88 : 46;
    R.seats.forEach(x => { s += `<rect x="${x - w / 2}" y="${R.head - R.r * 0.7}" width="${w}" height="${R.bottom - R.head + R.r * 0.7}" rx="${w * 0.22}" fill="#7d8aa0"/><rect x="${x - w / 2 + 4}" y="${R.head - R.r * 0.7 + 4}" width="${w - 8}" height="6" rx="3" fill="#95a1b5"/>`; });
    PEOPLE.filter(p => p.row === i).forEach(p => { s += personSvg(p); });
  });
  return s + '</svg>';
}

export const THEATER_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(theaterSvg())}`;

/** Fraction of each grid cell covered by a box. */
export function coverage(box: Box) {
  return Array.from({ length: N }, (_, i) => {
    const c = cellBox(i);
    const ix = Math.max(0, Math.min(c[2], box[2]) - Math.max(c[0], box[0]));
    const iy = Math.max(0, Math.min(c[3], box[3]) - Math.max(c[1], box[1]));
    return (ix * iy) / (CELL * CELL);
  });
}

/** Toy target cells: grid cells covered at least 25 % by the ground-truth box. */
export const TARGET_CELLS: Record<TargetId, number[]> = Object.fromEntries(
  (Object.keys(TARGETS) as TargetId[]).map(t => [t, coverage(TARGETS[t].box).flatMap((v, i) => (v >= 0.25 ? [i] : []))]),
) as Record<TargetId, number[]>;

// ---------- pruning scores (toy values for Eq. 4–7) ----------

export type Method = 'cls' | 'text' | 'random' | 'spatial';
export const METHOD_ZH: Record<Method, string> = { cls: 'CLS-视觉', text: '文本-视觉', random: '随机', spatial: '空间' };

const PERSON_BOXES: Box[] = PEOPLE.map(p => {
  const R = ROWS[p.row]; const r = p.kid ? 12 : R.r; const hy = p.kid ? 192 : R.head;
  return [p.cx - r * 1.7, hy - r * 1.2, p.cx + r * 1.7 + (p.kid ? 12 : 0), R.bottom] as Box;
});
const personCover = (() => {
  const acc = new Array(N).fill(0);
  PERSON_BOXES.forEach(b => coverage(b).forEach((v, i) => { acc[i] = Math.min(1, acc[i] + v); }));
  return acc;
})();
const noise = (() => { const r = rng(7); return Array.from({ length: N }, () => r()); })();
const randomScores = (() => { const r = rng(2025); return Array.from({ length: N }, () => r()); })();

export function scores(method: Method, target: TargetId = 'cap'): number[] {
  if (method === 'random') return randomScores;
  if (method === 'spatial') return Array.from({ length: N }, (_, i) => 1 - i / N);
  const cls = personCover.map((v, i) => 0.12 + 0.7 * v + 0.28 * noise[i] - (cellOf(i).row < 2 ? 0.08 : 0));
  if (method === 'cls') return cls;
  const tc = coverage(TARGETS[target].box);
  return cls.map((v, i) => v + 0.9 * tc[i]);
}

export const keepCount = (r: number) => clamp(Math.round(N * r), 1, N);

/** Kept original indices in the order the pruning method outputs them (topk = descending score). */
export function pruneKeep(method: Method, r: number, target: TargetId = 'cap'): number[] {
  const k = keepCount(r);
  if (method === 'spatial') return Array.from({ length: k }, (_, n) => Math.floor((n * N) / k));
  const s = scores(method, target);
  return Array.from({ length: N }, (_, i) => i).sort((a, b) => s[b] - s[a] || a - b).slice(0, k);
}

// ---------- position IDs ----------

export interface Tok { orig: number; id: number }
export type IdMode = 'compact' | 'gap';

/**
 * Assign visual position IDs (relative to the first visual token).
 * compact: IDs 0…k−1 in feed order (standard pruning, Fig. 3b);
 * gap: each kept token keeps its pre-pruning ID (Fig. 3c).
 * scoreOrder feeds tokens in topk order (permuted misalignment); otherwise ascending.
 */
export function assignIds(kept: number[], mode: IdMode, scoreOrder = false): Tok[] {
  const feed = scoreOrder ? kept.slice() : kept.slice().sort((a, b) => a - b);
  return feed.map((orig, j) => ({ orig, id: mode === 'gap' ? orig : j }));
}

/** The grid cell a position ID corresponds to under the pre-pruning row-major numbering. */
export const decodeCell = (id: number) => cellOf(((id % N) + N) % N);

/** Tokens whose position ID differs from their pre-pruning ID, and their mean shift in grid cells. */
export function misplaced(toks: Tok[]) {
  const moved = toks.filter(t => t.id !== t.orig);
  const dist = moved.reduce((sum, t) => { const a = cellOf(t.orig), b = decodeCell(t.id); return sum + Math.hypot(a.row - b.row, a.col - b.col); }, 0);
  return { count: moved.length, meanCells: moved.length ? dist / moved.length : 0 };
}

// ---------- RoPE (standard formula; background knowledge, not part of the paper) ----------

/** Head dimension of LLaMA/Vicuna-7B attention heads and the RoPE base. */
export const ROPE_D = 128;
export const ROPE_BASE = 10000;
export const ropeTheta = (i: number) => Math.pow(ROPE_BASE, (-2 * i) / ROPE_D);
/**
 * Normalised attention logit for two tokens whose query/key pairs are all (1, 0):
 * <R(m·θ)q, R(n·θ)k> = Σ_i cos((n − m)·θ_i), divided by d/2 so that Δ = 0 gives 1.
 */
export const ropeScore = (delta: number) => {
  let s = 0;
  for (let i = 0; i < ROPE_D / 2; i++) s += Math.cos(delta * ropeTheta(i));
  return s / (ROPE_D / 2);
};
export const deg = (rad: number) => ((((rad * 180) / Math.PI) % 360) + 360) % 360;

// ---------- drawing ----------

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** Map a pointer event to SVG user coordinates (accounts for the slide's CSS scaling). */
export function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

/** The full photo at `size` CSS px, with an SVG overlay in 336-unit image coordinates. */
export function Photo({ size, children, label, overlayProps, dim = 0 }: {
  size: number; children?: React.ReactNode; label: string; dim?: number;
  overlayProps?: React.SVGProps<SVGSVGElement> & { ref?: React.Ref<SVGSVGElement> };
}) {
  return <div className="gap-photo" style={{ width: size, height: size }}>
    <img src={THEATER_URI} alt="" width={size} height={size} draggable={false} style={{ opacity: 1 - dim }} />
    <svg viewBox={`0 0 ${IMG} ${IMG}`} width={size} height={size} role="img" aria-label={label} {...overlayProps}>{children}</svg>
  </div>;
}

/**
 * The model's view: every kept patch drawn at the cell its position ID decodes to.
 * `from` (0–1) interpolates from the true cell to the decoded cell for animation.
 */
export function Mosaic({ toks, size, children, label, from = 1, highlight }: {
  toks: Tok[]; size: number; children?: React.ReactNode; label: string; from?: number; highlight?: Set<number>;
}) {
  const cp = size / G;
  const vars = { width: size, height: size, '--gap-img': `url("${THEATER_URI}")`, backgroundSize: undefined } as React.CSSProperties;
  return <div className="gap-photo gap-mosaic" style={vars}>
    {toks.map(t => {
      const o = cellOf(t.orig), d = decodeCell(t.id);
      const x = (o.col + (d.col - o.col) * from) * cp, y = (o.row + (d.row - o.row) * from) * cp;
      return <span key={t.orig} className={highlight?.has(t.orig) ? 'is-hi' : ''} style={{
        left: x, top: y, width: cp, height: cp, backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${-o.col * cp}px ${-o.row * cp}px`,
      }} />;
    })}
    <svg viewBox={`0 0 ${IMG} ${IMG}`} width={size} height={size} role="img" aria-label={label}>{children}</svg>
  </div>;
}

export function GridLines({ n = G, color = 'rgba(255,255,255,.75)', width = 0.8 }: { n?: number; color?: string; width?: number }) {
  const step = IMG / n;
  return <g aria-hidden="true" stroke={color} strokeWidth={width}>
    {Array.from({ length: n - 1 }, (_, i) => <React.Fragment key={i}>
      <line x1={(i + 1) * step} x2={(i + 1) * step} y1={0} y2={IMG} />
      <line y1={(i + 1) * step} y2={(i + 1) * step} x1={0} x2={IMG} />
    </React.Fragment>)}
  </g>;
}

/** Vacated seats: dark cells with a small cross. */
export function PrunedCells({ cells, opacity = 0.78 }: { cells: Iterable<number>; opacity?: number }) {
  return <g aria-hidden="true">{[...cells].map(i => {
    const [x0, y0] = cellBox(i);
    return <g key={i}><rect x={x0} y={y0} width={CELL} height={CELL} fill={C.void} opacity={opacity} />
      <path d={`M${x0 + 9} ${y0 + 9} L${x0 + CELL - 9} ${y0 + CELL - 9} M${x0 + CELL - 9} ${y0 + 9} L${x0 + 9} ${y0 + CELL - 9}`} stroke="#8c96a6" strokeWidth="1.6" /></g>;
  })}</g>;
}

export function BoxRect({ box, color, width = 3, dashed = false }: { box: Box; color: string; width?: number; dashed?: boolean }) {
  return <rect x={box[0]} y={box[1]} width={box[2] - box[0]} height={box[3] - box[1]} fill="none" stroke={color}
    strokeWidth={width} strokeDasharray={dashed ? '7 5' : undefined} rx="2" />;
}

/** HTML ticket stub carrying a position ID. */
export function Ticket({ children, tone = 'blue', big = false }: { children: React.ReactNode; tone?: 'blue' | 'green' | 'red' | 'orange' | 'muted'; big?: boolean }) {
  return <span className={`gap-ticket is-${tone}${big ? ' is-big' : ''}`}>{children}</span>;
}

/**
 * ID ruler: top axis = original IDs (seat numbers), bottom axis = assigned IDs.
 * One line per kept token; slanted lines are tokens whose number changed.
 */
export function IdRuler({ toks, width, height = 150, hot, label }: { toks: Tok[]; width: number; height?: number; hot?: Set<number>; label: string }) {
  const pad = 14, x = (v: number) => pad + (v / (N - 1)) * (width - 2 * pad);
  const yTop = 40, yBot = height - 40;
  const ticks = [0, 36, 72, 108, 143];
  const anchor = (v: number): Lab['a'] => (v === 0 ? 'start' : v === N - 1 ? 'end' : 'middle');
  return <Chart w={width} h={height} label={label} labels={[
    ...ticks.map(v => ({ x: x(v) - (v === 0 ? 6 : v === N - 1 ? -6 : 0), y: yTop - 12, t: v, a: anchor(v) })),
    ...ticks.map(v => ({ x: x(v) - (v === 0 ? 6 : v === N - 1 ? -6 : 0), y: yBot + 34, t: v, a: anchor(v) })),
  ]}>
    <line x1={pad} x2={width - pad} y1={yTop} y2={yTop} stroke={C.line} strokeWidth="6" strokeLinecap="round" />
    <line x1={pad} x2={width - pad} y1={yBot} y2={yBot} stroke={C.line} strokeWidth="6" strokeLinecap="round" />
    {toks.map(t => {
      const moved = t.id !== t.orig;
      const isHot = hot?.has(t.orig);
      return <line key={t.orig} x1={x(t.orig)} x2={x(clamp(t.id, 0, N - 1))} y1={yTop + 4} y2={yBot - 4}
        stroke={isHot ? C.orange : moved ? C.red : C.green} strokeOpacity={isHot ? 1 : 0.45} strokeWidth={isHot ? 3 : 1.4} />;
    })}
  </Chart>;
}

/** A chart label placed in HTML over an SVG drawn 1:1 in CSS px (y = text baseline). */
export interface Lab { x: number; y: number; t: React.ReactNode; a?: 'start' | 'middle' | 'end'; c?: string; b?: boolean }

export function Chart({ w, h, label, labels, children }: { w: number; h: number; label: string; labels: Lab[]; children: React.ReactNode }) {
  return <div className="gap-chart" style={{ width: w, height: h }}>
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label}>{children}</svg>
    <div className="gap-labels" aria-hidden="true">{labels.map((l, i) => <span key={i} style={{
      left: l.x, top: l.y, color: l.c ?? C.muted, fontWeight: l.b ? 800 : undefined,
      transform: `translate(${l.a === 'end' ? '-100%' : l.a === 'middle' ? '-50%' : '0'}, -80%)`,
    }}>{l.t}</span>)}</div>
  </div>;
}

/** Small illustration of the main experimental setting: CLS-visual scores, 50 % of patches kept. */
export function PrunedThumb({ size, r = 0.5 }: { size: number; r?: number }) {
  const kept = new Set(pruneKeep('cls', r));
  return <Photo size={size} label={`CLS-视觉打分保留 ${Math.round(r * 100)}% 图块`}>
    <PrunedCells cells={Array.from({ length: N }, (_, i) => i).filter(i => !kept.has(i))} />
  </Photo>;
}

/** Registered so the assembler copies this kit; renders the photo legend if ever mounted. */
export function GapKitLegend(_: WidgetProps) {
  return <div className="gap-page"><Photo size={480} label="放映厅观众照" /></div>;
}
