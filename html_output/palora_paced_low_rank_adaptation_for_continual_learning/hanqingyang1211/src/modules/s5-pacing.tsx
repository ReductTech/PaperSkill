import { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

const C = 4;

/** 技术页：预算约束下的最优步长 s* = √(R/C)。 */
export const S5Pacing = () => {
  const [rank, setRank] = useState(4);
  const [step, setStep] = useState(1.0);

  const star = Math.sqrt(rank / C);
  const over = rank / (C * step * step);
  const progress = 0.5 / step;
  const x0 = 96;
  const x1 = 742;
  const y0 = 430;
  const yTop = 84;
  const sx = (v: number) => x0 + ((v - 0.5) / 5.5) * (x1 - x0);
  const sy = (v: number) => y0 - (Math.min(4, v) / 4) * (y0 - yTop);

  const curve = Array.from({ length: 120 }, (_, i) => {
    const s = 0.5 + (i / 119) * 5.5;
    return `${sx(s).toFixed(1)},${sy(rank / (C * s * s)).toFixed(1)}`;
  }).join(' ');

  // 用未四舍五入的比值判定，避免 0.92/1.45 这类人为区间
  const state = over > 1 + 1e-9 ? 'over' : Math.abs(over - 1) <= 0.02 ? 'budget' : 'under';

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={`有效秩 ${rank} 时最优分母 ${star.toFixed(2)}，当前分母 ${step}`}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />

          <rect x={sx(star)} y={yTop} width={x1 - sx(star)} height={y0 - yTop} fill="#228d5c" opacity="0.07" />
          <text x={sx(star) + 14} y={yTop + 28} fontSize="21" fill="#228d5c" fontWeight="700">满足预算的区间</text>

          <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="#d7deea" strokeWidth="2" />
          <line x1={x0} y1={y0} x2={x0} y2={yTop} stroke="#d7deea" strokeWidth="2" />
          <line x1={x0} y1={sy(1)} x2={x1} y2={sy(1)} stroke="#f07e47" strokeWidth="3" strokeDasharray="10 8" />
          <text x={x1 - 8} y={sy(1) - 12} fontSize="21" textAnchor="end" fill="#f07e47" fontWeight="700">预算线（遗忘 = 预算）</text>

          <polyline points={curve} fill="none" stroke="#c43f52" strokeWidth="4" />
          <text x={sx(0.62)} y={sy(rank / (C * 0.36)) - 12} fontSize="22" fill="#c43f52">每步遗忘 / 预算</text>

          <line x1={sx(star)} y1={yTop} x2={sx(star)} y2={y0} stroke="#228d5c" strokeWidth="3" strokeDasharray="8 8" />
          <text x={sx(star)} y={y0 + 70} fontSize="22" textAnchor="middle" fill="#228d5c" fontWeight="700">s* = {star.toFixed(2)}</text>

          <line x1={sx(step)} y1={yTop + 8} x2={sx(step)} y2={y0} stroke="#27446e" strokeWidth="4" />
          <circle cx={sx(step)} cy={sy(over)} r="10" fill="#27446e" stroke="#ffffff" strokeWidth="3" />

          {[0.5, 1, 2, 3, 4, 5, 6].map((v) => (
            <text key={v} x={sx(v)} y={y0 + 30} fontSize="20" textAnchor="middle" fill="#68778f">{v}</text>
          ))}
          <text x={(x0 + x1) / 2} y={y0 + 106} fontSize="21" textAnchor="middle" fill="#68778f">步长分母 s（实际步长 ≈ η/s）</text>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          <div className="row">
            <span>有效秩 R</span>
            <input type="range" min={1} max={16} step={1} value={rank} aria-label="有效秩 R"
              onChange={(e) => setRank(Number(e.target.value))} />
            <span className="val">{rank}</span>
          </div>
          <div className="row">
            <span>当前分母 s</span>
            <input type="range" min={0.5} max={6} step={0.1} value={step} aria-label="当前步长分母 s"
              onChange={(e) => setStep(Number(e.target.value))} />
            <span className="val">{step.toFixed(1)}</span>
          </div>
          <div className="kv"><span>最优分母 s*</span><b className="big txt-green">{star.toFixed(2)}</b></div>
          <div className="kv"><span>遗忘 / 预算</span><b className={over > 1 ? 'txt-red' : 'txt-green'}>{over.toFixed(3)}</b></div>
          <div className="kv"><span>相对进度（s=0.5 记为 1）</span><b className="txt-blue">{progress.toFixed(2)}</b></div>
        </div>

        <div className="card pad formula-block">
          <div className="formula">
            <SymbolHint meaning="s*：预算约束下最优的步长分母，等价于最优幅度限制强度。">s*</SymbolHint>
            {' = √('}
            <SymbolHint meaning="R：历史累积更新的有效秩，由 SVD 奇异值累计占比阈值 τ 选出。">R</SymbolHint>
            {' / '}
            <SymbolHint meaning="c：理论预算系数；实现中为大写 C，论文默认 C = 4。">c</SymbolHint>
            {')'}
          </div>
          <div className="txt muted">
            B 的梯度乘子是 1/√(R/C)。分母 s* 越大，实际步长（≈ η/s）越小：历史越厚，放行越少。
          </div>
        </div>

        <div className={`fb ${state === 'budget' ? 'good' : state === 'over' ? 'bad' : ''}`}>
          {state === 'over'
            ? `s = ${step.toFixed(1)} 小于 s* = ${star.toFixed(2)}：每步遗忘是预算的 ${over.toFixed(2)} 倍，旧枝仍在下滑。`
            : state === 'budget'
              ? `s = ${step.toFixed(1)} 恰好落在 s* = ${star.toFixed(2)}：每步遗忘刚好等于预算，进度保住得最多。`
              : `s = ${step.toFixed(1)} 大于 s* = ${star.toFixed(2)}：预算已满足，但进度只剩 ${progress.toFixed(2)}，过度保守。`}
        </div>
      </div>
    </div>
  );
};
