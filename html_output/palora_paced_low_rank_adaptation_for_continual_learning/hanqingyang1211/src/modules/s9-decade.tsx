import { useState } from 'react';
import { Tree } from './orchard-kit';

const SEASONS = 20;
const RANKS = Array.from({ length: SEASONS }, (_, i) => Math.min(30, 6 + 4 * i));
const FIXED_FORGET = RANKS.reduce((sum, r) => sum + r / 2, 0);

/** 应用页：二十季之后，固定步长与按秩节律的果园对比。 */
export const S9Decade = () => {
  const [c, setC] = useState(4);
  const pacedForget = SEASONS * (c / 2);
  const forgetIndex = Math.min(100, (pacedForget / FIXED_FORGET) * 100);
  const growth = Math.min(160, Math.sqrt(c / 4) * 100);
  const pacedWither = Math.min(0.85, 0.12 + forgetIndex / 140);

  const verdict = c <= 2
    ? `预算 c = ${c}：累计遗忘指数只有 ${forgetIndex.toFixed(0)}（固定分母为 100），老枝几乎完好；但新枝只有基准的 ${growth.toFixed(0)}%，可塑性被压得太低。`
    : c >= 7
      ? `预算 c = ${c}：新枝长到基准的 ${growth.toFixed(0)}%，但累计遗忘指数升到 ${forgetIndex.toFixed(0)}，开始挤占老枝。`
      : `预算 c = ${c}：累计遗忘指数 ${forgetIndex.toFixed(0)}（固定分母为 100），新枝约为基准的 ${growth.toFixed(0)}%——接近论文默认 C = 4 的折中。`;

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={`二十季后对比：固定步长老枝枯萎，预算 ${c} 的按秩节律保留更多老枝`}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />
          <line x1="440" y1="52" x2="440" y2="520" stroke="#d7deea" strokeWidth="2" strokeDasharray="8 8" />

          <text x="440" y="26" textAnchor="middle" fontSize="17" fill="#8b97ab">教学模拟（非论文实测）</text>
          <text x="220" y="52" textAnchor="middle" fontSize="24" fontWeight="800" fill="#c43f52">固定分母 s = 1</text>
          <text x="220" y="82" textAnchor="middle" fontSize="20" fill="#68778f">累计遗忘指数 100（基准）</text>
          <Tree x={220} y={470} scale={1.15} vigor={0.5} wither={0.88} fruits={0} thinTwigs={0.2} />
          <rect x="120" y="490" width="200" height="40" rx="9" fill="#c43f52" opacity="0.1" />
          <text x="220" y="517" textAnchor="middle" fontSize="19" fill="#c43f52">老枝大面积枯死</text>

          <text x="660" y="52" textAnchor="middle" fontSize="24" fontWeight="800" fill="#228d5c">按秩分母 s = √(R/c)</text>
          <text x="660" y="82" textAnchor="middle" fontSize="20" fill="#68778f">累计遗忘指数 {forgetIndex.toFixed(0)}</text>
          <Tree x={660} y={470} scale={1.15} vigor={0.86} wither={pacedWither} fruits={5} thinTwigs={0} />
          <rect x="560" y="490" width="200" height="40" rx="9" fill="#228d5c" opacity="0.1" />
          <text x="660" y="517" textAnchor="middle" fontSize="19" fill="#228d5c">骨架与旧果保住</text>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          <div className="row">
            <span>预算系数 c</span>
            <input type="range" min={1} max={8} step={1} value={c} aria-label="预算系数 c"
              onChange={(e) => setC(Number(e.target.value))} />
            <span className="val">{c}</span>
          </div>
          <div className="meter">
            <div className="meter-label"><span>累计遗忘指数（固定分母 = 100）</span><b className="txt-red">{forgetIndex.toFixed(0)}</b></div>
            <div className="meter-track"><div className="meter-fill is-bad" style={{ width: `${forgetIndex}%` }} /></div>
          </div>
          <div className="meter">
            <div className="meter-label"><span>新枝长势（以 c=4 为 100）</span><b className="txt-blue">{growth.toFixed(0)}</b></div>
            <div className="meter-track"><div className="meter-fill is-guidance" style={{ width: `${Math.min(100, growth / 1.6)}%` }} /></div>
          </div>
        </div>

        <div className={`fb ${c <= 2 || c >= 7 ? '' : 'good'}`}>{verdict}</div>

        <div className="txt muted">
          论文的实测里 C 从 2.25 变到 6.25，精度只在 88.70–88.92 间波动；真正的取舍是稳定与可塑，而不是把某一项拉到极端。
        </div>
      </div>
    </div>
  );
};
