import { useState } from 'react';
import { Tree } from './orchard-kit';

const SIGMA = [3.0, 2.4, 2.0, 1.7, 1.4, 1.15, 0.9, 0.7, 0.5, 0.35, 0.22, 0.12];
const TOTAL = SIGMA.reduce((a, b) => a + b, 0);
// 与作者实现一致：按奇异值本身的累计占比取秩（不是平方）。
const CUM: number[] = [];
SIGMA.reduce((run, e) => {
  const next = run + e;
  CUM.push(next / TOTAL);
  return next;
}, 0);

/** 技术页：按奇异值累计占比选有效秩 R。 */
export const S3Rank = () => {
  const [tau, setTau] = useState(0.99);
  const rank = Math.max(1, CUM.findIndex((v) => v >= tau) + 1);
  const kept = CUM[rank - 1];
  const removed = SIGMA.length - rank;
  const cut = removed / SIGMA.length;

  const baseY = 430;
  const barW = 42;
  const gap = 13;
  const x0 = 74;

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={`阈值 ${tau.toFixed(3)} 时保留 ${rank} 个方向，丢弃 ${removed} 个`}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />
          <line x1={x0 - 14} y1={baseY} x2={x0 + 12 * (barW + gap)} y2={baseY} stroke="#d7deea" strokeWidth="2" />
          {SIGMA.map((v, i) => {
            const h = (v / 3.0) * 300;
            const x = x0 + i * (barW + gap);
            const isKept = i < rank;
            return (
              <g key={i}>
                <rect x={x} y={baseY - h} width={barW} height={h} rx="6"
                  fill={isKept ? '#228d5c' : '#c9d3e0'} opacity={isKept ? 0.9 : 0.75} />
                <text x={x + barW / 2} y={baseY + 28} fontSize="20" textAnchor="middle" fill="#68778f">{i + 1}</text>
              </g>
            );
          })}
          <text x={x0} y={baseY - 316} fontSize="24" fontWeight="700" fill="#21324a">奇异值 σᵢ（示意谱）</text>
          <text x={x0} y={baseY + 62} fontSize="22" fill="#68778f">方向序号 · 绿色 = 保留进骨架</text>

          <g transform="translate(788,470)">
            <Tree x={0} y={0} scale={0.62} vigor={0.8} wither={0} fruits={2} thinTwigs={cut} />
          </g>
          <text x={700} y={516} fontSize="20" fill="#68778f" textAnchor="middle">剪掉细枝 ≈ 丢弃方向</text>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          <div className="row">
            <span>累计占比阈值 τ</span>
            <input type="range" min={0.9} max={0.999} step={0.001} value={tau} aria-label="累计占比阈值 τ"
              onChange={(e) => setTau(Number(e.target.value))} />
            <span className="val">{tau.toFixed(3)}</span>
          </div>
          <div className="kv">
            <span>保留有效秩 R</span><b className="big txt-green">{rank}</b>
          </div>
          <div className="kv">
            <span>前 R 个 σ 累计占比</span><b className="txt-blue">{(kept * 100).toFixed(1)}%</b>
          </div>
          <div className="kv">
            <span>交给新任务的方向</span><b className="txt-orange">{removed} / 12</b>
          </div>
        </div>
        <div className={`fb ${removed === 0 ? 'bad' : 'good'}`}>
          {removed === 0
            ? `τ = ${tau.toFixed(3)}：一个方向都不肯丢，历史把整棵树占满，新枝无处落脚。`
            : `τ = ${tau.toFixed(3)}：保留 ${rank} 个方向（σ 累计占比 ${(kept * 100).toFixed(1)}%），其余 ${removed} 个方向让给新任务。`}
        </div>
        <div className="txt muted">
          论文默认 τ = 0.99（附录 B.4 表 8，PDF 第 19 页）。τ 压到 0.95 时平均最终秩只有 39.6，精度掉到 84.16%——压缩过头会伤到旧任务。
        </div>
      </div>
    </div>
  );
};
