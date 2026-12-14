import React, { useEffect, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

export function InfloraProposition(_props: WidgetProps) {
  const [angle, setAngle] = useState(24);
  const [force, setForce] = useState(.85);
  const [showProjection, setShowProjection] = useState(true);
  const radians = angle * Math.PI / 180;
  const projected = force * Math.cos(radians);
  const outside = force * Math.sin(radians);
  const endX = 420 + Math.cos(radians) * 230 * force;
  const endY = 315 - Math.sin(radians) * 230 * force;
  const projX = 420 + Math.cos(radians) * 230 * projected;

  return <div className="inflora-scene inflora-proposition">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 760 590" role="img" aria-label={`施力角 ${angle} 度，有效行空间分量 ${projected.toFixed(2)}`}>
        <rect x="30" y="500" width="700" height="48" rx="9" fill="#315264"/>
        <path d="M85 315 H680" stroke="#c98a4b" strokeWidth="70" strokeLinecap="round"/>
        <path d="M120 296 H650 M120 334 H650" stroke="#7d4b27" strokeWidth="3" opacity=".45"/>
        <path d="M420 315 H680" stroke="#228d5c" strokeWidth="14" strokeDasharray="18 10"/>
        <path d={`M420 315 L${endX} ${endY}`} stroke="#c43f52" strokeWidth="12" strokeLinecap="round"/>
        <path d={`M${endX} ${endY} L${projX} 315`} stroke="#f07e47" strokeWidth="6" strokeDasharray="9 7"/>
        {showProjection && <>
          <path d="M420 315 H680" stroke="#228d5c" strokeWidth="24" opacity=".28"/>
          <path d={`M420 315 L${projX} 315`} stroke="#228d5c" strokeWidth="16" strokeLinecap="round"/>
          <circle cx={projX} cy="315" r="12" fill="#228d5c"/>
        </>}
        <circle cx="420" cy="315" r="18" fill="#27446e"/>
        <text x="548" y="286" textAnchor="middle" fill="#228d5c" fontSize="28" fontWeight="700">row(Bₜ) 木纹方向</text>
        <text x="600" y="116" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="700">
          有效更新 {projected.toFixed(2)}
        </text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>沿哪条木纹施力</h2>
      <label className="inflora-slider-label"><span>施力角度</span><b>{angle}°</b></label>
      <input aria-label="施力角度" type="range" min="0" max="90" step="1" value={angle}
        onChange={(event) => setAngle(Number(event.target.value))}/>
      <label className="inflora-slider-label"><span>施力大小</span><b>{force.toFixed(2)}</b></label>
      <input aria-label="施力大小" type="range" min="0.4" max="1.2" step="0.01" value={force}
        onChange={(event) => setForce(Number(event.target.value))}/>
      <button className={`inflora-secondary ${showProjection ? 'is-active' : ''}`}
        onClick={() => setShowProjection((value) => !value)}>{showProjection ? '隐藏投影' : '显示投影'}</button>
      <div className="inflora-formula-line">
        ΔW ∈ span{'{'}
        <SymbolHint meaning="b_i^t：B_t 的第 i 行向量，给出第 i 条可更新木纹方向。">b_i^t</SymbolHint>
        {'}'}; 训练 <SymbolHint meaning="A_t：当前任务唯一的可训练维度增加矩阵。">A_t</SymbolHint>
      </div>
      <div className={`inflora-feedback ${angle > 72 ? 'is-danger' : angle > 42 ? 'is-warning' : 'is-good'}`} aria-live="polite">
        {angle > 72
          ? `行空间外分量 ${outside.toFixed(2)} 不会进入有效权重变化。`
          : angle > 42
            ? `仍只保留投影 ${projected.toFixed(2)}，等价性限定在 row(Bₜ) 内。`
            : `作用方向几乎沿木纹，投影保留 ${projected.toFixed(2)}。`}
      </div>
    </aside>
  </div>;
}
