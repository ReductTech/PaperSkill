import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { ThemeVignette } from './cclip-cover-old';

const SAMPLES = [
  { id: 0, title: '蓝衣冲浪者', caption: 'man in blue wetsuit surfing', baseSim: [0.86, 0.24, 0.16], rawSim: [0.62, 0.48, 0.44] },
  { id: 1, title: '黑白毛小狗', caption: 'small dog with black-white coat', baseSim: [0.22, 0.88, 0.19], rawSim: [0.46, 0.64, 0.45] },
  { id: 2, title: '赛博跑车漂移', caption: 'delorean drifts on road', baseSim: [0.15, 0.21, 0.89], rawSim: [0.41, 0.43, 0.65] },
] as const;

export function CkcProjectorScene() {
  const [useProjector, setUseProjector] = useState(true);
  const [tau, setTau] = useState(0.1);
  const [focusIdx, setFocusIdx] = useState(0);

  const cur = SAMPLES[focusIdx];
  const sims = useProjector ? cur.baseSim : cur.rawSim;
  const exps = sims.map((s) => Math.exp(s / tau));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sumExp);
  const ckcLoss = -Math.log(Math.max(probs[focusIdx], 1e-6));

  const tone = !useProjector ? 'is-bad' : probs[focusIdx] > 0.8 ? 'is-good' : 'is-warn';
  const feedback = !useProjector
    ? '关闭投影器 h_ψ（退化为死板特征对齐）：正负样本相似度被拉平，无法同时适应新域结构，CLIP 与巩固损失相互打架。'
    : tau <= 0.2
    ? `开启 h_ψ 且 τ=${tau.toFixed(2)}：同图文对旧投影特征 z̃_${focusIdx + 1}^{t-1} 的对比概率达 ${(probs[focusIdx] * 100).toFixed(1)}%，2N 负例被有效推开！`
    : `τ=${tau.toFixed(2)} 偏大：相似度分布变平缓（正样本概率 ${(probs[focusIdx] * 100).toFixed(1)}%），推开错配负例的力度减弱。`;

  return (
    <div className="ppt-layout cclip-l07">
      <div className="cclip-l07-top">
        {/* Left: Light-table life/hybrid interaction */}
        <section className="cclip-lighttable">
          <div className="cclip-inline-header">
            <ThemeVignette mode="lighttable" accent="#7c3aed" label="对照看片台" />
            <div className="cclip-chip-row">
              <button
                type="button"
                className={`cclip-btn ${useProjector ? 'is-active' : ''}`}
                onClick={() => setUseProjector(true)}
              >
                开启投影器 h_ψ (CKC)
              </button>
              <button
                type="button"
                className={`cclip-btn ${!useProjector ? 'is-active-red' : ''}`}
                onClick={() => setUseProjector(false)}
              >
                关闭 h_ψ (死锁对齐)
              </button>
            </div>
          </div>

          <div className="cclip-sample-list" role="group" aria-label="选择看片台样张">
            {SAMPLES.map((s) => {
              const p = probs[s.id];
              const isPos = s.id === focusIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`cclip-sample-card ${isPos ? 'is-pos' : 'is-neg'}`}
                  onClick={() => setFocusIdx(s.id)}
                >
                  <div className="cclip-sample-meta">
                    <strong>{s.title}</strong>
                    <span>{s.caption}</span>
                  </div>
                  <div className="cclip-sample-score">
                    <span>{isPos ? '正样本对 (+)' : '批内负例 (−)'}</span>
                    <b>{(p * 100).toFixed(1)}%</b>
                  </div>
                </button>
              );
            })}
          </div>

          <label className="cclip-slider-inline">
            <span>
              对比温度 τ <strong>{tau.toFixed(2)}</strong>
            </span>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.05"
              value={tau}
              onInput={(e) => setTau(Number((e.target as HTMLInputElement).value))}
              onChange={(e) => setTau(Number(e.target.value))}
            />
          </label>
        </section>

        {/* Right: Formal CKC Equations & Computed Output */}
        <section className="cclip-ckc-formal">
          <div className="cclip-panel-title">投影空间对称 InfoNCE (Eq. 5–6)</div>
          <div className="cclip-eq-card">
            <div className="cclip-eq-line">
              <SymbolHint meaning="h̃ᵢᵗ：第 i 个样本在新模型下经投影器 h_ψ 映射、图文拼接并 L2 归一化后的特征向量。">
                h̃ᵢᵗ
              </SymbolHint>
              {' = Norm(['}
              <SymbolHint meaning="h_ψ：MLP 投影器 (Z→Z)，仅在训练期连接新旧空间，避免直接锁死编码器输出。">
                h_ψ
              </SymbolHint>
              {'('}
              <SymbolHint meaning="f_{θᵗ}(vᵢ), g_{φᵗ}(cᵢ)：新模型视觉与文本编码器特征。">
                f_θᵗ(vᵢ), g_φᵗ(cᵢ)
              </SymbolHint>
              {'])'}
            </div>
            <div className="cclip-eq-line">
              <SymbolHint meaning="z̃ᵢᵗ⁻¹：第 i 个样本在冻结旧模型上的图文拼接归一化特征，作为巩固锚点。">
                z̃ᵢᵗ⁻¹
              </SymbolHint>
              {' = Norm(['}
              <SymbolHint meaning="f_{θᵗ⁻¹}(vᵢ), g_{φᵗ⁻¹}(cᵢ)：上一阶段冻结模型输出。">
                f_θᵗ⁻¹(vᵢ), g_φᵗ⁻¹(cᵢ)
              </SymbolHint>
              {'])'}
            </div>
            <div className="cclip-eq-main">
              <SymbolHint meaning="L_CKCᵗ：在批内 2N 个投影实例间计算的对称对比巩固损失，与 L_CLIPᵗ 相加。">
                ℒᵗ
              </SymbolHint>
              {' = '}
              <SymbolHint meaning="对比知识巩固损失 (Eq. 5)：拉近同对 h̃ᵢᵗ 与 z̃ᵢᵗ⁻¹，推开其他 2N-1 个负实例。">
                ℒ_CKCᵗ
              </SymbolHint>
              {' + '}
              <SymbolHint meaning="原始 CLIP 对称图文对比损失 (Eq. 6)：直接驱动新域图文对齐。">
                ℒ_CLIPᵗ
              </SymbolHint>
            </div>
          </div>

          <div className="cclip-ckc-readout">
            <div>
              <span>合成算例 L_CKC (越低越对齐 ↓)</span>
              <strong style={{ color: useProjector ? '#228d5c' : '#c43f52' }}>{ckcLoss.toFixed(3)}</strong>
            </div>
            <div>
              <span>正对匹配概率 (N=3 演示)</span>
              <strong style={{ color: '#27446e' }}>{(probs[focusIdx] * 100).toFixed(1)}%</strong>
            </div>
          </div>
        </section>
      </div>

      <div className={`cclip-feedback ${tone}`} aria-live="polite">
        {feedback}
      </div>
    </div>
  );
}
