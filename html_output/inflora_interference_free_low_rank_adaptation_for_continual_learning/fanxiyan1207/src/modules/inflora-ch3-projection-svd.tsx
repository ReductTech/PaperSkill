import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

// 合成示意数据：4个方向的能量分布（奇异值平方，合成）
const SIGMA2 = [0.52, 0.28, 0.13, 0.07]; // sum=1.0

export function InfloraProjectionSVD(_props: WidgetProps) {
  const [rank, setRank] = useState(2);
  const [projMode, setProjMode] = useState<'mt' | 'mperp'>('mt');

  const energy = SIGMA2.slice(0, rank).reduce((a, b) => a + b, 0);
  const energyPct = (energy * 100).toFixed(0);

  // SVD 步骤高亮
  const steps = [
    { id: 1, label: '步骤 1：投影', formula: projMode === 'mt'
        ? 'Ĥ_t = H_t − M_t M_tᵀH_t'
        : 'Ĥ_t = M_t⊥(M_t⊥)ᵀH_t',
      color: '#c43f52', desc: '去除落在旧任务梯度空间 M_t 内的分量' },
    { id: 2, label: '步骤 2：SVD', formula: 'SVD(Ĥ_tᵀ) = V_t Σ_t U_t',
      color: '#27446e', desc: '对投影后矩阵做奇异值分解，提取主方向' },
    { id: 3, label: '步骤 3：取 B_t', formula: 'B_t = (U_t)_r',
      color: '#228d5c', desc: `取 U_t 前 r=${rank} 行，即能量最大的方向` },
  ];

  return (
    <div className="inflora-scene inflora-projection-svd">
      <div className="inflora-main-visual">
        <svg viewBox="0 0 850 590" role="img" aria-label="B_t 三步构造流程">
          <defs>
            <marker id="arr" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
              <polygon points="0 0,10 3,0 6" fill="#68778f"/>
            </marker>
          </defs>

          {/* 流程箭头连接线 */}
          <line x1="195" y1="145" x2="250" y2="145" stroke="#d7deea" strokeWidth="3" markerEnd="url(#arr)"/>
          <line x1="460" y1="145" x2="510" y2="145" stroke="#d7deea" strokeWidth="3" markerEnd="url(#arr)"/>

          {/* ── 步骤1：H_t → Ĥ_t ── */}
          <rect x="30" y="80" width="165" height="130" rx="10" fill="#fff3f5" stroke="#c43f52" strokeWidth="2.5"/>
          <text x="112" y="108" textAnchor="middle" fill="#c43f52" fontSize="22" fontWeight="800">输入 H_t</text>
          {/* 矩阵格示意 n×d_i */}
          {[0,1,2,3].map(i =>
            [0,1,2].map(j => (
              <rect key={`h${i}${j}`} x={42+j*38} y={120+i*18} width="32" height="13" rx="2"
                fill="#c43f52" opacity={0.12 + 0.06*i}/>
            ))
          )}
          <text x="112" y="208" textAnchor="middle" fill="#c43f52" fontSize="18">n × d_i</text>

          <rect x="255" y="80" width="200" height="130" rx="10"
            fill={projMode === 'mt' ? '#fff3f5' : '#f0fff7'} stroke="#c43f52" strokeWidth="2.5"/>
          <text x="355" y="108" textAnchor="middle" fill="#c43f52" fontSize="22" fontWeight="800">投影 Ĥ_t</text>
          <text x="355" y="135" textAnchor="middle" fill="#68778f" fontSize="16">
            {projMode === 'mt' ? '= H_t − M_t M_tᵀH_t' : '= M_t⊥(M_t⊥)ᵀH_t'}
          </text>
          {[0,1,2,3].map(i =>
            [0,1,2].map(j => (
              <rect key={`hh${i}${j}`} x={268+j*38} y={150+i*18} width="32" height="13" rx="2"
                fill={projMode === 'mt' ? '#c43f52' : '#228d5c'} opacity={0.1 + 0.06*j}/>
            ))
          )}
          <text x="355" y="208" textAnchor="middle" fill="#c43f52" fontSize="18">n × d_i（旧方向已清零）</text>

          {/* ── 步骤2：SVD ── */}
          <line x1="355" y1="210" x2="355" y2="255" stroke="#d7deea" strokeWidth="3" markerEnd="url(#arr)"/>
          <rect x="255" y="260" width="200" height="100" rx="10" fill="#eef3fc" stroke="#27446e" strokeWidth="2.5"/>
          <text x="355" y="288" textAnchor="middle" fill="#27446e" fontSize="22" fontWeight="800">SVD 分解</text>
          <text x="355" y="312" textAnchor="middle" fill="#27446e" fontSize="17">Ĥ_tᵀ = V_t Σ_t U_t</text>
          <text x="355" y="352" textAnchor="middle" fill="#68778f" fontSize="16">d_i × n → U_t: d_i × d_i</text>

          {/* ── 步骤3：B_t ── */}
          <line x1="355" y1="362" x2="355" y2="402" stroke="#d7deea" strokeWidth="3" markerEnd="url(#arr)"/>
          <rect x="255" y="408" width="200" height="100" rx="10" fill="#f0fff7" stroke="#228d5c" strokeWidth="2.5"/>
          <text x="355" y="435" textAnchor="middle" fill="#228d5c" fontSize="22" fontWeight="800">B_t = (U_t)_r</text>
          <text x="355" y="460" textAnchor="middle" fill="#228d5c" fontSize="17">取前 r={rank} 行</text>
          <text x="355" y="500" textAnchor="middle" fill="#68778f" fontSize="16">{rank} × d_i</text>

          {/* ── 能量条 ── */}
          <rect x="515" y="80" width="300" height="430" rx="10" fill="#f8faf5" stroke="#d7deea" strokeWidth="1.5"/>
          <text x="665" y="112" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="800">奇异值能量</text>
          <text x="665" y="136" textAnchor="middle" fill="#68778f" fontSize="17">（合成示意，非论文数据）</text>
          {SIGMA2.map((s, i) => {
            const kept = i < rank;
            const barW = s * 230;
            const y = 155 + i * 72;
            return (
              <g key={i}>
                <text x="530" y={y+22} fill={kept ? '#228d5c' : '#68778f'} fontSize="20" fontWeight={kept ? '700':'400'}>
                  σ_{i+1}²
                </text>
                <rect x="570" y={y+5} width={barW} height="28" rx="4"
                  fill={kept ? '#228d5c' : '#c8d8c8'} opacity={kept ? 0.85 : 0.35}/>
                <text x={576+barW} y={y+24} fill={kept ? '#228d5c' : '#68778f'} fontSize="17">
                  {(s*100).toFixed(0)}%
                </text>
              </g>
            );
          })}
          <text x="665" y="456" textAnchor="middle" fill="#228d5c" fontSize="22" fontWeight="800">
            保留 {energyPct}% 能量
          </text>
        </svg>
      </div>

      <aside className="inflora-control-panel" style={{ gap: '10px' }}>
        <h2 style={{ marginBottom: '0' }}>投影 → SVD → B_t</h2>

        <div className="inflora-segment" role="group" aria-label="投影形式">
          <button className={projMode === 'mt' ? 'is-active' : ''}
            onClick={() => setProjMode('mt')}>维护 M_t</button>
          <button className={projMode === 'mperp' ? 'is-active' : ''}
            onClick={() => setProjMode('mperp')}>维护 M_t⊥</button>
        </div>

        <label className="inflora-slider-label">
          <span>秩 r（B_t 行数）</span><b>{rank}</b>
        </label>
        <input type="range" min="1" max="4" step="1" value={rank}
          onChange={e => setRank(Number(e.target.value))}
          aria-label="秩 r"/>

        {steps.map(step => (
          <div key={step.id} className="inflora-formula-strip"
            style={{ padding: '7px 10px', borderLeft: `4px solid ${step.color}`, lineHeight: '1.18' }}>
            <strong style={{ color: step.color }}>{step.label}</strong>
            <br/>
            <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>{step.formula}</span>
            <br/>
            <span style={{ color: '#68778f', fontSize: '12px' }}>{step.desc}</span>
          </div>
        ))}

        <div className="inflora-formula-strip is-result" style={{ padding: '7px 10px', lineHeight: '1.2' }}>
          <SymbolHint meaning="B_t 行向量张成的更新子空间（r×d_i）">B_t</SymbolHint>
          {' 形状：'}
          <strong>{rank} × d_i</strong>，保留
          <SymbolHint meaning="前 r 个奇异向量捕获的输入方向信息比例（合成数值）">
            {energyPct}%
          </SymbolHint>
          {' 能量'}
        </div>

        <p style={{ lineHeight: '1.2', margin: '0', fontSize: '12px', color: '#68778f' }}>
          来源：p.5 式(6)–(8)。首任务 M_1 为空，Ĥ_1 = H_1。
          两种投影形式等价，分别对应维护 M_t 或 M_t⊥。
          能量数值为合成示意。
        </p>
      </aside>
    </div>
  );
}
