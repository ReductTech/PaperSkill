import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';


/** SVG label rendered as HTML so text metrics never overflow the SVG text box. */
function L({ x, y, w, size = 17, fill = '#68778f', anchor = 'middle', weight = 400, children }: {
  x: number; y: number; w: number; size?: number; fill?: string;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode;
}) {
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const align = anchor === 'middle' ? 'center' : anchor;
  return (
    <foreignObject x={left} y={y - size} width={w} height={size * 1.6}>
      <div style={{ font: `${weight} ${size}px/1.3 system-ui, sans-serif`, color: fill, textAlign: align as 'left' | 'center' | 'right' }}>{children}</div>
    </foreignObject>
  );
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function Dancer({ x, y, tone, ghost = false }: { x: number; y: number; tone: string; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={ghost ? 0.5 : 1} aria-hidden="true">
      <ellipse cy="9" rx="21" ry="5" fill="#21324a" opacity="0.14" />
      <path d="M-5 -30 L-16 -6 M7 -30 L18 -4" stroke={tone} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M0 -62 L0 -30" stroke={tone} strokeWidth="10" strokeLinecap="round" />
      <path d="M-16 -54 L0 -58 L17 -50" stroke={tone} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cy="-76" r="11" fill={ghost ? '#c9b7f5' : '#e7b27f'} stroke={tone} strokeWidth="2" />
    </g>
  );
}

/** Footprints along a polyline, evenly spaced by arc length. */
function footprints(points: [number, number][], count: number) {
  const seg = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const out: { x: number; y: number }[] = [];
  for (let k = 0; k < count; k++) {
    let remain = (k / (count - 1)) * total;
    for (let i = 0; i < seg.length; i++) {
      if (remain <= seg[i] || i === seg.length - 1) {
        const f = seg[i] ? remain / seg[i] : 0;
        out.push({
          x: points[i][0] + (points[i + 1][0] - points[i][0]) * f,
          y: points[i][1] + (points[i + 1][1] - points[i][1]) * f,
        });
        break;
      }
      remain -= seg[i];
    }
  }
  return out;
}

function along(points: [number, number][], t: number): [number, number] {
  const seg = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let remain = clamp(t, 0, 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (remain <= seg[i] || i === seg.length - 1) {
      const f = seg[i] ? remain / seg[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f];
    }
    remain -= seg[i];
  }
  return points[points.length - 1];
}

const wobble: [number, number][] = [[350, 232], [372, 220], [398, 236], [424, 205], [452, 219], [478, 188], [506, 200], [532, 172], [560, 182], [592, 156], [622, 158]];
const straight: [number, number][] = [[350, 232], [622, 158]];

export function TfCover({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const twin = moduleId === 'newMethod';
  const u = clamp((progress - 0.06) / 0.78, 0, 1);
  const [x, y] = along(twin ? straight : wobble, u);
  const beat = 1 + Math.round(u * 39);
  const done = u > 0.97;

  return (
    <div className="tf-cover">
      <svg viewBox="0 0 700 320" role="img" aria-label={twin ? '舞者与镜中孪生同步，一拍到位' : '舞者一拍一拍挪动，四十拍才到位'}>
        <rect width="700" height="320" rx="14" fill="#f3ecdf" />
        <rect x="0" y="266" width="700" height="54" fill="#e2d2b6" />
        <rect x="640" y="0" width="60" height="320" fill="#dce8f0" />
        <rect x="636" y="0" width="6" height="320" fill="#9fb6c6" />
        <rect x="344" y="14" width="12" height="266" fill="#9fb6c6" opacity="0.9" />
        <L x={350} y={10} w={160}>噪声</L>
        <L x={596} y={308} w={200}>真实数据</L>
        <L x={128} y={308} w={220}>自生成样本</L>
        {twin ? (
          <>
            <path d="M350 232 L622 158" stroke="#27446e" strokeWidth="8" strokeLinecap="round" />
            <path d="M350 232 L78 158" stroke="#7c3aed" strokeWidth="6" strokeDasharray="12 9" strokeLinecap="round" opacity="0.7" />
            {footprints([[350, 232], [622, 158]], 2).map((p, i) => (
              <ellipse key={i} cx={p.x} cy={p.y} rx="11" ry="6" fill="#228d5c" opacity="0.85" transform={`rotate(-16 ${p.x} ${p.y})`} />
            ))}
            <Dancer x={x} y={y} tone="#27446e" />
            <Dancer x={700 - x} y={y} tone="#7c3aed" ghost />
            <L x={360} y={60} w={200} anchor="start" size={19} weight={700} fill="#228d5c">{done ? '一拍落地' : '一拍直达'}</L>
          </>
        ) : (
          <>
            <path d={wobble.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="#c43f52" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
            {footprints(wobble, 11).map((p, i) => (
              <ellipse key={i} cx={p.x} cy={p.y} rx="8" ry="4.6" fill="#c43f52" opacity="0.55" transform={`rotate(-14 ${p.x} ${p.y})`} />
            ))}
            <Dancer x={x} y={y} tone="#c43f52" />
            <L x={360} y={60} w={240} anchor="start" size={19} weight={700} fill="#c43f52">{done ? `第 ${beat} 拍才到位` : `第 ${beat} 拍 / 40`}</L>
          </>
        )}
        <circle cx="622" cy="158" r="7" fill="#21324a" opacity="0.5" />
      </svg>
    </div>
  );
}
