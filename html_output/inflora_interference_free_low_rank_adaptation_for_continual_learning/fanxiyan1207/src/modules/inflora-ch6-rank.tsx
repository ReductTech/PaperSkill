import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const singular = [4.2, 2.7, 1.3, 0.5];
const totalEnergy = singular.reduce((sum, value) => sum + value * value, 0);

export function InfloraRank(_props: WidgetProps) {
  const [rank, setRank] = useState(2);
  const retained = singular.slice(0, rank).reduce((sum, value) => sum + value * value, 0);
  const retainedRatio = retained / totalEnergy;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    setRank((value) => Math.max(1, Math.min(4, value + (event.key === 'ArrowRight' ? 1 : -1))));
  };

  return <div className="inflora-scene inflora-rank" tabIndex={0} onKeyDown={handleKeyDown}
    aria-label="秩选择，可用左右方向键切换">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`秩为 ${rank}，保留投影样本 ${Math.round(retainedRatio * 100)}% 的能量`}>
        <rect x="28" y="500" width="794" height="52" rx="9" fill="#315264"/>
        <text x="76" y="56" fill="#21324a" fontSize="28" fontWeight="700">合成的 5×4 投影样本 · 奇异值尺</text>
        {singular.map((value, index) => {
          const selected = index < rank;
          const x = 110 + index * 165;
          const height = value / singular[0] * 290;
          return <g key={value}>
            <rect x={x} y="110" width="96" height="340" rx="12" fill="#eadcc0" stroke="#92400e" strokeWidth="4"/>
            {[0, 1, 2, 3, 4, 5].map((tick) => <path key={tick}
              d={`M${x + 6} ${140 + tick * 52} H${x + (tick % 2 ? 31 : 48)}`} stroke="#92400e" strokeWidth="3"/>)}
            <rect x={x + 20} y={402 - height} width="56" height={height} rx="8"
              fill={selected ? '#228d5c' : '#b8c9a7'} stroke={selected ? '#145f3d' : '#76906a'} strokeWidth="3"/>
            <circle cx={x + 48} cy={402 - height - 13} r="10" fill={selected ? '#f0c75e' : '#d7deea'}
              stroke={selected ? '#7a5a1d' : '#68778f'} strokeWidth="3"/>
            <text x={x + 48} y="478" textAnchor="middle" fill={selected ? '#228d5c' : '#68778f'} fontSize="28" fontWeight="800">
              s{index + 1}={value.toFixed(1)}
            </text>
          </g>;
        })}
        <path d="M70 112 V440" stroke="#68778f" strokeWidth="4"/>
        <path d="M70 440 H650" stroke="#68778f" strokeWidth="4"/>
        <text x="710" y="535" textAnchor="middle" fill="#f5f8f0" fontSize="28" fontWeight="700">不显示准确率</text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>选几根主木纹</h2>
      <label className="inflora-slider-label"><span>秩 r</span><b>{rank}</b></label>
      <input aria-label="秩" type="range" min="1" max="4" step="1" value={rank}
        onChange={(event) => setRank(Number(event.target.value))}/>
      <div className="inflora-step-row">
        {[1, 2, 3, 4].map((value) => <button key={value} className={rank === value ? 'is-active' : ''}
          onClick={() => setRank(value)}>r={value}</button>)}
      </div>
      <div className="inflora-energy-meter" aria-label={`保留能量 ${Math.round(retainedRatio * 100)}%`}>
        <div><span>保留能量</span><strong>{Math.round(retainedRatio * 100)}%</strong></div>
        <i style={{ width: `${retainedRatio * 100}%` }}/>
      </div>
      <div className="inflora-dimension-ledger">
        <div>
          <span><SymbolHint meaning="B_t：当前任务的维度减少矩阵，预设计并冻结。">Bₜ</SymbolHint></span>
          <strong>
            <SymbolHint meaning="r：当前选择的秩与 B_t 行数。">r</SymbolHint> ×
            <SymbolHint meaning="d_i：线性层输入维度。">dᵢ</SymbolHint>
            {' = '}{rank} × 4
          </strong>
        </div>
        <div>
          <span><SymbolHint meaning="A_t：当前任务唯一可训练的维度增加矩阵。">Aₜ</SymbolHint></span>
          <strong>
            <SymbolHint meaning="d_o：线性层输出维度。">dₒ</SymbolHint> ×
            <SymbolHint meaning="r：当前选择的秩与 A_t 列数。">r</SymbolHint>
            {' = 3 × '}{rank}
          </strong>
        </div>
      </div>
      <div className="inflora-feedback is-good" aria-live="polite">
        前 {rank} 个奇异方向入选，累计 s² 得到 {Math.round(retainedRatio * 100)}%；衰减由边界两侧的 s_{rank} 与 s_{rank + 1} 决定。
      </div>
    </aside>
  </div>;
}
