import { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

/** 技术页：把 d 维参数空间压成二维，展示泄漏随 s、R 的变化。 */
export const S2Leak = () => {
  const [s, setS] = useState(1.0);
  const [rank, setRank] = useState(4);
  const forget = rank / (2 * s * s);
  const progress = 1 / s;
  const band = Math.min(30, 4 + forget * 5);

  const cx = 300;
  const cy = 300;
  const radius = 176;
  const spokes = Array.from({ length: rank }, (_, i) => {
    const spread = rank === 1 ? 0 : (i / (rank - 1) - 0.5) * 1.15;
    return spread;
  });
  const arrowAngle = -Math.PI / 2 + 0.62;
  const ax = cx + Math.cos(arrowAngle) * 132;
  const ay = cy + Math.sin(arrowAngle) * 132;
  const sComp = 132 * Math.cos(0.62);

  const verdict = s < 1.4
    ? `分母偏小（实际步长大）：每步遗忘 ${forget.toFixed(2)}，红色泄漏带变厚，旧枝持续受击。`
    : s <= 2.6
      ? `分母适中：每步遗忘降到 ${forget.toFixed(2)}，进度仍有 ${progress.toFixed(2)}。`
      : `分母偏大（实际步长小）：遗忘只剩 ${forget.toFixed(2)}，但每步进度也被压到 ${progress.toFixed(2)}，任务一多就学不动。`;

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={`有效秩 ${rank}、步长 ${s} 时的泄漏示意`}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />
          <circle cx={cx} cy={cy} r={radius} fill="#ffffff" stroke="#d7deea" strokeWidth="2" />
          <line x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} stroke="#d7deea" strokeWidth="2" strokeDasharray="8 8" />
          <line x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} stroke="#d7deea" strokeWidth="2" strokeDasharray="8 8" />

          <g stroke="#c43f52" strokeLinecap="round" opacity="0.22">
            {spokes.map((spread, i) => {
              const a = -Math.PI / 2 + spread;
              return <line key={i} x1={cx} y1={cy}
                x2={cx + Math.cos(a) * radius * 0.94} y2={cy + Math.sin(a) * radius * 0.94}
                strokeWidth={band} />;
            })}
          </g>
          <g stroke="#21324a" strokeWidth="2.5" opacity="0.55">
            {spokes.map((spread, i) => {
              const a = -Math.PI / 2 + spread;
              return <line key={i} x1={cx} y1={cy}
                x2={cx + Math.cos(a) * radius * 0.94} y2={cy + Math.sin(a) * radius * 0.94} />;
            })}
          </g>

          <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="#27446e" strokeWidth="9" strokeLinecap="round" />
          <circle cx={ax} cy={ay} r="10" fill="#27446e" />
          <line x1={cx} y1={cy} x2={cx} y2={cy - sComp} stroke="#27446e" strokeWidth="3" strokeDasharray="10 8" opacity="0.75" />

          <text x={cx + 22} y={cy + radius + 46} fontSize="24" fontWeight="700" fill="#c43f52">历史子空间 S（{rank} 个方向）</text>
          <text x={cx + 132} y={cy - 132} fontSize="24" fontWeight="700" fill="#27446e">零空间</text>
          <text x={ax + 18} y={ay + 10} fontSize="24" fill="#27446e">新任务更新</text>

          <g transform="translate(618,48)">
            <rect x="0" y="0" width="212" height="150" rx="16" fill="#ffffff" opacity="0.94" stroke="#d7deea" />
            <text x="18" y="34" fontSize="22" fill="#68778f">每步遗忘</text>
            <text x="18" y="72" fontSize="30" fontWeight="800" fill="#c43f52">{forget.toFixed(2)}</text>
            <text x="18" y="108" fontSize="22" fill="#68778f">每步进度</text>
            <text x="118" y="108" fontSize="26" fontWeight="800" fill="#27446e">{progress.toFixed(2)}</text>
          </g>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          <div className="row">
            <span>步长分母 s</span>
            <input type="range" min={0.5} max={4} step={0.1} value={s} aria-label="步长分母 s"
              onChange={(e) => setS(Number(e.target.value))} />
            <span className="val">{s.toFixed(1)}</span>
          </div>
          <div className="row">
            <span>有效秩 R</span>
            <input type="range" min={2} max={10} step={1} value={rank} aria-label="有效秩 R"
              onChange={(e) => setRank(Number(e.target.value))} />
            <span className="val">{rank}</span>
          </div>
        </div>

        <div className="card pad formula-block">
          <div className="formula">
            E[ΔL] = η²<SymbolHint meaning="R：历史累积更新的有效秩，任务越多通常越大。">R</SymbolHint>Γ² / (2
            <SymbolHint meaning="s：步长分母，等价于更新幅度限制的强度。">s</SymbolHint>²)
          </div>
          <div className="txt muted">
            s 越大，实际步长（≈ η/s）越小：遗忘按 1/s² 衰减，进度按 1/s 下降。所以 s 不是越大越好，
            而要随历史有效秩 R 一起定。
          </div>
        </div>

        <div className={`fb ${s < 1.4 ? 'bad' : ''}`}>{verdict}</div>
      </div>
    </div>
  );
};
