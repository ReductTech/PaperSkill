import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';

/** 封面左：旧办法——把老灶台拆开重造，新菜会了，老菜谱却忘了。 */
const INK = '#21324a';
const MUTED = '#68778f';
const RED = '#c43f52';
const WOOD = '#92400e';
const WOOD_SOFT = '#c9a27a';
const LINE = '#d7deea';

const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p: number, a: number, b: number) => sm((p - a) / (b - a));

export const FgCoverOld: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const { progress } = useCoverPlayback();
  const stoveIn = seg(progress, 0, 0.08);
  const wrench = seg(progress, 0.1, 0.24);
  const opened = seg(progress, 0.24, 0.44);
  const cardsGone = seg(progress, 0.46, 0.72);
  const verdict = seg(progress, 0.72, 0.86);

  return (
    <svg viewBox="0 0 664 388" preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', display: 'block' }} role="img"
      aria-label="旧办法：拆开老灶台重新炼，老菜谱随之褪色">
      <g opacity={stoveIn}>
        {/* 招牌 */}
        <rect x={18} y={6} width={228} height={40} rx={8} fill="#fff" stroke={WOOD} strokeWidth={2} />
        <text x={132} y={33} fontSize={18} fill={WOOD} textAnchor="middle">老师傅的老灶台</text>

        {/* 灶体左半 */}
        <rect x={18} y={58} width={122} height={200} rx={11} fill="#f7efe4" stroke={WOOD} strokeWidth={2.5} />
        <circle cx={79} cy={126} r={31} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
        <circle cx={79} cy={126} r={13} fill="#f9d3b6" stroke={WOOD} strokeWidth={2} />
        <path d={`M79 98 q9 12 0 18 q-9 -6 0 -18 z`} fill="#f07e47" opacity={1 - opened * 0.6} />
        <rect x={32} y={186} width={94} height={11} rx={5} fill={WOOD_SOFT} opacity={0.85} />
        <rect x={32} y={210} width={94} height={11} rx={5} fill={WOOD_SOFT} opacity={0.5} />

        {/* 灶体右半：被拆走 */}
        <g transform={`translate(${opened * 66}, ${-opened * 40}) rotate(${opened * 9} 200 160)`}>
          <rect x={142} y={58} width={118} height={200} rx={11} fill="#f7efe4" stroke={WOOD} strokeWidth={2.5}
            strokeDasharray={opened > 0.15 ? '8 6' : '0'} />
          <circle cx={201} cy={126} r={31} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
          <circle cx={201} cy={126} r={13} fill="#f9d3b6" stroke={WOOD} strokeWidth={2} />
          <rect x={156} y={186} width={90} height={11} rx={5} fill={WOOD_SOFT} opacity={0.85} />
        </g>
        <text x={79} y={276} fontSize={16} fill={MUTED} textAnchor="middle" opacity={1 - opened * 0.5}>拆改</text>
      </g>

      {/* 扳手 */}
      <g opacity={wrench} transform={`translate(${(1 - wrench) * 40}, ${(1 - wrench) * -26})`}>
        <g transform="rotate(28 300 74)">
          <rect x={294} y={58} width={13} height={56} rx={6} fill="#8fa0b5" />
          <path d="M292 58 a13 13 0 1 0 17 0 l-8 9 z" fill="#8fa0b5" />
        </g>
      </g>

      {/* 老菜谱卡 */}
      {[0, 1, 2].map((i) => {
        const dy = cardsGone * (26 + i * 14);
        const op = 1 - cardsGone * 0.9;
        return (
          <g key={i} opacity={op}
            transform={`translate(${i * 4}, ${dy}) rotate(${cardsGone * (i - 1) * 8} ${372 + i * 96} ${96 + i * 56})`}>
            <rect x={330 + i * 96} y={54 + i * 56} width={100} height={52} rx={6} fill="#fff" stroke={LINE} strokeWidth={2} />
            <line x1={341 + i * 96} y1={69 + i * 56} x2={419 + i * 96} y2={69 + i * 56} stroke={MUTED} strokeWidth={2} />
            <line x1={341 + i * 96} y1={80 + i * 56} x2={409 + i * 96} y2={80 + i * 56} stroke={MUTED} strokeWidth={2} />
            <line x1={341 + i * 96} y1={91 + i * 56} x2={415 + i * 96} y2={91 + i * 56} stroke={MUTED} strokeWidth={2} />
          </g>
        );
      })}
      <text x={560} y={256} fontSize={17} fill={MUTED} textAnchor="middle">老菜谱</text>
      <text x={560} y={280} fontSize={17} fill={RED} textAnchor="middle" opacity={verdict}>一起忘掉</text>

      {/* 结论 */}
      <text x={18} y={310} fontSize={19} fill={INK} opacity={verdict}>重训整机：新菜会了，老菜谱也跟着忘</text>

      <g opacity={verdict}>
        <rect x={18} y={330} width={420} height={50} rx={9} fill="#fff" stroke={LINE} strokeWidth={2} />
        <text x={34} y={362} fontSize={18} fill={INK}>另一条老路：只给「像不像」打分，写不出菜名</text>
      </g>
    </svg>
  );
};
