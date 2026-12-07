import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const results = [
  { dataset: 'ImageNet-R 5', tasks: 5, accT: 77.52, accBar: 82.01 },
  { dataset: 'ImageNet-R 10', tasks: 10, accT: 75.65, accBar: 80.82 },
  { dataset: 'ImageNet-R 20', tasks: 20, accT: 71.01, accBar: 77.28 },
  { dataset: 'CIFAR100 10', tasks: 10, accT: 86.51, accBar: 91.7 },
  { dataset: 'DomainNet 5', tasks: 5, accT: 74.53, accBar: 79.57 },
];

export function InfloraResults(_props: WidgetProps) {
  const [state, setState] = useState({ selected: 0, metric: 'both' as 'both' | 'accT' | 'accBar' });
  const row = results[state.selected];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if ((event.target as HTMLElement).closest('.formula-symbol')) return;
    event.preventDefault();
    event.stopPropagation();
    setState((value) => ({
      ...value,
      selected: Math.max(0, Math.min(results.length - 1, value.selected + (event.key === 'ArrowDown' ? 1 : -1))),
    }));
  };

  return <div className="inflora-scene inflora-results" tabIndex={0} onKeyDown={handleKeyDown}
    aria-label="论文报告准确率，可用上下方向键切换数据集行">
    <div className="inflora-main-visual inflora-results-board">
      <div className="inflora-result-scale">
        <span>0</span><span>30</span><span>60</span><span>90</span>
        <b>百分比</b>
      </div>
      <div className="inflora-result-legend">
        <span><i className="is-blue"/>任务结束准确率</span>
        <span><i className="is-green"/>平均准确率</span>
      </div>
      <div className="inflora-result-rows">
        {results.map((item, index) => {
          const selected = state.selected === index;
          return <button key={item.dataset} className={`inflora-result-row ${selected ? 'is-selected' : ''}`}
            aria-pressed={selected}
            aria-label={`${item.dataset}，任务结束准确率 ${item.accT.toFixed(2)}，平均准确率 ${item.accBar.toFixed(2)}`}
            onClick={() => setState((value) => ({ ...value, selected: index }))}>
            <span className="inflora-result-label">
              <b>{item.dataset}</b>
              <small>{item.tasks} 个任务</small>
            </span>
            <span className="inflora-bar-pair">
              <span className={`inflora-result-bar is-blue ${state.metric === 'accBar' ? 'is-dim' : ''}`}>
                <i style={{ width: `${item.accT / 90 * 100}%` }}/>
                <strong>{item.accT.toFixed(2)}</strong>
              </span>
              <span className={`inflora-result-bar is-green ${state.metric === 'accT' ? 'is-dim' : ''}`}>
                <i style={{ width: `${item.accBar / 90 * 100}%` }}/>
                <strong>{item.accBar.toFixed(2)}</strong>
              </span>
            </span>
            {selected && <span className="inflora-clamp-mark" aria-hidden="true">夹具</span>}
          </button>;
        })}
      </div>
      <div className="inflora-ruler-rail" aria-hidden="true">
        {Array.from({ length: 31 }, (_, index) => <i key={index} className={index % 5 === 0 ? 'is-major' : ''}/>)}
      </div>
    </div>
    <aside className="inflora-control-panel">
      <h2>读数与适用协议</h2>
      <div className="inflora-segment" role="group" aria-label="指标显示">
        <button className={state.metric === 'both' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, metric: 'both' }))}>两者</button>
        <button className={state.metric === 'accT' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, metric: 'accT' }))}>任务结束</button>
        <button className={state.metric === 'accBar' ? 'is-active' : ''}
          onClick={() => setState((value) => ({ ...value, metric: 'accBar' }))}>平均</button>
      </div>
      <div className="inflora-result-readout">
        <span>{row.dataset} · {row.tasks} 个任务</span>
        <div>
          <b className={state.metric === 'accBar' ? 'is-dim' : ''}>{row.accT.toFixed(2)}</b>
          <b className={state.metric === 'accT' ? 'is-dim' : ''}>{row.accBar.toFixed(2)}</b>
        </div>
        <small>两个指标始终成对报告</small>
      </div>
      <div className="inflora-formula-strip">
        <SymbolHint meaning="ACC_T：完成全部任务后，模型在当前任务全部类别上的最终准确率。">ACC_T</SymbolHint>
        {' · '}
        <SymbolHint meaning="ACC_bar_T：完成全部任务后，对各个任务准确率取平均的指标；它不是遗忘率。">ACC̄_T</SymbolHint>
      </div>
      <div className="inflora-protocol-note">
        <span>单位</span><strong>百分比</strong>
        <span>方向</span><strong>越高越好</strong>
        <span>统计</span><strong>五次试验均值</strong>
      </div>
      <div className="inflora-feedback is-good" aria-live="polite">
        当前读取 {row.dataset} 的 {row.accT.toFixed(2)} / {row.accBar.toFixed(2)}。两值来自相同设置，不跨表混用。
      </div>
      <p>图中没有误差棒或置信区间：论文报告的是点值，页面不补造不确定性。</p>
    </aside>
  </div>;
}
