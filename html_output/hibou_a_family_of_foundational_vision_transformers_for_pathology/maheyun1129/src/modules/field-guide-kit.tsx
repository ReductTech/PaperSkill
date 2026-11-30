import React from 'react';

export const GUIDE = {
  bg: '#f5f8f0',
  herb: '#76906a',
  herbLight: '#b8c9a7',
  paper: '#fffdf6',
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
} as const;

export function FieldGuideKit() {
  return null;
}

export function FieldDesk({ width = 1472, height = 622 }: { width?: number; height?: number }) {
  return (
    <g aria-hidden="true">
      <rect width={width} height={height} rx="20" fill={GUIDE.bg} />
      <path d={`M0 492 H${width}`} stroke="#ded7c8" strokeWidth="3" />
      <path d={`M0 510 H${width}`} stroke="#ebe5d8" strokeWidth="2" />
      <g opacity=".34" stroke="#c9d2c4" strokeWidth="1">
        {Array.from({ length: Math.ceil(width / 62) }, (_, i) => (
          <line key={i} x1={20 + i * 62} y1="16" x2={Math.max(0, i * 62 - 40)} y2="590" />
        ))}
      </g>
      <rect x="24" y="22" width={width - 48} height={height - 44} rx="12" fill="none" stroke="#d8d2c4" strokeDasharray="4 12" />
    </g>
  );
}

function swatchPattern(variant: number) {
  const patterns = [
    [
      'M-34 -30 C-8 -48 25 -38 38 -9 C52 20 17 43 -10 34 C-38 26 -57 -8 -34 -30Z',
      'M-18 -8 C-4 -22 18 -15 25 1 C33 19 6 30 -8 21 C-20 13 -26 3 -18 -8Z',
    ],
    [
      'M-43 19 C-51 -15 -21 -42 11 -32 C39 -24 49 8 33 31 C15 57 -30 49 -43 19Z',
      'M6 -29 C24 -31 38 -13 34 5 C30 24 5 31 -9 18 C-22 4 -13 -25 6 -29Z',
    ],
    [
      'M-38 -25 C-18 -48 16 -45 36 -22 C56 2 41 39 10 45 C-20 51 -49 27 -38 -25Z',
      'M-24 3 C-13 -11 12 -15 25 0 C38 16 20 35 1 32 C-16 29 -35 17 -24 3Z',
    ],
  ];
  return patterns[variant % patterns.length];
}

export function SpecimenSwatch({
  x,
  y,
  size = 1,
  variant = 0,
  stain = 0,
  rotation = 0,
  faded = false,
}: {
  x: number;
  y: number;
  size?: number;
  variant?: number;
  stain?: number;
  rotation?: number;
  faded?: boolean;
}) {
  const paths = swatchPattern(variant);
  const warm = stain >= 0;
  const pink = warm ? '#e781a8' : '#9a85c8';
  const purple = warm ? '#a35eb6' : '#596cc4';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${size})`} opacity={faded ? 0.34 : 1} aria-hidden="true">
      <path d={paths[0]} fill={pink} opacity=".78" />
      <path d={paths[1]} fill={purple} opacity=".76" />
      <circle cx="-30" cy="28" r="4.5" fill={purple} opacity=".82" />
      <circle cx="34" cy="-30" r="4" fill={pink} opacity=".82" />
      <circle cx="39" cy="28" r="2.8" fill={purple} opacity=".75" />
      <path d="M-52 11 C-31 4 -17 -8 1 -1 C18 7 33 4 52 -8" fill="none" stroke="#fff9ed" strokeWidth="1.5" opacity=".72" />
    </g>
  );
}

export function SpecimenCard({
  x,
  y,
  w = 150,
  h = 188,
  label,
  variant = 0,
  stain = 0,
  rotation = 0,
  selected = false,
  faded = false,
  danger = false,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  variant?: number;
  stain?: number;
  rotation?: number;
  selected?: boolean;
  faded?: boolean;
  danger?: boolean;
}) {
  const border = danger ? GUIDE.red : selected ? GUIDE.orange : '#c9c4b6';
  return (
    <g opacity={faded ? 0.35 : 1} aria-hidden="true">
      <rect
        x={x + 4}
        y={y + 7}
        width={w}
        height={h}
        rx="8"
        fill="#57472d"
        opacity=".11"
      />
      <rect x={x} y={y} width={w} height={h} rx="8" fill={GUIDE.paper} stroke={border} strokeWidth={selected ? 4 : 2} />
      <rect x={x + 11} y={y + 11} width={w - 22} height={h - 50} rx="4" fill="#f8f1e6" stroke="#ddd5c7" />
      <SpecimenSwatch
        x={x + w / 2}
        y={y + h / 2 - 22}
        size={Math.min(w, h) / 185}
        variant={variant}
        stain={stain}
        rotation={rotation}
        faded={faded}
      />
      <line x1={x + 14} y1={y + h - 29} x2={x + w - 14} y2={y + h - 29} stroke="#d8d1c2" />
      {label ? (
        <text x={x + w / 2} y={y + h - 8} textAnchor="middle" fontSize="28" fontWeight="650" fill={GUIDE.ink}>
          {label}
        </text>
      ) : null}
    </g>
  );
}

export function GuideBook({
  x,
  y,
  w = 340,
  h = 220,
  label,
  selected = false,
  color = GUIDE.herb,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  selected?: boolean;
  color?: string;
}) {
  return (
    <g aria-hidden="true">
      <rect x={x + 8} y={y + 10} width={w} height={h} rx="12" fill="#4d412f" opacity=".12" />
      <rect x={x} y={y} width={w} height={h} rx="12" fill={color} stroke={selected ? GUIDE.orange : '#49604a'} strokeWidth={selected ? 5 : 2} />
      <rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} rx="7" fill={GUIDE.paper} />
      <path d={`M${x + 54} ${y + 18} V${y + h - 18}`} stroke="#d1cbbb" strokeDasharray="4 7" />
      <text x={x + w / 2 + 14} y={y + h / 2 + 10} textAnchor="middle" fontSize="34" fontWeight="780" fill={GUIDE.ink}>
        {label}
      </text>
      <path d={`M${x + w - 48} ${y + 8} h26 l8 28 h-34 z`} fill={selected ? GUIDE.orange : '#d2a65f'} />
    </g>
  );
}

export function BrassLens({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true">
      <path d="M33 33 L78 78" stroke="#7b4b20" strokeWidth="13" strokeLinecap="round" />
      <circle cx="0" cy="0" r="39" fill="#eff5ed" fillOpacity=".5" stroke="#ae7b33" strokeWidth="9" />
      <circle cx="0" cy="0" r="31" fill="none" stroke="#fff" strokeWidth="2" opacity=".72" />
      <path d="M-18 -14 Q0 -26 18 -14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".72" />
    </g>
  );
}

export function WaxPin({ x, y, color = GUIDE.orange }: { x: number; y: number; color?: string }) {
  return (
    <g aria-hidden="true">
      <circle cx={x + 4} cy={y + 6} r="14" fill="#57472d" opacity=".16" />
      <circle cx={x} cy={y} r="13" fill={color} stroke="#fff7e7" strokeWidth="4" />
      <circle cx={x - 4} cy={y - 4} r="3.5" fill="#fff" opacity=".64" />
    </g>
  );
}

export function PatchGrid({
  tiles,
  x,
  y,
  cell = 86,
  gap = 6,
}: {
  tiles: Array<{ id: number; score: number; variant: number }>;
  x: number;
  y: number;
  cell?: number;
  gap?: number;
}) {
  return (
    <g>
      {tiles.map((tile, index) => {
        const col = index % 7;
        const row = Math.floor(index / 7);
        return (
          <rect
            key={tile.id}
            x={x + col * (cell + gap)}
            y={y + row * (cell + gap)}
            width={cell}
            height={cell}
            rx="5"
            fill={tile.score > 0.27 ? '#f7e8ee' : '#f4f3ed'}
            stroke="#d8d2c3"
          />
        );
      })}
    </g>
  );
}
