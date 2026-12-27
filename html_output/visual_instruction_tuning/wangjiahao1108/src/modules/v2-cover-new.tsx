import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';

/** 封面右：本文做法——照片先变成一串词，再由语言模型按提问组织回答。 */
const INK = '#21324a';
const MUTED = '#68778f';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const LINE = '#d7deea';

export const V2CoverNew: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const { progress } = useCoverPlayback();
  const photoIn = Math.min(1, progress / 0.06);
  const tokenIn = Math.max(0, Math.min(1, (progress - 0.07) / 0.1));
  const modelIn = Math.max(0, Math.min(1, (progress - 0.16) / 0.1));
  const answerIn = Math.max(0, Math.min(1, (progress - 0.26) / 0.12));

  return (
    <svg viewBox="0 0 664 388" style={{ width: '100%', height: 'auto', display: 'block' }} role="img"
      aria-label="本文做法：照片先变成词，再由语言模型按提问回答">
      <g opacity={photoIn}>
        <rect x={10} y={22} width={190} height={150} rx={12} fill="#fff" stroke={LINE} strokeWidth={2} />
        <rect x={22} y={34} width={166} height={94} rx={7} fill="#cfe0ea" />
        <rect x={22} y={132} width={166} height={26} rx={5} fill="#9fc3a8" />
        <rect x={66} y={74} width={86} height={36} rx={5} fill="#5f7d57" />
        <circle cx={96} cy={64} r={11} fill="#b98a5a" />
        <text x={105} y={190} fontSize={16} fill={MUTED} textAnchor="middle">同一张照片</text>
      </g>

      <text x={212} y={44} fontSize={15} fill={MUTED} opacity={tokenIn}>编码器 + 投影</text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={212 + i * 30 * tokenIn} y={54} width={24} height={24} rx={5}
          fill="#e7f5ee" stroke={GREEN} strokeWidth={2} opacity={tokenIn} />
      ))}

      <g opacity={modelIn}>
        <rect x={212} y={92} width={440} height={56} rx={12} fill="#eef3fb" stroke={BLUE} strokeWidth={2} />
        <text x={232} y={126} fontSize={21} fill={BLUE}>语言模型：只读词，看不见图</text>
      </g>

      <rect x={10} y={208} width={644} height={162} rx={14} fill="#fff" stroke={GREEN} strokeWidth={2} />
      <g opacity={answerIn}>
        <text x={34} y={242} fontSize={17} fill={MUTED}>问：这张照片哪儿不对劲？</text>
        <text x={34} y={282} fontSize={22} fill={INK}>答：有人站在车顶上熨衣服——</text>
        <text x={34} y={322} fontSize={22} fill={GREEN}>这个地点既危险又不寻常。</text>
      </g>
    </svg>
  );
};
