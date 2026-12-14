import React, { useEffect, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const branches = [1, 2, 3];

export function InfloraForwardRule(_props: WidgetProps) {
  const [branch, setBranch] = useState(3);
  const [rule, setRule] = useState<'locked' | 'unlocked'>('locked');

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['1', '2', '3'].includes(event.key)) setBranch(Number(event.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const locked = rule === 'locked';
  return <div className="inflora-scene inflora-forward-rule">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 760 590" role="img" aria-label={`选择第 ${branch} 根低秩分支，训练规则为${locked ? '只训练 A_t' : '全部一起改'}`}>
        <rect x="28" y="480" width="704" height="56" rx="10" fill="#315264"/>
        <rect x="70" y="244" width="260" height="160" rx="8" fill="#b9783f" stroke="#6d3d22" strokeWidth="6"/>
        <text x="200" y="335" textAnchor="middle" fill="#fff4e4" fontSize="34" fontWeight="800">W</text>
        <path d="M330 290 H410" stroke="#27446e" strokeWidth="8"/>
        {branches.map((item, index) => {
          const x = 415 + index * 105;
          const active = item === branch;
          const movable = !locked || active;
          return <g key={item} role="button" tabIndex={0} aria-label={`检查分支 ${item}`}
            onClick={() => setBranch(item)} onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setBranch(item); }
            }}>
            <rect x={x} y="214" width="84" height="220" rx="10"
              fill={movable ? '#f07e47' : '#9a704c'} stroke={active ? '#27446e' : '#6d3d22'}
              strokeWidth={active ? 8 : 4}/>
            <text x={x + 42} y="282" textAnchor="middle" fill="white" fontSize="28" fontWeight="800">A{item}</text>
            <text x={x + 42} y="334" textAnchor="middle" fill="white" fontSize="28" fontWeight="800">B{item}</text>
            <g transform={`translate(${x + 42} 390)`}>
              <rect x="-35" y="-16" width="70" height="32" rx="16" fill={movable ? '#fff4e4' : '#d7deea'}/>
              <text y="9" textAnchor="middle" fill={movable ? '#9a3f19' : '#526177'} fontSize="28" fontWeight="800">
                {movable ? '可动' : '锁死'}
              </text>
            </g>
            {active && <path d={`M${x + 42} 188 V160`} stroke="#27446e" strokeWidth="7"/>}
          </g>;
        })}
        <text x="530" y="514" textAnchor="middle" fill="#f5f8f0" fontSize="28" fontWeight="700">
          当前任务 t = 3
        </text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>一层里的锁定账本</h2>
      <div className="inflora-step-row">
        {branches.map((item) => <button key={item} className={branch === item ? 'is-active' : ''}
          onClick={() => setBranch(item)}>分支 {item}</button>)}
      </div>
      <button className={`inflora-rule-switch ${locked ? 'is-good' : 'is-danger'}`}
        onClick={() => setRule((value) => value === 'locked' ? 'unlocked' : 'locked')}>
        {locked ? 'InfLoRA：只学 Aₜ' : '反例：全部一起改'}
      </button>
      <div className="inflora-formula-line">
        e = <SymbolHint meaning="h：线性层输入向量。">h</SymbolHint> 经
        <SymbolHint meaning="W：冻结的预训练权重。">W</SymbolHint> +
        Σ <SymbolHint meaning="A_j：第 j 个任务的维度增加矩阵。">A_j</SymbolHint>
        <SymbolHint meaning="B_j：第 j 个任务预设计并冻结的维度减少矩阵。">B_j</SymbolHint>h
        = <SymbolHint meaning="W_t：加入前 t 个低秩分支后的有效累计权重。">W_t</SymbolHint>h
      </div>
      <div className="inflora-feedback is-good">
        {locked
          ? `分支 ${branch} 被选中检查；当前训练仍只改 A₃，B₃ 从零输出前保持冻结。`
          : '全部矩阵都可动，会改写旧载荷路径；这不是 InfLoRA 的训练规则。'}
      </div>
      <div className="inflora-shape-ledger">
        <span>Bₜ</span><strong>r × dᵢ</strong><span>Aₜ</span><strong>dₒ × r</strong>
      </div>
    </aside>
  </div>;
}
