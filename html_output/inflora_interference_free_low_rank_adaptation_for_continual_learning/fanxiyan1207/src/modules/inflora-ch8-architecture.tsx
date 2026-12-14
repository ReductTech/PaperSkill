import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const stageCopy = [
  { title: '当前分支仍在刻', detail: 'Aₜ 可训练，Bₜ 与旧分支保持冻结。', stack: '0 份已封旧楔' },
  { title: '当前分支冻结', detail: '训练结束，AₜBₜ 已确定，但还没有折入累计梁。', stack: '1 份待封木楔' },
  { title: '旧楔封进梁', detail: 'AₜBₜ 并入 Wₜ；前向仍是 Wₜh，活跃扩展参数不累加。', stack: 'T 份低秩贡献已封' },
];

export function InfloraArchitecture(_props: WidgetProps) {
  const [state, setState] = useState({ stage: 0 as 0 | 1 | 2, blocks: 'all' as 'all' | 'bottom5' });
  const current = stageCopy[state.stage];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if ((event.target as HTMLElement).closest('.formula-symbol')) return;
    event.preventDefault();
    event.stopPropagation();
    setState((value) => ({
      ...value,
      stage: Math.max(0, Math.min(2, value.stage + (event.key === 'ArrowDown' ? 1 : -1))) as 0 | 1 | 2,
    }));
  };

  return <div className="inflora-scene inflora-architecture" tabIndex={0} onKeyDown={handleKeyDown}
    aria-label="架构阶段，可用上下方向键切换">
    <div className="inflora-main-visual inflora-architecture-visual">
      <div className="inflora-figure-frame">
        <img src="./images/figure-1-architecture.png"
          alt="InfLoRA 论文图 1：冻结预训练权重、低秩分支和 B_t 子空间构造" loading="eager"/>
        <span className="inflora-figure-callout is-a">① 旧分支保留并累加</span>
        <span className="inflora-figure-callout is-b">② Bₜ 从交集中构造</span>
      </div>
      <div className={`inflora-fold-stack stage-${state.stage}`}>
        <div className="inflora-beam-core">
          <span>W</span>
          <small>冻结预训练梁</small>
        </div>
        {[0, 1, 2].map((index) => <div key={index} className={`inflora-fold-peg peg-${index}`}>
          A{index + 1}B{index + 1}
        </div>)}
        <div className="inflora-current-wedge">
          <strong>Aₜ</strong><span>Bₜ</span>
        </div>
      </div>
      <div className="inflora-stage-caption">
        <b>{current.title}</b><span>{current.stack}</span>
      </div>
    </div>
    <aside className="inflora-control-panel">
      <h2>木楔最终放在哪里</h2>
      <div className="inflora-formula-strip">
        <SymbolHint meaning="W_t：加入前 t 个低秩分支后的有效累计权重。">Wₜ</SymbolHint>
        {' = '}
        <SymbolHint meaning="W：冻结的预训练权重。">W</SymbolHint>
        {' + Σ '}
        <SymbolHint meaning="A_j：第 j 个任务已冻结的维度增加矩阵。">Aⱼ</SymbolHint>
        <SymbolHint meaning="B_j：第 j 个任务已冻结的维度减少矩阵。">Bⱼ</SymbolHint>
      </div>
      <button className={state.stage < 2 ? 'inflora-primary' : 'inflora-secondary is-active'}
        onClick={() => setState((value) => ({ ...value, stage: Math.min(2, value.stage + 1) as 0 | 1 | 2 }))}>
        {state.stage < 2 ? '旧分支入梁' : '已完成入梁'}
      </button>
      <div className="inflora-step-row">
        <button className={state.blocks === 'all' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, blocks: 'all' }))}>全部线性层</button>
        <button className={state.blocks === 'bottom5' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, blocks: 'bottom5' }))}>仅倒数 5 块</button>
      </div>
      <div className="inflora-parameter-board">
        <div>
          <span>累计梁中低秩贡献</span>
          <strong>{state.stage === 0 ? 'W' : state.stage === 1 ? 'W + 当前 AₜBₜ' : 'Wₜ = W + Σ AⱼBⱼ'}</strong>
        </div>
        <div className="is-highlight">
          <span>活跃扩展参数</span>
          <strong>
            (<SymbolHint meaning="d_i：线性层输入维度。">dᵢ</SymbolHint> +
            <SymbolHint meaning="d_o：线性层输出维度。">dₒ</SymbolHint>)
            <SymbolHint meaning="r：当前低秩分支的秩。">r</SymbolHint>
            {' = 固定一项'}
          </strong>
        </div>
      </div>
      <div className={`inflora-feedback ${state.stage === 2 ? 'is-good' : 'is-warning'}`} aria-live="polite">
        {current.detail}
      </div>
      <p>注入位置只改变架构注记；原论文主实验使用键值投影，不据此虚构层数收益。</p>
    </aside>
  </div>;
}
