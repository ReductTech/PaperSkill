import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

export function InfloraTraining(_props: WidgetProps) {
  const [stage, setStage] = useState<'forward' | 'loss' | 'fold'>('forward');
  const [taskCount, setTaskCount] = useState(3);

  return (
    <div className="inflora-scene inflora-training">
      <div className="inflora-main-visual">
        <svg viewBox="0 0 850 590" role="img" aria-label="训练目标与参数折叠">
          {/* 标题区：stage 描述 */}
          <text x="425" y="48" textAnchor="middle" fill="#21324a" fontSize="26" fontWeight="800">
            {stage === 'forward' && '前向传播：分支求和'}
            {stage === 'loss' && '损失：仅对新类计算 CE'}
            {stage === 'fold' && '训练后：旧分支折叠进 W_t'}
          </text>

          {stage === 'forward' && <>
            {/* 输入 h */}
            <rect x="40" y="230" width="100" height="130" rx="10" fill="#eef3fc" stroke="#27446e" strokeWidth="2.5"/>
            <text x="90" y="290" textAnchor="middle" fill="#27446e" fontSize="24" fontWeight="700">h</text>
            <text x="90" y="320" textAnchor="middle" fill="#68778f" fontSize="18">输入特征</text>

            {/* 冻结分支 A_1B_1 ... A_{t-1}B_{t-1} */}
            {Array.from({ length: taskCount - 1 }, (_, i) => {
              const x = 200 + i * 140;
              return (
                <g key={i}>
                  <rect x={x} y="110" width="110" height="60" rx="8" fill="#f0f4f9" stroke="#a8bcd8" strokeWidth="2" strokeDasharray="6 3"/>
                  <text x={x+55} y="146" textAnchor="middle" fill="#68778f" fontSize="20">A_{i+1}B_{i+1}</text>
                  <text x={x+55} y="192" textAnchor="middle" fill="#a8bcd8" fontSize="16">🔒 冻结</text>
                  <line x1={x-20} y1="200" x2={x+55} y2="230" stroke="#a8bcd8" strokeWidth="2" strokeDasharray="4 4"/>
                </g>
              );
            })}

            {/* 冻结的 W（预训练权重） */}
            <rect x="200" y="240" width="110" height="60" rx="8" fill="#f0f4f9" stroke="#a8bcd8" strokeWidth="2" strokeDasharray="6 3"/>
            <text x="255" y="277" textAnchor="middle" fill="#68778f" fontSize="22">W 🔒</text>

            {/* 当前任务分支 A_t B_t（可训练） */}
            <rect x={490} y="240" width="130" height="60" rx="8" fill="#f0fff7" stroke="#228d5c" strokeWidth="3"/>
            <text x="555" y="272" textAnchor="middle" fill="#228d5c" fontSize="22" fontWeight="800">A_t B_t</text>
            <text x="555" y="292" textAnchor="middle" fill="#228d5c" fontSize="15">🔓 可训练</text>

            {/* 求和节点 */}
            <circle cx="700" cy="295" r="34" fill="#fff8f0" stroke="#f07e47" strokeWidth="3"/>
            <text x="700" y="307" textAnchor="middle" fill="#f07e47" fontSize="34" fontWeight="800">+</text>

            {/* 输出 e */}
            <line x1="734" y1="295" x2="790" y2="295" stroke="#f07e47" strokeWidth="3"/>
            <text x="790" y="285" fill="#f07e47" fontSize="24" fontWeight="700">e</text>
            <text x="790" y="315" fill="#68778f" fontSize="16">输出</text>

            {/* 公式 */}
            <text x="425" y="500" textAnchor="middle" fill="#21324a" fontSize="24" fontFamily="monospace">
              e = W_t · h = (W + Σⱼ AⱼBⱼ + A_tB_t) · h
            </text>
          </>}

          {stage === 'loss' && <>
            {/* logits 分条：旧类（灰）新类（橙） */}
            <rect x="180" y="150" width="490" height="70" rx="10" fill="#f0f4f9" stroke="#a8bcd8" strokeWidth="2"/>
            <text x="425" y="192" textAnchor="middle" fill="#68778f" fontSize="22">
              旧任务 logits（{'C_1 … C_{t-1}'}）
            </text>
            <text x="640" y="192" fill="#c43f52" fontSize="22" fontWeight="700">mask 掉 ✕</text>

            <rect x="180" y="260" width="490" height="70" rx="10" fill="#fff3e8" stroke="#f07e47" strokeWidth="2.5"/>
            <text x="425" y="302" textAnchor="middle" fill="#f07e47" fontSize="22" fontWeight="700">
              当前任务 logits（C_t 类）← 只对这部分算 CE
            </text>

            {/* 损失公式 */}
            <rect x="150" y="400" width="550" height="90" rx="10" fill="#f8faf5" stroke="#d7deea" strokeWidth="1.5"/>
            <text x="425" y="440" textAnchor="middle" fill="#21324a" fontSize="22" fontFamily="monospace">
              L = CE(logits[C_t], y)  （式(9)）
            </text>
            <text x="425" y="470" textAnchor="middle" fill="#68778f" fontSize="16">
              旧样本不参与（无回放），旧类输出直接掩蔽
            </text>
          </>}

          {stage === 'fold' && <>
            {/* 折叠动画：旧分支合并进 W_t */}
            {Array.from({ length: taskCount - 1 }, (_, i) => {
              const x = 150 + i * 160;
              return (
                <g key={i}>
                  <rect x={x} y="130" width="120" height="56" rx="8" fill="#f0f4f9" stroke="#a8bcd8" strokeWidth="2"/>
                  <text x={x+60} y="165" textAnchor="middle" fill="#68778f" fontSize="19">A_{i+1}B_{i+1}</text>
                  <line x1={x+60} y1="186" x2="425" y2="270" stroke="#a8bcd8" strokeWidth="2" strokeDasharray="4 3"/>
                </g>
              );
            })}
            {/* 折叠后的 W_t */}
            <rect x="300" y="270" width="250" height="80" rx="10" fill="#eef3fc" stroke="#27446e" strokeWidth="3"/>
            <text x="425" y="305" textAnchor="middle" fill="#27446e" fontSize="26" fontWeight="800">W_t = W + Σⱼ AⱼBⱼ</text>
            <text x="425" y="335" textAnchor="middle" fill="#68778f" fontSize="17">旧分支融入后，架构不变</text>

            {/* 当前分支独立 */}
            <rect x="640" y="270" width="130" height="80" rx="10" fill="#f0fff7" stroke="#228d5c" strokeWidth="3"/>
            <text x="705" y="305" textAnchor="middle" fill="#228d5c" fontSize="22" fontWeight="800">A_tB_t</text>
            <text x="705" y="335" textAnchor="middle" fill="#228d5c" fontSize="16">仍在训练</text>

            <rect x="150" y="430" width="550" height="100" rx="10" fill="#fff8f0" stroke="#f07e47" strokeWidth="1.5"/>
            <text x="425" y="465" textAnchor="middle" fill="#21324a" fontSize="22" fontFamily="monospace">
              扩展参数量 ≡ (d_i + d_o) × r，与任务数 t 无关
            </text>
            <text x="425" y="498" textAnchor="middle" fill="#68778f" fontSize="17">
              每任务恒定增量 r(d_i + d_o) —— 不会线性膨胀
            </text>
          </>}
        </svg>
      </div>

      <aside className="inflora-control-panel" style={{ gap: '10px' }}>
        <h2 style={{ marginBottom: '0' }}>训练与折叠</h2>

        <div className="inflora-segment" role="group" aria-label="训练阶段">
          <button className={stage === 'forward' ? 'is-active' : ''} onClick={() => setStage('forward')}>前向</button>
          <button className={stage === 'loss' ? 'is-active' : ''} onClick={() => setStage('loss')}>损失</button>
          <button className={stage === 'fold' ? 'is-active' : ''} onClick={() => setStage('fold')}>折叠</button>
        </div>

        <label className="inflora-slider-label">
          <span>已完成任务数</span><b>{taskCount}</b>
        </label>
        <input type="range" min="1" max="5" step="1" value={taskCount}
          onChange={e => setTaskCount(Number(e.target.value))} aria-label="已完成任务数"/>

        <div className="inflora-formula-strip" style={{ padding: '7px 10px', lineHeight: '1.18' }}>
          <SymbolHint meaning="输出 = W_t 乘输入（预训练权重加各分支）">e = W_t·h</SymbolHint>
          {' = '}
          <SymbolHint meaning="预训练冻结权重">W</SymbolHint>
          {' + '}
          <SymbolHint meaning="已完成任务分支之和（已冻结）">Σⱼ AⱼBⱼ</SymbolHint>
          {' + '}
          <SymbolHint meaning="当前任务正在训练的分支">A_tB_t</SymbolHint>
        </div>

        <div className="inflora-formula-strip" style={{ padding: '7px 10px', lineHeight: '1.18' }}>
          <SymbolHint meaning="局部交叉熵：仅当前任务的类">L = CE_t</SymbolHint>
          {'，' }
          <SymbolHint meaning="损失只作用于未 mask 的 logits">mask 旧类</SymbolHint>
        </div>

        <div className="inflora-dimension-ledger" style={{ gap: '6px' }}>
          <div style={{ padding: '7px 10px' }}>
            <span>注入位置</span>
            <strong>ViT 的 K/V 线性层</strong>
          </div>
          <div style={{ padding: '7px 10px' }}>
            <span>每任务扩展参数</span>
            <strong>r·(d_i+d_o)</strong>
          </div>
          <div style={{ padding: '7px 10px' }}>
            <span>旧样本回放</span>
            <strong>不需要</strong>
          </div>
        </div>

        <p style={{ lineHeight: '1.2', margin: '0', fontSize: '12px', color: '#68778f' }}>
          来源：p.5 Algorithm 1、Figure 1；式(9) 局部 CE。
          参数折叠使推理时分支数不随任务增长（合并进 W_t 后仅当前分支活跃）。
        </p>
      </aside>
    </div>
  );
}
