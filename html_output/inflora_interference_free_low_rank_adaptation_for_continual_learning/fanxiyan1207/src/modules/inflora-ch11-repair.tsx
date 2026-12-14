import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const guides = [
  { id: 'new', label: '仅 Nₜ', oldSafe: false, newFit: true },
  { id: 'safe', label: '仅 Mₜ⊥', oldSafe: true, newFit: false },
  { id: 'full', label: 'Nₜ ∩ Mₜ⊥', oldSafe: true, newFit: true },
];

export function InfloraRepair(_props: WidgetProps) {
  const [state, setState] = useState({ guide: 0, repaired: false });
  const guide = guides[state.guide];
  const oldClosed = state.repaired && guide.oldSafe;
  const newClosed = state.repaired && guide.newFit;
  const crack = 32 - (oldClosed ? 28 : 0);
  const gap = 28 - (newClosed ? 25 : 0);
  const success = oldClosed && newClosed;

  const selectGuide = (index: number) => setState({ guide: index, repaired: false });

  return <div className="inflora-scene inflora-repair">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`${guide.label}，夹紧状态${state.repaired ? '已施加' : '未施加'}，旧裂纹${oldClosed ? '闭合' : '存在'}，当前接头${newClosed ? '贴合' : '留缝'}`}>
        <rect x="24" y="505" width="802" height="48" rx="9" fill="#315264"/>
        <path d="M72 160 H320 V410 H72 Z" fill="#b9783f" stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M320 208 H430 V${346 + gap} H320 Z`} fill="#c98a4b" stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M430 208 H718 V${346 + gap} H430 Z`} fill={newClosed ? '#d9a365' : '#eadcc0'} stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M430 260 H718 M430 ${312 + gap} H718`} stroke="#86542e" strokeWidth="4" opacity=".45"/>
        <path d={`M430 184 H486 ${184 + crack} L548 ${196 - crack / 2} L610 ${184 + crack / 2} H718`}
          fill="none" stroke={oldClosed ? '#228d5c' : '#c43f52'} strokeWidth={oldClosed ? 6 : 10} strokeLinecap="round"/>
        <g transform={`translate(${470} ${92 - (state.repaired ? 18 : 0)}) rotate(${state.repaired ? -2 : -14})`}>
          <path d="M-42 18 L50 -10 L64 138 L-54 122 Z"
            fill={success ? '#228d5c' : guide.id === 'safe' ? '#f07e47' : '#c43f52'}
            stroke={success ? '#145f3d' : '#8e2337'} strokeWidth="5"/>
          <path d="M-30 44 L38 24 M-36 76 L46 56 M-40 108 L50 88" stroke="#fff4e4" strokeWidth="4" opacity=".72"/>
          <text x="4" y="77" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="800">Bₜ</text>
        </g>
        <g className={`inflora-clamp ${state.repaired ? 'is-applied' : ''}`} transform="translate(598 152)">
          <rect x="-15" y="0" width="30" height="250" rx="8" fill="#476477" stroke="#21324a" strokeWidth="4"/>
          <path d="M-52 20 H52 M-52 214 H52" stroke="#476477" strokeWidth="18" strokeLinecap="round"/>
          <rect x="-68" y="-15" width="136" height="34" rx="8" fill="#f07e47" stroke="#9a3f19" strokeWidth="4"/>
          <circle cx="0" cy="125" r="16" fill="#f0c75e" stroke="#7a5a1d" strokeWidth="3"/>
        </g>
        <g transform="translate(176 470)">
          <rect x="-60" y="-20" width="120" height="44" rx="9" fill="#f8edda" stroke="#92400e" strokeWidth="3"/>
          <text y="9" textAnchor="middle" fill={crack < 10 ? '#228d5c' : '#c43f52'} fontSize="28" fontWeight="800">
            裂纹 {crack}
          </text>
        </g>
        <g transform="translate(370 470)">
          <rect x="-60" y="-20" width="120" height="44" rx="9" fill="#f8edda" stroke="#92400e" strokeWidth="3"/>
          <text y="9" textAnchor="middle" fill={gap < 8 ? '#228d5c' : '#c43f52'} fontSize="28" fontWeight="800">
            缝隙 {gap}
          </text>
        </g>
        <text x="675" y="535" textAnchor="middle" fill="#f5f8f0" fontSize="28" fontWeight="700">机制示意</text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>后装木楔诊断</h2>
      <div className="inflora-guide-stack" role="group" aria-label="选择诊断木纹">
        {guides.map((item, index) => <button key={item.id}
          className={state.guide === index ? 'is-active' : ''}
          onClick={() => selectGuide(index)}>{item.label}</button>)}
      </div>
      <div className="inflora-repair-actions">
        <button className="inflora-primary" onClick={() => setState((value) => ({ ...value, repaired: true }))}>
          夹紧并修复
        </button>
        <button className="inflora-secondary" onClick={() => setState((value) => ({ ...value, repaired: false }))}>
          RESET
        </button>
      </div>
      <div className="inflora-formula-strip is-result">
        <SymbolHint meaning="B_t：当前任务的维度减少矩阵。">Bₜ</SymbolHint>
        {' ⊂ '}
        <SymbolHint meaning="N_t：由当前输入近似的当前任务梯度空间。">Nₜ</SymbolHint>
        {' ∩ '}
        <SymbolHint meaning="M_t^⊥：与旧任务梯度空间正交的残余空间。">Mₜ⊥</SymbolHint>
      </div>
      <div className="inflora-gauge-pair">
        <div className={oldClosed ? 'is-good' : 'is-danger'}>
          <span>旧接头裂纹</span><strong>{oldClosed ? '闭合' : '未修复'}</strong>
        </div>
        <div className={newClosed ? 'is-good' : 'is-danger'}>
          <span>当前接头贴合</span><strong>{newClosed ? '贴合' : '留缝'}</strong>
        </div>
      </div>
      <div className={`inflora-feedback ${success ? 'is-good' : state.repaired ? 'is-warning' : 'is-danger'}`} aria-live="polite">
        {!state.repaired
          ? `已选 ${guide.label}。施加夹具后，只有当保护与可塑性同时存在，两边才会一起闭合。`
          : success
            ? '交集木纹让旧裂纹与当前缝隙一起闭合：几何条件满足。'
            : guide.id === 'new'
              ? '当前接头贴合，但旧裂纹仍未闭合；缺少旧载荷保护。'
              : '旧裂纹闭合，但当前接头仍留缝；缺少当前任务的可塑方向。'}
      </div>
      <p>修复成功只表示 Bₜ 的几何条件满足，不表示任何数据集准确率必然提升。</p>
    </aside>
  </div>;
}
