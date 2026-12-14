import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const variants = [
  { id: 'random', label: '随机木纹', accT: 67.38, accBar: 76.62, oldSafe: false, newFit: false,
    feedback: '方向和两侧条件都没有保证：旧接头受压，当前木楔也没有稳定贴合。' },
  { id: 'new', label: '仅 Nₜ', accT: 57.91, accBar: 70.23, oldSafe: false, newFit: true,
    feedback: '只看当前任务受力能让新木楔贴合，却会切入旧载荷空间，遗留最明显的干扰。' },
  { id: 'safe', label: '仅 Mₜ⊥', accT: 74.61, accBar: 79.67, oldSafe: true, newFit: false,
    feedback: '旧接头得到保护，但缺少当前任务真正需要的方向，新接头仍留缝。' },
  { id: 'full', label: '交集', accT: 75.65, accBar: 80.82, oldSafe: true, newFit: true,
    feedback: '交集同时守住旧载荷并承接当前受力；这是本组 Bₜ 构造中两项精确准确率最高的一行。' },
];

export function InfloraAblation(_props: WidgetProps) {
  const [selected, setSelected] = useState(3);
  const current = variants[selected];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (['1', '2', '3', '4'].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      setSelected(Number(event.key) - 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if ((event.target as HTMLElement).closest('.formula-symbol')) return;
      event.preventDefault();
      event.stopPropagation();
      setSelected((value) => Math.max(0, Math.min(3, value + (event.key === 'ArrowRight' ? 1 : -1))));
    }
  };

  return <div className="inflora-scene inflora-ablation" tabIndex={0} onKeyDown={handleKeyDown}
    aria-label="B_t 构造消融，可用 1 到 4 键切换变体">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`${current.label}，旧接头${current.oldSafe ? '安全' : '受压'}，当前接头${current.newFit ? '贴合' : '留缝'}`}>
        <rect x="24" y="505" width="802" height="48" rx="9" fill="#315264"/>
        <path d="M92 150 H350 V348 H92 Z" fill="#b9783f" stroke="#6d3d22" strokeWidth="6"/>
        <path d="M350 188 H436 V310 H350 Z" fill="#c98a4b" stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M436 188 H744 V${310 + (current.newFit ? 0 : 30)} H436 Z`}
          fill={current.newFit ? '#d9a365' : '#eadcc0'} stroke="#6d3d22" strokeWidth="6"/>
        <path d={`M436 ${226 + (current.newFit ? 0 : 18)} H744 M436 ${274 + (current.newFit ? 0 : 20)} H744`}
          stroke="#86542e" strokeWidth="4" opacity=".45"/>
        <path d={`M436 170 L500 ${current.oldSafe ? 132 : 112} L548 ${current.oldSafe ? 148 : 95} L612 ${current.oldSafe ? 150 : 120}`}
          fill="none" stroke={current.oldSafe ? '#228d5c' : '#c43f52'} strokeWidth={current.oldSafe ? 6 : 10}/>
        <g transform={`translate(${552} ${72 - selected * 2}) rotate(${current.id === 'random' ? 17 : current.id === 'new' ? -12 : current.id === 'safe' ? 22 : 0})`}>
          <path d="M-45 0 L42 -20 L58 128 L-52 112 Z"
            fill={current.id === 'random' ? '#c43f52' : current.id === 'full' ? '#228d5c' : '#f07e47'}
            stroke={current.id === 'full' ? '#145f3d' : '#9a3f19'} strokeWidth="5"/>
          <path d="M-30 22 L34 8 M-36 54 L40 38 M-40 86 L44 70" stroke="#fff4e4" strokeWidth="4" opacity=".7"/>
        </g>
        <path d="M436 160 H744" stroke="#92400e" strokeWidth="12" strokeLinecap="round"/>
        {[0, 1].map((index) => {
          const x = 660 + index * 92;
          const safe = index === 0 ? current.oldSafe : current.newFit;
          const start = -210;
          const end = -330;
          const progress = start + (end - start) * (safe ? 2 : 1);
          return <g key={index}>
            <circle cx={x} cy="392" r="55" fill="#f8edda" stroke="#92400e" strokeWidth="5"/>
            <path d="M645 392 A55 55 0 0 1 675 344" fill="none" stroke="#d7deea" strokeWidth="12" strokeLinecap="round"
              transform={`translate(${x - 660} 0)`}/>
            <path d="M645 392 A55 55 0 0 1 675 344" fill="none" stroke={safe ? '#228d5c' : '#c43f52'} strokeWidth="12"
              strokeLinecap="round" strokeDasharray="58 58"
              transform={`translate(${x - 660} 0) rotate(${safe ? 0 : -32} 660 392)`}/>
            <path d={`M${x} 392 l${progress < -300 ? -28 : -15} -37`} stroke="#21324a" strokeWidth="6" strokeLinecap="round"/>
            <text x={x} y="472" textAnchor="middle" fill={safe ? '#228d5c' : '#c43f52'} fontSize="28" fontWeight="800">
              {index === 0 ? (safe ? '旧接头安全' : '旧接头受压') : (safe ? '当前接头贴合' : '当前接头留缝')}
            </text>
          </g>;
        })}
        <text x="350" y="535" fill="#f5f8f0" fontSize="28" fontWeight="700">机制示意，不是基准分数</text>
      </svg>
    </div>
    <aside className="inflora-control-panel inflora-ablation-panel">
      <h2>四种 Bₜ 木纹导轨</h2>
      <div className="inflora-variant-grid">
        {variants.map((variant, index) => <button key={variant.id}
          className={selected === index ? 'is-active' : ''}
          onClick={() => setSelected(index)}>{variant.label}</button>)}
      </div>
      <div className="inflora-ablation-bars">
        <div>
          <span><SymbolHint meaning="ACC_T：ImageNet-R 10 个任务完成后的最终准确率，百分比，越高越好。">ACC_T</SymbolHint></span>
          <div><i style={{ width: `${current.accT / 90 * 100}%` }}/><strong>{current.accT.toFixed(2)}</strong></div>
        </div>
        <div>
          <span><SymbolHint meaning="ACC_bar_T：ImageNet-R 10 个任务的平均准确率，百分比，越高越好。">ACC̄_T</SymbolHint></span>
          <div><i style={{ width: `${current.accBar / 90 * 100}%` }}/><strong>{current.accBar.toFixed(2)}</strong></div>
        </div>
      </div>
      <div className={`inflora-feedback ${current.id === 'full' ? 'is-good' : current.id === 'safe' ? 'is-warning' : 'is-danger'}`} aria-live="polite">
        {current.feedback}
      </div>
      <p>ImageNet-R 10 个任务 · 百分比 · 五次试验均值。左侧表盘只表示保护与贴合，不与右侧数值换算。</p>
    </aside>
  </div>;
}
