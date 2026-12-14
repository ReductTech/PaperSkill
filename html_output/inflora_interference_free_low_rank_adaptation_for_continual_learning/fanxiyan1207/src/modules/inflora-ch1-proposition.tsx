import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

export function InfloraProposition(_props: WidgetProps) {
  const [state, setState] = useState({ angle: 45, rank: 2 });

  // 计算投影效果
  const gradientAngle = state.angle;
  const projectionLength = Math.cos((gradientAngle - 30) * Math.PI / 180) * 0.85;

  return <div className="inflora-scene inflora-proposition">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`梯度方向 ${state.angle}°，投影到 B_t 行空间`}>
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="#27446e"/>
          </marker>
          <marker id="arrowhead-green" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="#228d5c"/>
          </marker>
          <marker id="arrowhead-orange" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="#f07e47"/>
          </marker>
        </defs>

        {/* 坐标系 */}
        <line x1="80" y1="300" x2="770" y2="300" stroke="#d7deea" strokeWidth="2"/>
        <line x1="425" y1="80" x2="425" y2="520" stroke="#d7deea" strokeWidth="2"/>

        {/* B_t 行空间（阴影区域）*/}
        <path d="M425 80 L770 200 L770 400 L425 520 Z" fill="#228d5c" opacity="0.08"/>
        <text x="680" y="300" fill="#228d5c" fontSize="32" fontWeight="800">span{`{b₁ᵗ,...,b${state.rank}ᵗ}`}</text>

        {/* B_t 基向量 */}
        <line x1="425" y1="300" x2="690" y2="220" stroke="#228d5c" strokeWidth="5" markerEnd="url(#arrowhead-green)"/>
        <text x="660" y="210" fill="#228d5c" fontSize="28" fontWeight="700">b₁ᵗ</text>

        {state.rank >= 2 && <>
          <line x1="425" y1="300" x2="690" y2="380" stroke="#228d5c" strokeWidth="5" markerEnd="url(#arrowhead-green)"/>
          <text x="660" y="400" fill="#228d5c" fontSize="28" fontWeight="700">b₂ᵗ</text>
        </>}

        {/* 原始梯度 ∆_W W_t */}
        <line
          x1="425" y1="300"
          x2={425 + 280 * Math.cos(gradientAngle * Math.PI / 180)}
          y2={300 - 280 * Math.sin(gradientAngle * Math.PI / 180)}
          stroke="#27446e" strokeWidth="6" markerEnd="url(#arrowhead)" strokeDasharray="8 4"/>
        <text
          x={425 + 300 * Math.cos(gradientAngle * Math.PI / 180)}
          y={300 - 300 * Math.sin(gradientAngle * Math.PI / 180) - 10}
          fill="#27446e" fontSize="28" fontWeight="700">∆_W W_t</text>

        {/* 投影后的梯度 */}
        <line
          x1="425" y1="300"
          x2={425 + projectionLength * 265}
          y2={300 - projectionLength * 265 * Math.tan(30 * Math.PI / 180)}
          stroke="#f07e47" strokeWidth="7" markerEnd="url(#arrowhead-orange)"/>
        <text
          x={425 + projectionLength * 285}
          y={300 - projectionLength * 285 * Math.tan(30 * Math.PI / 180) + 25}
          fill="#f07e47" fontSize="28" fontWeight="700">∆_A_t W_t</text>

        {/* 投影连线 */}
        <line
          x1={425 + 280 * Math.cos(gradientAngle * Math.PI / 180)}
          y1={300 - 280 * Math.sin(gradientAngle * Math.PI / 180)}
          x2={425 + projectionLength * 265}
          y2={300 - projectionLength * 265 * Math.tan(30 * Math.PI / 180)}
          stroke="#68778f" strokeWidth="2" strokeDasharray="4 4" opacity="0.5"/>

        <text x="425" y="555" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="700">
          投影矩阵 B_tᵀB_t 将更新限制在 span{`{b₁ᵗ,...,b${state.rank}ᵗ}`}
        </text>
      </svg>
    </div>

    <aside className="inflora-control-panel" style={{ gap: '10px' }}>
      <h2 style={{ marginBottom: '0' }}>子空间投影</h2>

      <label className="inflora-slider-label">
        <span>梯度方向</span><b>{state.angle}°</b>
      </label>
      <input
        type="range" min="15" max="85" step="1" value={state.angle}
        onChange={(e) => setState(s => ({ ...s, angle: Number(e.target.value) }))}
        aria-label="梯度方向"/>

      <div className="inflora-segment" role="group" aria-label="B_t 秩 r">
        {[2, 4, 8].map(r => (
          <button
            key={r}
            className={state.rank === r ? 'is-active' : ''}
            onClick={() => setState(s => ({ ...s, rank: r }))}>
            r = {r}
          </button>
        ))}
      </div>

      <div className="inflora-formula-strip" style={{ padding: '8px 12px', lineHeight: '1.18' }}>
        <SymbolHint meaning="更新 W_t 通过训练 A_t 实现">∆_{'{A_t}'} W_t</SymbolHint>
        {' = '}
        <SymbolHint meaning="原始对 W 的更新">∆_{'{W}'} W_t</SymbolHint>
        {' · '}
        <SymbolHint meaning="投影矩阵，将更新投影到 B_t 行空间">B_tᵀB_t</SymbolHint>
      </div>

      <div className="inflora-formula-strip is-result" style={{ padding: '8px 12px', lineHeight: '1.18' }}>
        训练
        <SymbolHint meaning="当前任务的维度增加矩阵">A_t</SymbolHint>
        {' ⟺ 在 '}
        <SymbolHint meaning="B_t 的 r 个行向量张成的子空间">span{`{b₁ᵗ,...,bᵣᵗ}`}</SymbolHint>
        {' 内微调 '}
        <SymbolHint meaning="预训练权重">W</SymbolHint>
      </div>

      <div className="inflora-dimension-ledger" style={{ gap: '6px' }}>
        <div style={{ padding: '7px 10px' }}>
          <span>B_t 形状</span>
          <strong>r × d_i = {state.rank} × d_i</strong>
        </div>
        <div style={{ padding: '7px 10px' }}>
          <span>子空间维度</span>
          <strong>{state.rank} 维</strong>
        </div>
      </div>

      <div className="inflora-feedback is-good" aria-live="polite" style={{ padding: '8px 12px', lineHeight: '1.2' }}>
        投影后更新方向位于 B_t 行空间内。r 越大，子空间越大，可表达的更新方向越多。
      </div>

      <p style={{ lineHeight: '1.2', margin: '0' }}>
        推导见 p.4 式(4)-(5)。箭头演示投影原理，非真实数据集梯度。
      </p>
    </aside>
  </div>;
}
