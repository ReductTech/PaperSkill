import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { StudyBackdrop } from './studyKit';

export function KnowledgeSeedingLab() {
  const [lambdaVal, setLambdaVal] = useState<number>(0.6); // on-policy fraction
  const [alphaVal, setAlphaVal] = useState<number>(0.5); // distillation vs LTI balance
  const [gammaVal, setGammaVal] = useState<number>(0.6); // semantic vs Levenshtein reward
  const [editDist, setEditDist] = useState<number>(3); // z(d_hat, d)
  const [semMatch, setSemMatch] = useState<boolean>(true);

  const seqLen = 12;
  const z0 = 6; // Levenshtein similarity threshold
  // Exact Eq. (4) from Section 3.3
  const rAbs = editDist <= z0 ? Math.max(0, 1 - editDist / seqLen) : 0;
  const rSem = semMatch ? 1 : 0;
  // Exact Eq. (3) from Section 3.3
  const rTotal = gammaVal * rSem + (1 - gammaVal) * rAbs;

  // Toy illustrative student alignment score based on lambda & alpha
  const onPolicyGain = 0.65 + 0.35 * Math.sin(Math.min(1, lambdaVal) * Math.PI * 0.72);
  const ksObjectiveNote =
    alphaVal > 0.85
      ? 'α 过高接近纯蒸馏：学生虽存下知识，却未学会模仿教师的采样调用路径（Table 1 移除模仿学习后 AIME-24 跌 2.4%）。'
      : editDist > z0 && !semMatch
        ? `编辑距离 z=${editDist} 超过阈值 z₀=${z0} 且语义不符：r_abs 与 r_sem 均归零，综合模仿奖励 r = 0.00。`
        : lambdaVal < 0.2
          ? 'λ 过低偏向离策略复制：更大容量的学生只背教师现成序列，参数利用率低且易产生暴露偏差。'
          : `向上自知识播种处于平衡区间：同策略比例 λ=${lambdaVal.toFixed(1)}，综合模仿奖励 r=${rTotal.toFixed(2)}，兼顾语义等价与采样对齐。`;

  const isHealthy = alphaVal <= 0.85 && lambdaVal >= 0.2 && rTotal >= 0.45;

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-stack">
        <div className="sleep-canvas-box" style={{ flex: '1 1 320px' }}>
          <svg viewBox="0 0 820 310" role="img" aria-label="自知识播种闭卷续写与奖励计算示意">
            <StudyBackdrop width={820} height={310} mode="sleep" />
            <text x="36" y="42" fill="#21324a" fontSize="22" fontWeight="800">
              书房闭卷续写测验：小教师（高频笔记）→ 大容量学生（低频新卷）
            </text>

            {/* Teacher sequence box */}
            <rect x="36" y="64" width="748" height="72" rx="12" fill="#eef3fb" stroke="#27446e" strokeWidth="2.5" />
            <text x="56" y="96" fill="#27446e" fontSize="20" fontWeight="800">
              教师采样梦境 d^(i)（前缀已遮蔽，供学生续写）
            </text>
            <text x="56" y="124" fill="#21324a" fontSize="19" fontWeight="600">
              [前缀提示 x] → 「低频块解锁低秩专家 A·B，冻结旧权重防遗忘」
            </text>

            {/* Student completion box */}
            <rect
              x="36"
              y="152"
              width="748"
              height="72"
              rx="12"
              fill={rTotal >= 0.5 ? '#e4f5ec' : '#fdecef'}
              stroke={rTotal >= 0.5 ? '#228d5c' : '#c43f52'}
              strokeWidth="2.5"
            />
            <text x="56" y="184" fill={rTotal >= 0.5 ? '#228d5c' : '#c43f52'} fontSize="20" fontWeight="800">
              学生自生成续写 d̂^(i)（同策略占比 λ={lambdaVal.toFixed(1)} · 语义{semMatch ? '等价' : '偏离'}）
            </text>
            <text x="56" y="212" fill="#21324a" fontSize="19" fontWeight="600">
              编辑距离 z(d̂, d) = {editDist}（阈值 z₀ = {z0}）→ r_abs = {rAbs.toFixed(2)}，r_sem = {rSem.toFixed(2)}
            </text>

            {/* Reward meter */}
            <text x="36" y="264" fill="#21324a" fontSize="20" fontWeight="800">
              模仿奖励 r = {rTotal.toFixed(2)}
            </text>
            <rect x="236" y="242" width="360" height="28" rx="8" fill="#ffffff" stroke="#c4b192" strokeWidth="2" />
            <rect
              x="238"
              y="244"
              width={Math.round(356 * rTotal)}
              height="24"
              rx="6"
              fill={rTotal >= 0.5 ? '#228d5c' : '#c43f52'}
            />
            <text x="616" y="264" fill="#27446e" fontSize="19" fontWeight="800">
              蒸馏权重 α={alphaVal.toFixed(1)}
            </text>
          </svg>
        </div>

        <div className="sleep-formula-box">
          <SymbolHint meaning="r(d̂; d)：学习模仿（LTI）的综合奖励，融合语义奖励与字符编辑距离奖励（公式 3）。">
            r(d̂; d)
          </SymbolHint>
          {' = '}
          <SymbolHint meaning="γ ∈ [0,1]：语义奖励与绝对编辑距离奖励之间的权衡系数。">γ</SymbolHint>
          {'·'}
          <SymbolHint meaning="r_sem ∈ {0,1}：由冻结语义奖励模型给出，语义一致为 1，否则为 0。">r<sub>sem</sub></SymbolHint>
          {' + (1−γ)·'}
          <SymbolHint meaning="r_abs：当编辑距离 z(d̂,d) ≤ z_0 时为 1 − z/max(|d̂|,|d|)，超过阈值则归零（公式 4）。">r<sub>abs</sub></SymbolHint>
          <br />
          <SymbolHint meaning="L_KS：知识播种总目标，最大化学生模仿奖励并最小化教师-学生分布散度 D（Section 3.3）。">
            L<sub>KS</sub>
          </SymbolHint>
          {' = 𝔼[(1−'}
          <SymbolHint meaning="α ∈ [0,1]：控制同策略分布蒸馏项与强化学习模仿项的相对强度。">α</SymbolHint>
          {')𝔼[r(y)] − α·D(LM'}
          <sub>θ</sub>
          {' ∥ LM'}
          <sub>θ<sub>exp</sub></sub>
          {')]'}
        </div>
      </div>

      <div className="sleep-panel">
        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>同策略采样比例 λ</span>
            <span className="sleep-slider-val">{lambdaVal.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={lambdaVal}
            onInput={(e) => setLambdaVal(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setLambdaVal(Number(e.target.value))}
            aria-label="同策略采样比例 lambda"
          />
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>蒸馏 vs 模仿权衡 α</span>
            <span className="sleep-slider-val">{alphaVal.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.1}
            value={alphaVal}
            onInput={(e) => setAlphaVal(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setAlphaVal(Number(e.target.value))}
            aria-label="蒸馏与模仿权衡 alpha"
          />
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>语义奖励权重 γ</span>
            <span className="sleep-slider-val">{gammaVal.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={gammaVal}
            onInput={(e) => setGammaVal(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setGammaVal(Number(e.target.value))}
            aria-label="语义奖励权重 gamma"
          />
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>编辑距离 z(d̂, d)（阈值 z₀=6）</span>
            <span className="sleep-slider-val">{editDist}</span>
          </div>
          <input
            type="range"
            min={0}
            max={9}
            step={1}
            value={editDist}
            onInput={(e) => setEditDist(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setEditDist(Number(e.target.value))}
            aria-label="Levenshtein 编辑距离"
          />
        </div>

        <div className="sleep-btn-row">
          <button
            type="button"
            className={`sleep-btn ${semMatch ? 'is-green is-active' : 'is-red is-active'}`}
            onClick={() => setSemMatch((v) => !v)}
          >
            语义判定 r_sem = {semMatch ? '1（等价）' : '0（偏离）'}
          </button>
          <span className="sleep-text sleep-muted">对齐度 {(onPolicyGain * 100).toFixed(0)}%</span>
        </div>

        <div className={`sleep-feedback ${isHealthy ? 'is-success' : 'is-danger'}`} aria-live="polite">
          {ksObjectiveNote}
        </div>
      </div>
    </div>
  );
}
