import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';

/** 封面左：旧做法——把照片念成一串名词，答非所问。 */
const INK = '#21324a';
const MUTED = '#68778f';
const RED = '#c43f52';
const LINE = '#d7deea';

export const V2CoverOld: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const { progress } = useCoverPlayback();
  const photoIn = Math.min(1, progress / 0.06);
  const chips = [0.08, 0.14, 0.2].map((start) => Math.max(0, Math.min(1, (progress - start) / 0.08)));
  const answerIn = Math.max(0, Math.min(1, (progress - 0.24) / 0.12));

  return (
    <svg viewBox="0 0 664 388" style={{ width: '100%', height: 'auto', display: 'block' }} role="img"
      aria-label="旧做法：只把照片念成一串名词">
      {/* 相册照片 */}
      <g opacity={photoIn}>
        <rect x={10} y={26} width={236} height={196} rx={12} fill="#fff" stroke={LINE} strokeWidth={2} />
        <rect x={24} y={40} width={208} height={128} rx={8} fill="#cfe0ea" />
        <rect x={24} y={176} width={208} height={34} rx={6} fill="#9fc3a8" />
        <rect x={86} y={96} width={120} height={46} rx={6} fill="#5f7d57" />
        <circle cx={126} cy={84} r={14} fill="#b98a5a" />
        <text x={128} y={248} fontSize={17} fill={MUTED} textAnchor="middle">一张照片</text>
      </g>

      {/* 只有一条单向箭头 */}
      <g opacity={photoIn}>
        <path d="M 262 120 L 302 120" stroke="#b9c3d1" strokeWidth={3} />
        <path d="M 296 112 L 308 120 L 296 128" fill="none" stroke="#b9c3d1" strokeWidth={3} />
        <text x={284} y={102} fontSize={15} fill={MUTED} textAnchor="middle">只能这样</text>
      </g>

      {/* 名词标签 */}
      {['男人', '车顶', '熨衣板'].map((label, i) => (
        <g key={label} opacity={chips[i]}>
          <rect x={318} y={78 + i * 44} width={110} height={34} rx={8} fill="#fdeef0" stroke={RED} strokeWidth={2} />
          <text x={373} y={101 + i * 44} fontSize={20} fill={RED} textAnchor="middle">{label}</text>
        </g>
      ))}
      <text x={318} y={62} fontSize={16} fill={MUTED} opacity={chips[0]}>它只会报出物体</text>

      {/* 回答气泡 */}
      <rect x={10} y={266} width={644} height={104} rx={14} fill="#fff" stroke={RED} strokeWidth={2} />
      <g opacity={answerIn}>
        <text x={34} y={300} fontSize={17} fill={MUTED}>问：这张照片哪儿不对劲？</text>
        <text x={34} y={340} fontSize={23} fill={RED}>答：有男人、车顶、熨衣板。</text>
      </g>
    </svg>
  );
};
