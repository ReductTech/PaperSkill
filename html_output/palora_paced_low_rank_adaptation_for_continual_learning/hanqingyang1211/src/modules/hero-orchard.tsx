import { useCoverPlayback } from '../components/CoverPlayback';
import { Tree, Farmer } from './orchard-kit';

/** 封面双面板：同一棵果树、同一段连续时间，两种幅度限制策略。 */
export const HeroOrchard = ({ moduleId }: { chapterId: string; moduleId: string }) => {
  const { progress } = useCoverPlayback();
  const isOld = moduleId !== 'newMethod';
  const p = Math.max(0, Math.min(1, progress));

  const wither = isOld ? 0.1 + 0.62 * p : 0.08 + 0.04 * p;
  const vigor = isOld ? 0.56 + 0.04 * p : 0.62 + 0.34 * p;
  const fruits = isOld ? 1 : Math.round(1 + 5 * p);
  const twigs = isOld ? 1 : Math.max(0, 1 - p * 1.6);
  const waterWidth = isOld ? 4 : Math.max(2, 5 - 3 * p);

  return (
    <svg viewBox="0 0 664 324" className="scene-svg" role="img"
      aria-label={isOld ? '固定水量下老枝逐渐枯黄' : '树冠越大越控水，配合修剪与牵引后果实更多'}>
      <defs>
        <linearGradient id={`sky-${moduleId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef4e6" />
          <stop offset="100%" stopColor="#dfead2" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="664" height="324" fill={`url(#sky-${moduleId})`} />
      <rect x="0" y="286" width="664" height="38" fill="#b8c9a7" />
      <Tree x={196} y={286} scale={0.86} vigor={vigor} wither={wither} fruits={fruits} thinTwigs={twigs} />
      <Farmer x={470} y={252} scale={1.05} tool={isOld ? 0 : 1} />

      {/* 水肥：旧方法水量固定不变，新方法按树冠规模收细水流 */}
      <g stroke="#27446e" strokeLinecap="round" opacity="0.85">
        <path d={`M470,214 C${470 - 40},250 ${196 + 20},250 210,258`} strokeWidth={waterWidth} fill="none" opacity="0.35" />
      </g>
      <g fill="#27446e" opacity="0.55">
        {[0, 1, 2, 3].map((i) => {
          const t = (p + i * 0.22) % 1;
          return <circle key={i} cx={330 - 90 * t} cy={236 + 22 * t} r={3.5 + 2 * t} opacity={0.6 - 0.4 * t} />;
        })}
      </g>

      {isOld && p > 0.45 && (
        <g fill="#b4521f" opacity={Math.min(1, (p - 0.45) * 2.4)}>
          <ellipse cx="150" cy="292" rx="7" ry="3.5" />
          <ellipse cx="238" cy="296" rx="6" ry="3" />
          <ellipse cx="184" cy="299" rx="5" ry="2.6" />
        </g>
      )}

      <text x="24" y="42" fontSize="24" fontWeight="700" fill="#21324a">
        {isOld ? '每季同样的水量' : '树冠越大越控水'}
      </text>
      <text x="24" y="74" fontSize="21" fill="#68778f">
        {isOld ? '旧枝枯黄 · 新梢细弱' : '骨架保留 · 新枝稳长'}
      </text>
      <g transform="translate(520,86)">
        <rect x="0" y="0" width="118" height="34" rx="17" fill={isOld ? '#c43f52' : '#228d5c'} opacity="0.12" />
        <text x="59" y="24" fontSize="20" textAnchor="middle" fill={isOld ? '#c43f52' : '#228d5c'} fontWeight="700">
          {isOld ? '老枝退化' : '稳定 + 可塑'}
        </text>
      </g>
    </svg>
  );
};
