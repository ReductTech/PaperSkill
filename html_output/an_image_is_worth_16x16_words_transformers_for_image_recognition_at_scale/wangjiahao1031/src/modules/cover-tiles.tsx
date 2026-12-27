import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';

/**
 * 封面：同一张样图、同一组 18 块砖、同一个时钟。
 * oldMethod —— 每块只能参照手边已贴的邻居，颜色沿墙累积漂移；
 * newMethod —— 每块直接对照样图上自己的位置，贴完全部吻合。
 */

const COLS = 6;
const ROWS = 3;
const TOTAL = COLS * ROWS;

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const RED = '#c43f52';
const LIGHT = '#b8c9a7';

function rgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t);
  const h = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${h(c(r1, r2))}${h(c(g1, g2))}${h(c(b1, b2))}`;
}

function distance(a: string, b: string): number {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

/** 样图在归一化坐标 (fx,fy) 处的颜色 —— 切块取块心，等于"块平均色"的示意。 */
function picColor(fx: number, fy: number): string {
  if (Math.hypot(fx - 0.79, fy - 0.2) < 0.1) return '#f3c969';
  if (fy < 0.55) return '#cfe0ea';
  let c = '#9fc3a8';
  if (fx > 0.06 && fx < 0.36 && fy > 0.26 && fy < 0.62) c = '#76906a';
  if (fx > 0.42 && fx < 0.93 && fy > 0.34 && fy < 0.62) c = '#5f7d57';
  if (fx > 0.18 && fx < 0.35 && fy > 0.55 && fy < 0.9) c = '#b98a5a';
  if (fx > 0.6 && fx < 0.645 && fy > 0.58) c = '#6b4a2f';
  if (Math.hypot(fx - 0.62, fy - 0.64) < 0.085) c = '#4e7c4a';
  return c;
}

function SamplePic({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const px = (f: number) => x + f * w;
  const py = (f: number) => y + f * h;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#cfe0ea" />
      <rect x={x} y={py(0.55)} width={w} height={h * 0.45} fill="#9fc3a8" />
      <circle cx={px(0.79)} cy={py(0.2)} r={Math.min(w, h) * 0.1} fill="#f3c969" />
      <polygon points={`${px(0.06)},${py(0.62)} ${px(0.21)},${py(0.26)} ${px(0.36)},${py(0.62)}`} fill="#76906a" />
      <polygon points={`${px(0.42)},${py(0.62)} ${px(0.68)},${py(0.34)} ${px(0.93)},${py(0.62)}`} fill="#5f7d57" />
      <rect x={px(0.18)} y={py(0.62)} width={w * 0.17} height={h * 0.28} fill="#b98a5a" />
      <polygon points={`${px(0.15)},${py(0.62)} ${px(0.38)},${py(0.62)} ${px(0.265)},${py(0.5)}`} fill="#8c5a3c" />
      <rect x={px(0.23)} y={py(0.72)} width={w * 0.06} height={h * 0.1} fill="#f3e6cf" />
      <rect x={px(0.605)} y={py(0.64)} width={w * 0.028} height={h * 0.28} fill="#6b4a2f" />
      <circle cx={px(0.62)} cy={py(0.64)} r={Math.min(w, h) * 0.085} fill="#4e7c4a" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={LINE} strokeWidth="2" />
    </g>
  );
}

export function CoverTiles({ moduleId }: { moduleId: string }) {
  const { progress } = useCoverPlayback();
  const isOld = moduleId !== 'newMethod';

  const tile = 54;
  const gap = 8;
  const wallX = 252;
  const wallY = 58;

  const placed = Math.min(TOTAL, Math.max(0, Math.floor(progress * TOTAL)));

  // 逐块颜色：旧方法只参考上一块（"手边邻居"），新方法直接对照样图原位。
  const colors: string[] = [];
  let previous = '';
  for (let i = 0; i < TOTAL; i += 1) {
    const r = Math.floor(i / COLS);
    const c = i % COLS;
    const truth = picColor((c + 0.5) / COLS, (r + 0.5) / ROWS);
    if (isOld) {
      const value = i === 0 || !previous ? truth : mix(previous, truth, 0.34);
      colors.push(value);
      previous = value;
    } else {
      colors.push(truth);
    }
  }

  const errors = colors.map((c, i) => {
    const r = Math.floor(i / COLS);
    const col = i % COLS;
    return distance(c, picColor((col + 0.5) / COLS, (r + 0.5) / ROWS));
  });
  const badCount = errors.filter((e) => e > 46).length;

  return (
    <svg viewBox="0 0 664 324" style={{ width: '100%', height: '100%', display: 'block' }} role="img"
      aria-label={isOld ? '旧方法：局部参照导致颜色漂移' : '新方法：全局参照逐块对齐样图'}>
      <SamplePic x={22} y={94} w={200} h={100} />
      {/* 样图上的 6×3 切分线：让"每块砖对应一个格子"看得见 */}
      {Array.from({ length: COLS - 1 }).map((_, i) => (
        <line key={`v${i}`} x1={22 + ((i + 1) * 200) / COLS} y1={94}
          x2={22 + ((i + 1) * 200) / COLS} y2={194} stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" />
      ))}
      {Array.from({ length: ROWS - 1 }).map((_, i) => (
        <line key={`h${i}`} x1={22} y1={94 + ((i + 1) * 100) / ROWS}
          x2={222} y2={94 + ((i + 1) * 100) / ROWS} stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" />
      ))}
      <text x={22} y={86} fontSize="17" fill={MUTED}>样图（同样切 6×3）</text>
      <text x={22} y={214} fontSize="17" fill={MUTED}>
        {isOld ? '参照范围：已贴的邻居' : '参照范围：整张样图'}
      </text>

      {Array.from({ length: TOTAL }).map((_, i) => {
        const r = Math.floor(i / COLS);
        const c = i % COLS;
        const x = wallX + c * (tile + gap);
        const y = wallY + r * (tile + gap);
        if (i >= placed) {
          return <rect key={i} x={x} y={y} width={tile} height={tile} rx="4" fill="#ffffff"
            stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />;
        }
        const bad = errors[i] > 46;
        return (
          <g key={i}>
            <rect x={x} y={y} width={tile} height={tile} rx="4" fill={colors[i]}
              stroke={bad ? RED : isOld ? LINE : GREEN} strokeWidth={bad ? 3 : 1.5} />
          </g>
        );
      })}

      {/* 当前正在贴的那一块与它的"视线" */}
      {placed > 0 && placed < TOTAL && (() => {
        const i = placed - 1;
        const r = Math.floor(i / COLS);
        const c = i % COLS;
        const cx = wallX + c * (tile + gap) + tile / 2;
        const cy = wallY + r * (tile + gap) + tile / 2;
        if (isOld) {
          const px = wallX + Math.max(0, c - 1) * (tile + gap) + tile / 2;
          const py = wallY + Math.max(0, r - 1) * (tile + gap) + tile / 2;
          return <line x1={cx} y1={cy} x2={px} y2={py} stroke={RED} strokeWidth="2.5" strokeDasharray="6 4" />;
        }
        return (
          <g>
            <circle cx={cx} cy={cy} r="7" fill="none" stroke={GREEN} strokeWidth="2.5" />
            <line x1={cx} y1={cy} x2={122} y2={137} stroke={GREEN} strokeWidth="2" strokeDasharray="6 4" opacity="0.75" />
          </g>
        );
      })()}

      <rect x={wallX - 12} y={wallY - 12} width={COLS * tile + (COLS - 1) * gap + 24}
        height={ROWS * tile + (ROWS - 1) * gap + 24} rx="10" fill="none" stroke={LIGHT} strokeWidth="2" />

      <text x={22} y={276} fontSize="20" fill={isOld ? RED : GREEN}>
        {isOld
          ? placed < TOTAL
            ? `已贴 ${placed}/18 块：颜色顺着邻居一路带过去`
            : `${badCount} 块与样图不符：越贴越偏`
          : placed < TOTAL
            ? `已贴 ${placed}/18 块：每块都对着样图原位`
            : '18 块全部对上样图'}
      </text>
      <text x={22} y={306} fontSize="17" fill={MUTED}>
        {isOld ? '看不到全局，只能靠局部推断' : '每块砖都能看到整张样图'}
      </text>
      <text x={652} y={306} fontSize="16" fill={INK} textAnchor="end" opacity="0.55">示意动画</text>
    </svg>
  );
}
