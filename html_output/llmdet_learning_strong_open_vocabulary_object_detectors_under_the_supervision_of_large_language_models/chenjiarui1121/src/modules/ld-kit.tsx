import React from 'react';

/* Shared drawing kit for the LLMDet tutorial.
   The recurring scene is the kitchen photo of the paper's Fig. 2 ("A young man and mother in the
   kitchen washing and drying the dishes."), redrawn as a simple SVG illustration.
   All coordinates are in a 1000 × 680 viewBox. */

export const C = {
  ink: '#21324a', muted: '#68778f', line: '#d7deea',
  blue: 'var(--blue)', green: 'var(--green)', red: 'var(--red)', orange: 'var(--orange)', purple: 'var(--purple)',
  blueHex: '#27446e', greenHex: '#228d5c', redHex: '#c43f52', orangeHex: '#d97706', purpleHex: '#6b4fbb',
};

export type ObjId = 'man' | 'mother' | 'dishes' | 'sink' | 'shelf' | 'pot' | 'jars' | 'faucet' | 'soap' | 'cabinet' | 'wall';
export interface Obj { id: ObjId; zh: string; en: string; box: [number, number, number, number]; rare?: boolean }

export const OBJS: Obj[] = [
  { id: 'man', zh: '年轻男子', en: 'young man', box: [130, 150, 340, 650] },
  { id: 'mother', zh: '母亲', en: 'mother', box: [600, 160, 800, 650] },
  { id: 'dishes', zh: '玻璃碗', en: 'glass bowl', box: [668, 318, 752, 382] },
  { id: 'sink', zh: '水槽', en: 'sink', box: [560, 428, 905, 500] },
  { id: 'shelf', zh: '木搁架', en: 'wooden shelf', box: [60, 96, 440, 132] },
  { id: 'pot', zh: '锅', en: 'pot', box: [100, 36, 205, 98] },
  { id: 'jars', zh: '罐子', en: 'jars', box: [250, 50, 360, 98] },
  { id: 'faucet', zh: '水龙头', en: 'faucet', box: [770, 352, 820, 430], rare: true },
  { id: 'soap', zh: '洗洁精瓶', en: 'dish soap bottle', box: [858, 372, 900, 436], rare: true },
  { id: 'cabinet', zh: '木橱柜', en: 'wooden cabinet', box: [540, 500, 990, 680] },
  { id: 'wall', zh: '砖墙', en: 'brick wall', box: [0, 140, 470, 520], rare: true },
];
export const OBJ = Object.fromEntries(OBJS.map(o => [o.id, o])) as Record<ObjId, Obj>;

export interface BoxMark { id: ObjId; color?: string; label?: string; dashed?: boolean; width?: number }

/** The kitchen illustration with optional boxes drawn on top. */
export function Kitchen({ width = 600, boxes = [], dim = false, label, children, onPick }:
  { width?: number; boxes?: BoxMark[]; dim?: boolean; label: string; children?: React.ReactNode; onPick?: (id: ObjId) => void }) {
  const h = (width * 680) / 1000;
  return <svg className="ld-scene" viewBox="0 0 1000 680" width={width} height={h} role="img" aria-label={label}>
    {/* wall + bricks */}
    <rect x="0" y="0" width="1000" height="680" fill="#f3ead9" />
    <rect x="0" y="140" width="470" height="380" fill="#c98b6b" />
    {Array.from({ length: 10 }, (_, r) => Array.from({ length: 6 }, (_, c) =>
      <rect key={`${r}-${c}`} x={(r % 2 ? -40 : 0) + c * 84 + 2} y={142 + r * 38} width="80" height="34" fill="#b8775a" opacity=".55" />))}
    {/* shelf, pot, jars */}
    <rect x="60" y="96" width="380" height="36" rx="4" fill="#9b6b3f" />
    <path d="M110 98 h85 v-44 q0 -12 -12 -12 h-61 q-12 0 -12 12 z" fill="#5d6673" />
    <rect x="96" y="44" width="113" height="10" rx="5" fill="#46505c" />
    <rect x="255" y="56" width="42" height="42" rx="6" fill="#e9d8a6" stroke="#b9a46b" strokeWidth="3" />
    <rect x="310" y="64" width="44" height="34" rx="6" fill="#cfe0d4" stroke="#8aa595" strokeWidth="3" />
    {/* cabinets + counter + tiles */}
    <rect x="540" y="330" width="460" height="100" fill="#eef1f3" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${548 + i * 42} 338 l18 18 l-18 18 l-18 -18 z`} fill="#c9d6dc" />)}
    <rect x="540" y="428" width="460" height="74" fill="#2f3339" />
    <rect x="600" y="440" width="260" height="46" rx="10" fill="#9aa5b1" />
    <rect x="540" y="500" width="460" height="180" fill="#e2c79f" />
    <line x1="765" y1="500" x2="765" y2="680" stroke="#c4a679" strokeWidth="4" />
    <rect x="740" y="560" width="10" height="44" rx="4" fill="#7b8794" />
    <rect x="780" y="560" width="10" height="44" rx="4" fill="#7b8794" />
    {/* faucet + soap */}
    <path d="M790 430 v-60 q0 -16 -16 -16 h-6" stroke="#8c96a3" strokeWidth="12" fill="none" strokeLinecap="round" />
    <rect x="862" y="384" width="34" height="50" rx="8" fill="#6fbf8f" />
    <rect x="872" y="372" width="14" height="14" rx="3" fill="#3d7a57" />
    {/* young man (plaid shirt) */}
    <circle cx="235" cy="205" r="48" fill="#f1c9a5" />
    <path d="M190 190 q45 -55 92 0 q-10 -40 -46 -42 q-36 2 -46 42z" fill="#e8d6a2" />
    <rect x="160" y="255" width="150" height="250" rx="40" fill="#c0392b" />
    {[0, 1, 2, 3, 4].map(i => <line key={`v${i}`} x1={180 + i * 28} y1="262" x2={180 + i * 28} y2="500" stroke="#2c5aa0" strokeWidth="6" opacity=".8" />)}
    {[0, 1, 2, 3, 4, 5, 6].map(i => <line key={`h${i}`} x1="164" y1={280 + i * 32} x2="306" y2={280 + i * 32} stroke="#fff" strokeWidth="4" opacity=".7" />)}
    <rect x="175" y="500" width="50" height="150" rx="18" fill="#3c4a63" />
    <rect x="245" y="500" width="50" height="150" rx="18" fill="#3c4a63" />
    {/* mother (dark blue t-shirt), holding a bowl */}
    <circle cx="700" cy="215" r="46" fill="#f1c9a5" />
    <path d="M656 205 q44 -60 90 0 q-8 -42 -45 -44 q-37 2 -45 44z" fill="#e8d6a2" />
    <rect x="628" y="262" width="144" height="200" rx="38" fill="#24395c" />
    <path d="M640 300 q-20 50 40 50" stroke="#24395c" strokeWidth="26" fill="none" strokeLinecap="round" />
    <path d="M760 300 q20 50 -30 50" stroke="#24395c" strokeWidth="26" fill="none" strokeLinecap="round" />
    <path d="M672 336 q38 52 76 0 z" fill="rgba(210,235,250,.85)" stroke="#8fb7cf" strokeWidth="4" />
    <rect x="645" y="455" width="110" height="195" rx="20" fill="#5b6472" />
    {dim && <rect x="0" y="0" width="1000" height="680" fill="rgba(255,255,255,.45)" />}
    {onPick && OBJS.filter(o => o.id !== 'wall').map(o => <rect key={o.id} x={o.box[0]} y={o.box[1]} width={o.box[2] - o.box[0]} height={o.box[3] - o.box[1]}
      fill="transparent" className="ld-click" onClick={() => onPick(o.id)}><title>{o.zh}</title></rect>)}
    {boxes.map(b => {
      const o = OBJ[b.id]; const col = b.color || C.blueHex;
      return <g key={b.id + (b.label || '')} pointerEvents="none">
        <rect x={o.box[0]} y={o.box[1]} width={o.box[2] - o.box[0]} height={o.box[3] - o.box[1]} fill="none" stroke={col} strokeWidth={b.width || 6} strokeDasharray={b.dashed ? '16 10' : undefined} rx="6" />
        {b.label && <g>
          <rect x={o.box[0]} y={Math.max(0, o.box[1] - 40)} width={Math.max(70, b.label.length * 26 + 20)} height="38" fill={col} rx="6" />
          <text x={o.box[0] + 10} y={Math.max(0, o.box[1] - 40) + 28} fontSize="26" fill="#fff" fontWeight="700">{b.label}</text>
        </g>}
      </g>;
    })}
    {children}
  </svg>;
}

/** Horizontal bars with value labels (SVG). */
export interface BarRow { label: string; v: number; color?: string; note?: string; strong?: boolean }
export function Bars({ rows, max, min = 0, width = 640, rowH = 46, labelW = 230, unit = '', label }:
  { rows: BarRow[]; max: number; min?: number; width?: number; rowH?: number; labelW?: number; unit?: string; label: string }) {
  const H = rows.length * rowH + 8;
  const x = (v: number) => labelW + ((v - min) / (max - min)) * (width - labelW - 90);
  return <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} role="img" aria-label={label}>
    {rows.map((r, i) => <g key={r.label + i}>
      <text x={labelW - 12} y={i * rowH + rowH * 0.64} fontSize="24" textAnchor="end" fill={C.ink} fontWeight={r.strong ? 800 : 400}>{r.label}</text>
      <rect className="ld-bar" x={labelW} y={i * rowH + rowH * 0.18} width={Math.max(2, x(r.v) - labelW)} height={rowH * 0.62} rx="5" fill={r.color || '#8e9ab0'} />
      <text x={x(r.v) + 10} y={i * rowH + rowH * 0.64} fontSize="24" fill={r.color || C.ink} fontWeight="800">{Number.isInteger(r.v) && r.v >= 100 ? r.v : r.v.toFixed(1)}{unit}</text>
    </g>)}
  </svg>;
}

export function Chips<T extends string>({ options, value, onChange, label }:
  { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return <div className="ld-row ld-wrap" role="group" aria-label={label}>
    {options.map(o => <button key={o.id} className={`ld-chip ${value === o.id ? 'is-on' : ''}`} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}
  </div>;
}

export const fmt = (v: number, d = 1) => v.toFixed(d);
