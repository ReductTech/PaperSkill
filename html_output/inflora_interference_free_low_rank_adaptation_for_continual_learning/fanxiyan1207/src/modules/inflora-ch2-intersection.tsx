import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

export function InfloraIntersection(_props: WidgetProps) {
  const [state, setState] = useState({ angle: 45, mode: 'full' as 'nt' | 'mperp' | 'full' });

  // 计算交集区域大小（简化模型）
  const intersectionSize = Math.max(0.1, Math.sin(state.angle * Math.PI / 180) * 0.9);

  const modes = [
    { id: 'nt', label: '仅 N_t', oldSafe: false, newFit: true },
    { id: 'mperp', label: '仅 M_t⊥', oldSafe: true, newFit: false },
    { id: 'full', label: 'N_t ∩ M_t⊥', oldSafe: true, newFit: true },
  ];
  const current = modes.find(m => m.id === state.mode)!;

  return <div className="inflora-scene inflora-intersection">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`${current.label}，交集大小与夹角相关`}>
        {/* N_t 空间（蓝色） */}
        <ellipse cx="320" cy="295" rx="240" ry="160"
          fill="#27446e" opacity={state.mode === 'nt' || state.mode === 'full' ? 0.15 : 0.05}
          stroke="#27446e" strokeWidth="3"/>
        <text x="180" y="250" fill="#27446e" fontSize="32" fontWeight="800">N_t</text>
        <text x="180" y="285" fill="#27446e" fontSize="24">当前任务</text>
        <text x="180" y="315" fill="#27446e" fontSize="24">梯度空间</text>

        {/* M_t⊥ 空间（绿色，角度可调） */}
        <ellipse
          cx={320 + 150 * Math.cos(state.angle * Math.PI / 180)}
          cy={295 - 150 * Math.sin(state.angle * Math.PI / 180)}
          rx="240" ry="160"
          transform={`rotate(${-state.angle} ${320 + 150 * Math.cos(state.angle * Math.PI / 180)} ${295 - 150 * Math.sin(state.angle * Math.PI / 180)})`}
          fill="#228d5c" opacity={state.mode === 'mperp' || state.mode === 'full' ? 0.15 : 0.05}
          stroke="#228d5c" strokeWidth="3"/>
        <text x="520" y="180" fill="#228d5c" fontSize="32" fontWeight="800">M_t⊥</text>
        <text x="520" y="215" fill="#228d5c" fontSize="24">旧任务梯度</text>
        <text x="520" y="245" fill="#228d5c" fontSize="24">正交空间</text>

        {/* 交集区域（橙色高亮）*/}
        {state.mode === 'full' && (
          <ellipse cx="380" cy="270"
            rx={intersectionSize * 120}
            ry={intersectionSize * 80}
            fill="#f07e47" opacity="0.35" stroke="#f07e47" strokeWidth="4"/>
        )}

        {/* B_t 箭头指向交集 */}
        {state.mode === 'full' && (
          <>
            <line x1="380" y1="270" x2="450" y2="250" stroke="#f07e47" strokeWidth="5"/>
            <circle cx="450" cy="250" r="8" fill="#f07e47"/>
            <text x="460" y="255" fill="#f07e47" fontSize="28" fontWeight="800">B_t 行向量</text>
          </>
        )}

        {/* 状态标签 */}
        <g transform="translate(425 480)">
          <rect x="-180" y="-35" width="360" height="70" rx="8"
            fill={current.oldSafe && current.newFit ? '#228d5c' : '#f8faf5'}
            fillOpacity={current.oldSafe && current.newFit ? 0.15 : 1}
            stroke={current.oldSafe && current.newFit ? '#228d5c' : '#d7deea'} strokeWidth="2"/>
          <text y="-5" textAnchor="middle" fill={current.oldSafe ? '#228d5c' : '#c43f52'} fontSize="26" fontWeight="700">
            旧任务正交：{current.oldSafe ? '✓' : '✗'}
          </text>
          <text y="22" textAnchor="middle" fill={current.newFit ? '#228d5c' : '#c43f52'} fontSize="26" fontWeight="700">
            新任务可塑：{current.newFit ? '✓' : '✗'}
          </text>
        </g>
      </svg>
    </div>

    <aside className="inflora-control-panel" style={{ gap: '10px' }}>
      <h2 style={{ marginBottom: '0' }}>子空间交集</h2>

      <label className="inflora-slider-label">
        <span>空间夹角</span><b>{state.angle}°</b>
      </label>
      <input
        type="range" min="20" max="70" step="1" value={state.angle}
        onChange={(e) => setState(s => ({ ...s, angle: Number(e.target.value) }))}
        aria-label="空间夹角（模拟任务相似度）"/>

      <div className="inflora-segment" role="group" aria-label="B_t 构造模式">
        {modes.map(m => (
          <button
            key={m.id}
            className={state.mode === m.id ? 'is-active' : ''}
            onClick={() => setState(s => ({ ...s, mode: m.id as any }))}>
            {m.label}
          </button>
        ))}
      </div>

      <div className="inflora-formula-strip" style={{ padding: '8px 12px', lineHeight: '1.18' }}>
        <SymbolHint meaning="B_t 行向量张成的子空间">span{'{b₁ᵗ,...,bᵣᵗ}'}</SymbolHint>
        {' ⊆ '}
        <SymbolHint meaning="当前任务梯度空间（H_t 近似）">N_t</SymbolHint>
        {' ∩ '}
        <SymbolHint meaning="旧任务梯度正交空间">M_t⊥</SymbolHint>
      </div>

      <div className="inflora-dimension-ledger" style={{ gap: '6px' }}>
        <div style={{ padding: '7px 10px' }}>
          <span>N_t 来源</span>
          <strong>span(H_t) ≈ 新任务梯度</strong>
        </div>
        <div style={{ padding: '7px 10px' }}>
          <span>M_t 维护</span>
          <strong>DualGPM 保存旧任务信息</strong>
        </div>
      </div>

      <div className={`inflora-feedback ${current.oldSafe && current.newFit ? 'is-good' : 'is-warning'}`}
        aria-live="polite" style={{ padding: '8px 12px', lineHeight: '1.2' }}>
        {state.mode === 'nt' && '仅 N_t：新任务学得好，但可能侵入旧任务梯度方向，造成干扰。'}
        {state.mode === 'mperp' && '仅 M_t⊥：与旧任务正交，但缺少新任务需要的学习方向。'}
        {state.mode === 'full' && `交集同时满足两个条件。交集大小 ≈ ${(intersectionSize * 100).toFixed(0)}%（示意）。`}
      </div>

      <p style={{ lineHeight: '1.2', margin: '0' }}>
        p.4 §3.2.2 双重约束设计。椭圆和夹角是合成几何示意，非真实 d_i 维空间。
      </p>
    </aside>
  </div>;
}
