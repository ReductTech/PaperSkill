import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const conditions = [
  {
    short: '强预训练 ViT',
    title: '冻结的强预训练视觉主干',
    supported: '主实验使用有监督 ImageNet-21K 预训练的 ViT-B/16，附录还检查了 DINO 与 iBOT 主干。',
    not: '不能推出对弱预训练、从头训练或任意数据规模的模型同样有效。',
  },
  {
    short: '键值线性层',
    title: '注入 Transformer 键值线性层',
    supported: '论文把低秩分支接到 Transformer 的键、值投影上，并用矩阵行空间解释更新。',
    not: '不能自动扩展到任意网络层、卷积主干或所有线性映射。',
  },
  {
    short: '不回放旧样本',
    title: '无旧样本回放的类增量设置',
    supported: '方法与实验都在不回放旧任务样本、推理不给任务编号的类增量场景中讨论。',
    not: '不能把它当成带回放、任务编号可用或联合训练条件下的普遍保证。',
  },
  {
    short: '旧分支入梁',
    title: '旧分支冻结并累计到 Wₜ',
    supported: '训练后旧分支冻结，可折入有效累计权重；前向保持一致，活跃扩展参数仍是一项。',
    not: '不能说每轮都必须保留独立分支，也不能把累计贡献误写成活跃参数累加。',
  },
];

export function InfloraBoundary(_props: WidgetProps) {
  const [selected, setSelected] = useState(0);
  const current = conditions[selected];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if ((event.target as HTMLElement).closest('.formula-symbol')) return;
    event.preventDefault();
    event.stopPropagation();
    setSelected((value) => Math.max(0, Math.min(3, value + (event.key === 'ArrowRight' ? 1 : -1))));
  };

  return <div className="inflora-scene inflora-boundary" tabIndex={0} onKeyDown={handleKeyDown}
    aria-label="适用边界检查，可用左右方向键切换条件">
    <div className="inflora-main-visual inflora-toolbox-visual">
      <svg viewBox="0 0 850 370" role="img" aria-label={`工具台边界检查，当前条件：${current.title}`}>
        <rect x="30" y="314" width="790" height="36" rx="7" fill="#315264"/>
        <path d="M92 96 H758 V304 H92 Z" fill="#9c5c2e" stroke="#6d3d22" strokeWidth="6"/>
        <path d="M128 130 H722 V272 H128 Z" fill="#c98a4b" stroke="#6d3d22" strokeWidth="5"/>
        <path d="M128 190 H722" stroke="#7d4b27" strokeWidth="5"/>
        <circle cx="260" cy="160" r="15" fill="#f0c75e" stroke="#7a5a1d" strokeWidth="3"/>
        <circle cx="425" cy="160" r="15" fill="#f0c75e" stroke="#7a5a1d" strokeWidth="3"/>
        <circle cx="590" cy="160" r="15" fill="#f0c75e" stroke="#7a5a1d" strokeWidth="3"/>
        {conditions.map((condition, index) => {
          const x = 166 + index * 172;
          const active = selected === index;
          const y = active ? 16 : 46;
          return <g key={condition.short} transform={`translate(${x} ${y})`}>
            <path d="M-16 0 H16 L8 128 H-8 Z" fill={active ? '#f07e47' : '#476477'}
              stroke={active ? '#9a3f19' : '#21324a'} strokeWidth="4"/>
            <path d="M-44 128 H44" stroke={active ? '#f07e47' : '#476477'} strokeWidth="18" strokeLinecap="round"/>
            <circle cx="0" cy="61" r="12" fill={active ? '#f0c75e' : '#d7deea'} stroke="#7a5a1d" strokeWidth="3"/>
          </g>;
        })}
        <path d="M108 272 H742" stroke="#92400e" strokeWidth="10" strokeLinecap="round"/>
        <text x="425" y="352" textAnchor="middle" fill="#f5f8f0" fontSize="28" fontWeight="700">四道边界夹 · 条件检查</text>
      </svg>
      <div className="inflora-condition-grid" role="group" aria-label="选择适用条件">
        {conditions.map((condition, index) => <button key={condition.short}
          className={selected === index ? 'is-active' : ''}
          onClick={() => setSelected(index)}>{condition.short}</button>)}
      </div>
    </div>
    <aside className="inflora-control-panel inflora-boundary-panel">
      <h2>{current.title}</h2>
      <div className="inflora-boundary-claim is-supported">
        <span>这组条件下支持</span>
        <p>{current.supported}</p>
      </div>
      <div className="inflora-boundary-claim is-limited">
        <span>不能据此推出</span>
        <p>{current.not}</p>
      </div>
      <div className="inflora-formula-strip">
        <SymbolHint meaning="W_t：旧分支折入后的有效累计权重。">Wₜ</SymbolHint>
        <SymbolHint meaning="h：线性层输入向量。">h</SymbolHint>
        {' 仍是一条前向；保护条件不等于任意架构都成立。'}
      </div>
      <div className="inflora-feedback is-warning" aria-live="polite">
        当前检查第 {selected + 1} 道边界。页面内容是结合方法设计、实验范围与附录 C 的解读，不是作者逐字写出的统一局限声明。
      </div>
      <p>支持结论不等于对所有持续学习设置、预训练强度或网络层都成立。</p>
    </aside>
  </div>;
}
