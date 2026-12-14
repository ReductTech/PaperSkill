import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const baseEnergy = [0.92, 0.76, 0.61, 0.43];
const oldOverlap = [1, 0.9, 0.7, 0.48];

export function InfloraProjectionSvd(_props: WidgetProps) {
  const [state, setState] = useState({ overlap: 0.45, variant: 'Mperp' as 'M' | 'Mperp' });
  const residual = baseEnergy.map((value, index) => value * (1 - state.overlap * oldOverlap[index]));
  const top = residual
    .map((value, index) => ({ value, index }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 2)
    .map((item) => item.index);
  const kept = residual.reduce((sum, value) => sum + value, 0) / baseEnergy.reduce((sum, value) => sum + value, 0);

  return <div className="inflora-scene inflora-projection-svd">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`旧载荷重叠 ${state.overlap.toFixed(2)}，投影后保留 ${(kept * 100).toFixed(0)}% 木纹能量`}>
        <rect x="22" y="500" width="806" height="54" rx="9" fill="#315264"/>
        {[0, 1, 2, 3].map((index) => {
          const y = 58 + index * 72;
          const energy = baseEnergy[index];
          return <g key={`base-${index}`}>
            <rect x="70" y={y} width={530 * energy} height="44" rx="8" fill="#c98a4b" stroke="#6d3d22" strokeWidth="3"/>
            <path d={`M82 ${y + 12} Q190 ${y + 2} 315 ${y + 18} T570 ${y + 12}`} fill="none" stroke="#7d4b27" strokeWidth="2" opacity=".45"/>
            <text x="42" y={y + 31} fill="#68778f" fontSize="28" fontWeight="700">d{index + 1}</text>
          </g>;
        })}
        <g opacity={0.18 + state.overlap * 0.42}>
          <path d="M338 20 L620 20 L552 360 L268 360 Z" fill="#c43f52"/>
          <text x="445" y="196" textAnchor="middle" fill="#8e2337" fontSize="34" fontWeight="800" transform="rotate(-3 445 196)">
            旧载荷阴影
          </text>
        </g>
        <path d="M26 390 H824" stroke="#92400e" strokeWidth="5"/>
        {residual.map((energy, index) => {
          const y = 412 + index * 28;
          const selected = top.includes(index);
          return <g key={`res-${index}`}>
            <rect x="70" y={y} width={530 * energy} height="18" rx="7" fill={selected ? '#228d5c' : '#b8c9a7'}/>
            {selected && <>
              <circle cx={70 + 530 * energy + 18} cy={y + 9} r="10" fill="#f0c75e" stroke="#7a5a1d" strokeWidth="3"/>
              <text x={70 + 530 * energy + 42} y={y + 18} fill="#228d5c" fontSize="28" fontWeight="800">前 2 方向</text>
            </>}
          </g>;
        })}
        <text x="70" y="476" fill="#21324a" fontSize="28" fontWeight="700">投影后残余木纹：{top.map((index) => index + 1).join('、')} 入选</text>
        <text x="712" y="535" textAnchor="middle" fill="#f5f8f0" fontSize="28" fontWeight="700">合成木纹数据</text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>先移除，再挑主方向</h2>
      <label className="inflora-slider-label"><span>旧载荷重叠</span><b>{state.overlap.toFixed(2)}</b></label>
      <input aria-label="旧载荷重叠" type="range" min="0" max="0.9" step="0.01" value={state.overlap}
        onChange={(event) => setState((value) => ({ ...value, overlap: Number(event.target.value) }))}/>
      <div className="inflora-segment" role="group" aria-label="投影维护形式">
        <button className={state.variant === 'M' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, variant: 'M' }))}>用 Mₜ</button>
        <button className={state.variant === 'Mperp' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, variant: 'Mperp' }))}>用 Mₜ⊥</button>
      </div>
      <div className="inflora-formula-strip">
        {state.variant === 'M'
          ? <>
            <SymbolHint meaning="H_hat_t：投影后的当前任务输入矩阵，用于构造 B_t。">Ĥₜ</SymbolHint>
            {' = '}
            <SymbolHint meaning="H_t：当前任务全部输入向量拼成的矩阵。">Hₜ</SymbolHint>
            {' − '}
            <SymbolHint meaning="M_t：DualGPM 维护的旧任务梯度空间基。">Mₜ</SymbolHint>
            <SymbolHint meaning="M_t^T：旧任务梯度空间基的转置。">Mₜᵀ</SymbolHint>
            <SymbolHint meaning="H_t：当前任务输入矩阵。">Hₜ</SymbolHint>
          </>
          : <>
            <SymbolHint meaning="H_hat_t：投影后的当前任务输入矩阵。">Ĥₜ</SymbolHint>
            {' = '}
            <SymbolHint meaning="M_t^⊥：与旧任务梯度空间正交的残余空间基。">Mₜ⊥</SymbolHint>
            <SymbolHint meaning="(M_t^⊥)^T：残余空间基的转置。">(Mₜ⊥)ᵀ</SymbolHint>
            <SymbolHint meaning="H_t：当前任务输入矩阵。">Hₜ</SymbolHint>
          </>
        }
      </div>
      <div className="inflora-formula-strip is-result">
        <SymbolHint meaning="B_t：由主方向构造且冻结的维度减少矩阵。">Bₜ</SymbolHint>
        {' ← '}
        <SymbolHint meaning="U_t：对 Ĥ_t^T 做 SVD 得到的左奇异向量矩阵。">Uₜ</SymbolHint>
        {' 的前 2 行 · '}
        <SymbolHint meaning="r：低秩分支的秩，也是 B_t 的行数。">r</SymbolHint>
        {' = 2'}
      </div>
      <div className="inflora-feedback is-good" aria-live="polite">
        合成残余能量保留 {Math.round(kept * 100)}%。投影只留下旧载荷之外的分量，SVD 再从其中挑主方向。
      </div>
      <p>首个任务没有旧空间，因此 Ĥ₁ = H₁；本页能量条是明确标注的合成示意。</p>
    </aside>
  </div>;
}
