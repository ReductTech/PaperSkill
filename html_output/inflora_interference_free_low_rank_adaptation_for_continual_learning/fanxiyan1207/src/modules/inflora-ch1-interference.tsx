import React, { useState } from 'react';
import type { WidgetProps } from './registry';

const stages = [
  { value: .18, name: '轻压', detail: '木榫仍闭合，旧类判断保持稳定。' },
  { value: .52, name: '中压', detail: '共享受力面开始改形，旧接缝出现细小开度。' },
  { value: .86, name: '重压', detail: '旧载荷路径被改写，旧类判断翻成新类 C。' },
];

export function InfloraInterference(_props: WidgetProps) {
  const [pressure, setPressure] = useState(.52);
  const stage = pressure < .35 ? 0 : pressure < .72 ? 1 : 2;
  const gap = 2 + pressure * 34;
  const crack = stage === 2;

  return <div className="inflora-scene inflora-interference">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 760 590" role="img" aria-label={`雕刻压力 ${pressure.toFixed(2)}，旧接缝开度随压力变化`}>
        <rect x="24" y="480" width="712" height="58" rx="10" fill="#315264"/>
        <path d="M70 190 H330 V360 H70 Z" fill="#b9783f" stroke="#6d3d22" strokeWidth="6"/>
        <path d="M330 220 H410 V330 H330 Z" fill="#c98a4b" stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M410 220 H690 V${330 + gap} H410 Z`} fill="#d9a365" stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M410 ${255 + gap} H690 M410 ${305 + gap} H690`} stroke="#86542e" strokeWidth="4" opacity=".45"/>
        <path d={`M410 ${246 + gap / 2} l18 ${crack ? -24 : -8} 18 ${crack ? 36 : 13} 18 ${crack ? -28 : -8}`}
          fill="none" stroke={crack ? '#c43f52' : '#f07e47'} strokeWidth={crack ? 9 : 5} strokeLinecap="round"/>
        <g transform={`translate(${300 + pressure * 86} ${104 - pressure * 24}) rotate(${18 + pressure * 20})`}>
          <rect x="-15" y="-8" width="30" height="128" rx="6" fill="#476477"/>
          <path d="M-15 120 L0 150 L15 120 Z" fill="#d7deea" stroke="#68778f" strokeWidth="4"/>
          <rect x="-35" y="-28" width="70" height="24" rx="7" fill="#f07e47"/>
        </g>
        <circle cx="374" cy="275" r="30" fill="#f5f8f0" stroke="#27446e" strokeWidth="5"/>
        <text x="374" y="285" textAnchor="middle" fill="#27446e" fontSize="28" fontWeight="800">W</text>
        <text x="210" y="435" fill="#21324a" fontSize="28" fontWeight="700">共享参数上的持续改形</text>
        <text x="548" y="408" textAnchor="middle" fill={crack ? '#c43f52' : '#27446e'} fontSize="28" fontWeight="700">
          {crack ? '旧接缝开裂' : stage === 1 ? '接缝松动' : '旧接缝闭合'}
        </text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>雕刻压力</h2>
      <div className="inflora-pressure-value">{pressure.toFixed(2)}</div>
      <input aria-label="雕刻压力" type="range" min="0.18" max="0.86" step="0.01" value={pressure}
        onChange={(event) => setPressure(Number(event.target.value))}/>
      <div className="inflora-step-row">
        {stages.map((item, index) => <button key={item.name} className={stage === index ? 'is-active' : ''}
          onClick={() => setPressure(item.value)}>{item.name}</button>)}
      </div>
      <div className={`inflora-feedback ${crack ? 'is-danger' : stage === 1 ? 'is-warning' : 'is-good'}`} aria-live="polite">
        {stages[stage].detail}
      </div>
      <div className="inflora-judgment">
        <span>旧类判断</span>
        <strong>{crack ? 'A/B → C' : stage === 1 ? 'A/B 下滑' : 'A/B 稳定'}</strong>
      </div>
      <p>示意重点不是某个分数，而是同一共享权重持续改形会改写旧任务的判定路径。</p>
    </aside>
  </div>;
}
