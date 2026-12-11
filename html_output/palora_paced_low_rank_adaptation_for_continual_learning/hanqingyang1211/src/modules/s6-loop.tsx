import { useState } from 'react';
import { Tree, Farmer } from './orchard-kit';

const STEPS = [
  {
    name: '合并上一季更新',
    detail: 'ΔW ← ΔW + Bₜ₋₁Aₜ₋₁ / ‖Aₜ₋₁‖',
    say: '先把上一季修好的枝并进树里，得到完整的历史更新。',
  },
  {
    name: 'SVD 分解',
    detail: 'ΔW = UΣVᵀ，按奇异值累计占比 ≥ τ 选最小秩 R',
    say: '看清这棵树有哪些主方向，σᵢ 大的才是骨架。',
  },
  {
    name: '压缩并求零空间',
    detail: 'ΔW̃ = U[:R]Σ[:R]V[:R]ᵀ，P = V[R:]V[R:]ᵀ',
    say: '只留 R 根骨架，剩下的方向组成零空间 P，留给新枝。',
  },
  {
    name: '投影并按秩缩放',
    detail: 'Ĝ_A = G_A P，Ĝ_B = P G_B / √(R/C)（乘子 1/√(R/C)），更新 Bₜ、Aₜ',
    say: '新枝照 P 牵进空隙；这一季的分母 s = √(R/C) 越大，实际步长越小。',
  },
];

/** 过程页：一季四步，R 随季增长。 */
export const S6Loop = () => {
  const [stage, setStage] = useState(0);
  const [season, setSeason] = useState(1);
  const rank = Math.min(30, 6 + 4 * (season - 1));
  const step = Math.sqrt(rank / 4);

  const advance = () => {
    if (stage < 3) setStage(stage + 1);
    else { setSeason(Math.min(6, season + 1)); setStage(0); }
  };

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={`第 ${season} 季第 ${stage + 1} 步，有效秩 ${rank}`}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />
          <rect x="0" y="472" width="880" height="88" fill="#b8c9a7" />
          <Tree x={300} y={472} scale={1.25} vigor={0.55 + 0.07 * season} wither={Math.max(0, 0.45 - 0.09 * season)}
            fruits={Math.min(6, season + 1)} thinTwigs={stage === 2 ? 0.8 : 0.2} />
          <Farmer x={640} y={430} scale={1.1} tool={stage === 3 ? 1 : 0} tilt={-3} />

          <g transform="translate(40,42)">
            <text x="0" y="0" fontSize="26" fontWeight="800" fill="#21324a">第 {season} 季</text>
            <text x="0" y="34" fontSize="22" fill="#68778f">分母 s = √(R/C) = {step.toFixed(2)}（实际步长 ≈ η/s）</text>
          </g>

          <g transform="translate(640,64)">
            <rect x="0" y="0" width="200" height="96" rx="14" fill="#ffffff" stroke="#d7deea" />
            <text x="18" y="34" fontSize="20" fill="#68778f">有效秩 R</text>
            <text x="18" y="76" fontSize="38" fontWeight="800" fill="#228d5c">{rank}</text>
          </g>

          <g opacity="0.9">
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={120 + i * 56} y={516} width="40" height="10" rx="5"
                fill={i <= stage ? '#27446e' : '#c9d3e0'} />
            ))}
          </g>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          {STEPS.map((item, i) => (
            <div key={item.name} className={`step-row ${i === stage ? 'is-active' : i < stage ? 'is-done' : ''}`}>
              <span className="step-num">{i + 1}</span>
              <div>
                <div className="step-name">{item.name}</div>
                <div className="step-detail">{item.detail}</div>
              </div>
            </div>
          ))}
          <button className="primary" onClick={advance}>
            {stage < 3 ? '下一阶段' : '进入下一季'}
          </button>
        </div>
        <div className="fb good">{STEPS[stage].say}</div>
      </div>
    </div>
  );
};
