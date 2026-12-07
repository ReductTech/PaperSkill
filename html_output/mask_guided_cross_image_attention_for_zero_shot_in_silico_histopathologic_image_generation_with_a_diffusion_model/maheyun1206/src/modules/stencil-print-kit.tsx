import React from 'react';

export const PRINT = {
  paper: '#f7f3e8',
  paperLight: '#fffdf6',
  linen: '#d9c9a6',
  wood: '#8c6b3f',
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
  stainA: '#c16ca0',
  stainB: '#7657b7',
  inkGold: '#b88535',
} as const;

export function StencilPrintKit() {
  return null;
}

export function PrintDesk({ width = 1472, height = 622 }: { width?: number; height?: number }) {
  return (
    <g aria-hidden="true">
      <rect width={width} height={height} rx="20" fill={PRINT.paper} />
      <path d={`M0 ${height - 118} H${width}`} stroke="#cbbd9e" strokeWidth="5" />
      <path d={`M0 ${height - 100} H${width}`} stroke="#e3d8c3" strokeWidth="2" />
      <g opacity=".25" stroke="#cdc2ac" strokeWidth="1">
        {Array.from({ length: Math.ceil(width / 38) }, (_, i) => (
          <line key={i} x1={i * 38} y1="20" x2={Math.max(0, i * 38 - 18)} y2={height - 20} />
        ))}
        {Array.from({ length: Math.ceil(height / 34) }, (_, i) => (
          <line key={`h-${i}`} x1="20" y1={i * 34} x2={width - 20} y2={i * 34} />
        ))}
      </g>
      <rect x="24" y="24" width={width - 48} height={height - 48} rx="10" fill="none" stroke="#d2c3a8" strokeDasharray="5 12" />
    </g>
  );
}

export function InkTexture({
  variant = 0,
  opacity = .78,
}: {
  variant?: number;
  opacity?: number;
}) {
  const rotations = [0, 18, -14];
  return (
    <g transform={`rotate(${rotations[variant % 3]})`} opacity={opacity} aria-hidden="true">
      <ellipse cx="-22" cy="-9" rx="30" ry="18" fill={PRINT.stainA} />
      <ellipse cx="19" cy="10" rx="28" ry="16" fill={PRINT.stainB} />
      <circle cx="-43" cy="20" r="6" fill={PRINT.stainB} />
      <circle cx="40" cy="-20" r="5" fill={PRINT.stainA} />
      <circle cx="8" cy="-25" r="4" fill="#f0b4cb" />
      <circle cx="-9" cy="29" r="3.5" fill="#b395de" />
      <path d="M-55 8 C-34 -4 -19 -15 1 -2 C17 10 32 2 55 -10" fill="none" stroke="#fff6ea" strokeWidth="2.2" />
    </g>
  );
}

export function InkSwatch({
  x,
  y,
  w = 150,
  h = 130,
  label,
  variant = 0,
  selected = false,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  variant?: number;
  selected?: boolean;
}) {
  return (
    <g aria-hidden="true">
      <rect x={x + 5} y={y + 7} width={w} height={h} rx="10" fill="#5b4d39" opacity=".12" />
      <rect x={x} y={y} width={w} height={h} rx="10" fill={PRINT.paperLight} stroke={selected ? PRINT.orange : '#d0c3aa'} strokeWidth={selected ? 4 : 2} />
      <rect x={x + 10} y={y + 10} width={w - 20} height={h - 44} rx="5" fill="#f2e6ed" stroke="#dfd0d8" />
      <g transform={`translate(${x + w / 2} ${y + (h - 34) / 2})`}>
        <InkTexture variant={variant} />
      </g>
      <text x={x + w / 2} y={y + h - 9} textAnchor="middle" fontSize="28" fontWeight="700" fill={PRINT.ink}>{label}</text>
    </g>
  );
}

export function Stencil({
  x,
  y,
  w = 280,
  h = 250,
  active = 'both',
  opacity = 1,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  active?: 'front' | 'back' | 'both';
  opacity?: number;
}) {
  return (
    <g opacity={opacity} aria-hidden="true">
      <rect x={x + 6} y={y + 7} width={w} height={h} rx="12" fill="#4e432f" opacity=".12" />
      <rect x={x} y={y} width={w} height={h} rx="12" fill="#1d2d40" />
      <path
        d={`M${x + 48} ${y + 60} C${x + 96} ${y + 22} ${x + 172} ${y + 33} ${x + 218} ${y + 70} L${x + w - 45} ${y + h - 54} C${x + 172} ${y + h - 18} ${x + 90} ${y + h - 24} ${x + 54} ${y + h - 64}Z`}
        fill={active === 'front' ? '#fff6e8' : '#efe9dd'}
        opacity={active === 'back' ? .42 : 1}
        stroke={active === 'front' ? PRINT.orange : '#cabfa9'}
        strokeWidth={active === 'front' ? 5 : 2}
      />
      <path
        d={`M${x + 82} ${y + 78} C${x + 116} ${y + 48} ${x + 177} ${y + 58} ${x + 198} ${y + 92} C${x + 215} ${y + 120} ${x + 184} ${y + 154} ${x + 139} ${y + 147} C${x + 98} ${y + 140} ${x + 66} ${y + 106} ${x + 82} ${y + 78}Z`}
        fill={active === 'back' ? '#d8d0c3' : '#617b5c'}
        opacity={active === 'front' ? .42 : .76}
        stroke={active === 'back' ? PRINT.purple : '#486b48'}
        strokeWidth={active === 'back' ? 5 : 2}
      />
      <circle cx={x + w - 28} cy={y + 20} r="9" fill={PRINT.orange} />
    </g>
  );
}

export function PrintProof({
  x,
  y,
  w = 300,
  h = 260,
  mode = 'masked',
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  mode?: 'masked' | 'single' | 'swapped';
}) {
  const front = mode === 'swapped' ? '#b6bde6' : '#f1d3e4';
  const back = mode === 'single' ? '#d8bce7' : '#d9e1c7';
  const frontStroke = mode === 'swapped' ? PRINT.red : '#ba6b9a';
  const backStroke = mode === 'single' ? PRINT.red : '#78936b';
  return (
    <g aria-hidden="true">
      <rect x={x + 6} y={y + 8} width={w} height={h} rx="10" fill="#4e432f" opacity=".12" />
      <rect x={x} y={y} width={w} height={h} rx="10" fill={PRINT.paperLight} stroke="#d0c3aa" strokeWidth="2" />
      <path
        d={`M${x + 38} ${y + 58} C${x + 91} ${y + 25} ${x + 168} ${y + 34} ${x + 220} ${y + 72} L${x + w - 36} ${y + h - 52} C${x + 168} ${y + h - 20} ${x + 82} ${y + h - 24} ${x + 43} ${y + h - 62}Z`}
        fill={back}
        stroke={backStroke}
        strokeWidth="4"
      />
      <path
        d={`M${x + 77} ${y + 81} C${x + 111} ${y + 51} ${x + 172} ${y + 60} ${x + 193} ${y + 94} C${x + 210} ${y + 122} ${x + 177} ${y + 156} ${x + 134} ${y + 150} C${x + 93} ${y + 143} ${x + 62} ${y + 108} ${x + 77} ${y + 81}Z`}
        fill={front}
        stroke={frontStroke}
        strokeWidth="4"
      />
      <g transform={`translate(${x + w * .57} ${y + h * .43})`} opacity=".68">
        <InkTexture variant={mode === 'swapped' ? 2 : 1} />
      </g>
      {mode === 'single' ? (
        <path d={`M${x + 28} ${y + h - 26} H${x + w - 28}`} stroke={PRINT.red} strokeWidth="7" strokeDasharray="10 8" />
      ) : null}
    </g>
  );
}

export function PrintRoller({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true">
      <ellipse cy="31" rx="57" ry="9" fill="#5b4d39" opacity=".14" />
      <rect x="-50" y="-20" width="100" height="43" rx="20" fill={PRINT.orange} stroke="#a64d26" strokeWidth="4" />
      <path d="M18 -2 L80 -48" stroke={PRINT.wood} strokeWidth="13" strokeLinecap="round" />
      <circle cx="-30" cy="1" r="5" fill="#ffd1b7" />
      <circle cx="25" cy="1" r="5" fill="#ffd1b7" />
    </g>
  );
}

export function StatGauge({
  x,
  y,
  label,
  value,
  color = PRINT.blue,
}: {
  x: number;
  y: number;
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <text x="0" y="0" fontSize="28" fontWeight="700" fill={PRINT.ink}>{label}</text>
      <rect x="0" y="18" width="300" height="20" rx="10" fill="#e5ddcb" />
      <rect x="0" y="18" width={300 * Math.max(0, Math.min(1, value))} height="20" rx="10" fill={color} />
      <circle cx={300 * Math.max(0, Math.min(1, value))} cy="28" r="14" fill="#fff" stroke={color} strokeWidth="5" />
    </g>
  );
}
