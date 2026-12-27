import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';

/** 封面右：本文做法——老灶台不动，外面加一张备菜台和一只初始归零的加料旋钮。 */
const INK = '#21324a';
const MUTED = '#68778f';
const GREEN = '#228d5c';
const WOOD = '#92400e';
const BLUE = '#27446e';
const LINE = '#d7deea';

const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p: number, a: number, b: number) => sm((p - a) / (b - a));

export const FgCoverNew: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const { progress } = useCoverPlayback();
  const basket = seg(progress, 0.02, 0.1);
  const board = seg(progress, 0.08, 0.18);
  const sliced = seg(progress, 0.16, 0.34);
  const stove = seg(progress, 0.2, 0.3);
  const knob = seg(progress, 0.34, 0.54);
  const output = seg(progress, 0.56, 0.72);

  return (
    <svg viewBox="0 0 664 388" preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', display: 'block' }} role="img"
      aria-label="本文做法：备菜台把一筐食材压成固定 64 碟，加料旋钮初始为零，老灶台原样工作">
      {/* 输出 */}
      <g opacity={output}>
        <rect x={196} y={4} width={446} height={46} rx={9} fill="#eef8f2" stroke={GREEN} strokeWidth={2} />
        <text x={419} y={34} fontSize={19} fill={GREEN} textAnchor="middle">输出：这道菜叫「红烧狮子头」</text>
      </g>

      {/* 食材筐 */}
      <g opacity={basket}>
        <path d="M20 176 L108 176 L97 272 L32 272 Z" fill="#f3e6d4" stroke={WOOD} strokeWidth={2.5} />
        <circle cx={44} cy={168} r={13} fill="#b8c9a7" stroke="#76906a" strokeWidth={2} />
        <circle cx={70} cy={161} r={11} fill="#e8a87c" stroke={WOOD} strokeWidth={2} />
        <circle cx={92} cy={170} r={9} fill="#cfe0ea" stroke={BLUE} strokeWidth={2} />
        <text x={64} y={300} fontSize={17} fill={MUTED} textAnchor="middle">一筐食材</text>
        <text x={64} y={322} fontSize={16} fill={MUTED} textAnchor="middle">数量不定</text>
      </g>

      {/* 备菜台：固定 64 碟 */}
      <g opacity={board}>
        <rect x={132} y={92} width={166} height={190} rx={11} fill="#fbf7f0" stroke={WOOD} strokeWidth={2.5} />
        <text x={215} y={82} fontSize={17} fill={INK} textAnchor="middle">备菜台 · 恒 64 碟</text>
        {Array.from({ length: 64 }, (_, i) => {
          const cx = 150 + (i % 8) * 18;
          const cy = 112 + Math.floor(i / 8) * 19.5;
          const k = Math.min(1, Math.max(0, sliced * 1.7 - i / 88));
          return <circle key={i} cx={cx} cy={cy} r={6.4} fill={k > 0.35 ? '#e7eef6' : '#f0eee8'}
            stroke={k > 0.35 ? BLUE : LINE} strokeWidth={1.4} opacity={0.4 + 0.6 * Math.min(1, k)} />;
        })}
        <text x={215} y={302} fontSize={16} fill={MUTED} textAnchor="middle">后端只认 64 个托盘位</text>
      </g>

      {/* 连接箭头 */}
      <g opacity={sliced}>
        <path d="M302 186 L326 186" stroke={GREEN} strokeWidth={3} />
        <path d="M318 180 L328 186 L318 192" fill="none" stroke={GREEN} strokeWidth={3} />
      </g>

      {/* 老灶台 */}
      <g opacity={stove}>
        <rect x={334} y={120} width={166} height={162} rx={11} fill="#f7efe4" stroke={WOOD} strokeWidth={2.5} />
        <circle cx={380} cy={188} r={27} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
        <circle cx={380} cy={188} r={11} fill="#f9d3b6" stroke={WOOD} strokeWidth={2} />
        <circle cx={454} cy={188} r={27} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
        <circle cx={454} cy={188} r={11} fill="#f9d3b6" stroke={WOOD} strokeWidth={2} />
        <path d="M380 160 q8 11 0 16 q-8 -5 0 -16 z" fill="#f07e47" />
        <path d="M454 160 q8 11 0 16 q-8 -5 0 -16 z" fill="#f07e47" />
        <text x={417} y={254} fontSize={17} fill={WOOD} textAnchor="middle">老灶台 · 原样不动</text>
      </g>

      {/* 加料旋钮 */}
      <g opacity={knob}>
        <circle cx={572} cy={168} r={42} fill="#eef3fb" stroke={BLUE} strokeWidth={2.5} />
        <g transform={`rotate(${-120 + knob * 240} 572 168)`}>
          <line x1={572} y1={168} x2={572} y2={132} stroke={BLUE} strokeWidth={5} strokeLinecap="round" />
        </g>
        <circle cx={572} cy={168} r={6} fill={BLUE} />
        <text x={572} y={234} fontSize={17} fill={BLUE} textAnchor="middle">加料口</text>
        <text x={572} y={256} fontSize={16} fill={MUTED} textAnchor="middle">起点 0：等于没加</text>
      </g>
    </svg>
  );
};
