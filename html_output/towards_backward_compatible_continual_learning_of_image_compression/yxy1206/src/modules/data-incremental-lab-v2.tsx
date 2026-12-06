import React, { useState } from 'react';
import './paper-widgets.css';

type DataStrategy = 'pre' | 'enc' | 'both' | 'kr';

type Result = { label: string; old: number; next: number; avg: number };

const results: Record<DataStrategy, Result> = {
  pre: { label: '预训练', old: 1.87, next: -13.2, avg: -5.67 },
  enc: { label: '只调编码器', old: 1.87, next: -14.6, avg: -6.37 },
  both: { label: '编码器 + 解码器', old: 262.9, next: -19.0, avg: 122.0 },
  kr: { label: '知识回放', old: 0.87, next: -16.6, avg: -7.87 },
};

function AxisDot({ value, min, max, tone }: { value: number; min: number; max: number; tone: 'old' | 'new' }) {
  const clamped = Math.max(min, Math.min(max, value));
  const x = 82 + (clamped - min) / (max - min) * 596;
  return <circle cx={x} cy="0" r="15" fill={tone === 'old' ? (value > 10 ? '#c43f52' : '#228d5c') : '#27446e'} stroke="#fffdf8" strokeWidth="4" />;
}

export function DataIncrementalLabV2() {
  const [strategy, setStrategy] = useState<DataStrategy>('both');
  const data = results[strategy];
  return (
    <div className="roll-page data-results-layout data-v2-layout">
      <div className="data-v2-chart">
        <svg viewBox="0 0 760 500" role="img" aria-label={`${data.label}的旧码流 BD-Rate ${data.old}%，新数据 BD-Rate ${data.next}%`}>
          <rect width="760" height="500" rx="24" fill="#f5f8f0" />
          <rect x="34" y="32" width="692" height="184" rx="18" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
          <rect x="34" y="252" width="692" height="184" rx="18" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
          <text x="62" y="76" fill="#68778f" fontSize="24" fontWeight="800">旧码流 BD-Rate</text>
          <text x="700" y="76" textAnchor="end" fill={data.old > 10 ? '#c43f52' : '#228d5c'} fontSize="30" fontWeight="900">{data.old.toFixed(2)}%</text>
          <g transform="translate(0 130)">
            <path d="M82 0 H678" stroke="#d7deea" strokeWidth="7" strokeLinecap="round" />
            <AxisDot value={data.old} min={0} max={280} tone="old" />
            <text x="82" y="38" textAnchor="middle" fill="#68778f" fontSize="21">0</text>
            <text x="678" y="38" textAnchor="middle" fill="#68778f" fontSize="21">280%</text>
          </g>
          <text x="62" y="296" fill="#68778f" fontSize="24" fontWeight="800">新数据 BD-Rate</text>
          <text x="700" y="296" textAnchor="end" fill="#27446e" fontSize="30" fontWeight="900">{data.next.toFixed(2)}%</text>
          <g transform="translate(0 350)">
            <path d="M82 0 H678" stroke="#d7deea" strokeWidth="7" strokeLinecap="round" />
            <AxisDot value={data.next} min={-20} max={0} tone="new" />
            <text x="82" y="38" textAnchor="middle" fill="#68778f" fontSize="21">−20%</text>
            <text x="678" y="38" textAnchor="middle" fill="#68778f" fontSize="21">0</text>
          </g>
          <text x="380" y="474" textAnchor="middle" fill="#68778f" fontSize="21">两条轴方向相反，均以越低越好；不能用同一条纵轴直接比较</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="data-strategy-list">
          {(Object.keys(results) as DataStrategy[]).map(key => (
            <button key={key} className={strategy === key ? 'is-active' : ''} onClick={() => setStrategy(key)}>{results[key].label}</button>
          ))}
        </div>
        <div className="result-metrics-grid">
          <div className="metric-number"><span>旧码流</span><b>{data.old.toFixed(2)}%</b></div>
          <div className="metric-number blue"><span>新数据</span><b>{data.next.toFixed(2)}%</b></div>
          <div className="metric-number orange"><span>平均</span><b>{data.avg.toFixed(2)}%</b></div>
        </div>
        <div className={`roll-feedback ${strategy === 'kr' ? 'is-success' : strategy === 'both' ? 'is-failure' : ''}`}>
          {strategy === 'pre' && '旧码流保持 1.87%，但新数据没有从微调中获益。'}
          {strategy === 'enc' && '只更新编码器把新数据降到 −14.6%，旧解码路径仍未改变，但新数据收益有限。'}
          {strategy === 'both' && '编码器与解码器一起更新，新数据最强 −19.0%，旧码流却恶化到 262.9%。'}
          {strategy === 'kr' && '知识回放取得旧 0.87%、新 −16.6%，牺牲少量新数据收益换取可用兼容性。'}
        </div>
        <p className="roll-note">COCO → CelebA-HQ，BD-Rate 相对 VTM 22.0；旧码流与新数据是两种独立指标。</p>
      </aside>
    </div>
  );
}
