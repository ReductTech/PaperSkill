import React, { useState } from 'react';
import './paper-widgets.css';

type Strategy = 'pre' | 'both' | 'kr';
type Backbone = 'msh' | 'gma' | 'ours';
type Direction = 'lowHigh' | 'highLow';

type Result = { old: number; next?: number; avg?: number };

const strategyLabels: Record<Strategy, string> = {
  pre: '预训练',
  both: '端到端微调',
  kr: '知识回放',
};

const backboneLabels: Record<Backbone, string> = {
  msh: 'MSH-VR',
  gma: 'GMA-VR',
  ours: '本文模型',
};

const dataIncremental: Record<Backbone, Record<Strategy, Result>> = {
  msh: {
    pre: { old: 26.7, next: 17.1, avg: 21.9 },
    both: { old: 419.1, next: 8.95, avg: 214.0 },
    kr: { old: 20.1, next: 9.57, avg: 14.8 },
  },
  gma: {
    pre: { old: 4.43, next: -9.23, avg: -2.4 },
    both: { old: 354.6, next: -17.3, avg: 168.7 },
    kr: { old: 4.33, next: -14.4, avg: -5.04 },
  },
  ours: {
    pre: { old: 1.87, next: -13.2, avg: -5.67 },
    both: { old: 262.9, next: -19.0, avg: 122.0 },
    kr: { old: 0.87, next: -16.6, avg: -7.87 },
  },
};

const rateResults: Record<Direction, Record<Backbone, Record<Strategy, Result>>> = {
  lowHigh: {
    msh: {
      pre: { old: 26.7 },
      both: { old: 282.2, next: 23.4, avg: 152.8 },
      kr: { old: 19.6, next: 17.3, avg: 18.45 },
    },
    gma: {
      pre: { old: 4.43 },
      both: { old: 64.1, next: 4.56, avg: 34.33 },
      kr: { old: 3.39, next: 2.34, avg: 2.87 },
    },
    ours: {
      pre: { old: 1.87 },
      both: { old: 17.7, next: 1.45, avg: 9.58 },
      kr: { old: 0.96, next: 0.7, avg: 0.83 },
    },
  },
  highLow: {
    msh: {
      pre: { old: 26.7 },
      both: { old: 35.1, next: 37.6, avg: 36.4 },
      kr: { old: 18.9, next: 29.9, avg: 24.4 },
    },
    gma: {
      pre: { old: 4.43 },
      both: { old: 10.0, next: 9.11, avg: 9.56 },
      kr: { old: 1.75, next: 6.92, avg: 4.34 },
    },
    ours: {
      pre: { old: 1.87 },
      both: { old: 14.33, next: 5.18, avg: 9.76 },
      kr: { old: 0.86, next: 4.26, avg: 2.56 },
    },
  },
};

function MetricNumber({ label, value, tone = 'blue' }: { label: string; value?: number; tone?: 'blue' | 'red' | 'green' | 'orange' }) {
  return (
    <div className={`metric-number ${tone}`}>
      <span>{label}</span><b>{value === undefined ? '—' : `${value.toFixed(2)}%`}</b>
    </div>
  );
}

function DotScale({ values, range, labels }: { values: number[]; range: [number, number]; labels: string[] }) {
  return (
    <svg viewBox="0 0 480 150" className="dot-scale" role="img" aria-label={labels.join('，')}>
      <rect width="480" height="150" rx="16" fill="#fffdf8" stroke="#d7deea" strokeWidth="3" />
      <path d="M42 88 H438" stroke="#d7deea" strokeWidth="5" strokeLinecap="round" />
      {values.map((value, index) => {
        const clamped = Math.max(range[0], Math.min(range[1], value));
        const x = 50 + (clamped - range[0]) / (range[1] - range[0]) * 380;
        return <circle key={`${index}-${value}`} cx={x} cy="88" r={index === values.length - 1 ? 13 : 9} fill={index === values.length - 1 ? '#228d5c' : '#27446e'} />;
      })}
      <text x="42" y="128" fill="#68778f" fontSize="24">{range[0]}%</text>
      <text x="438" y="128" textAnchor="end" fill="#68778f" fontSize="24">{range[1]}%</text>
      {labels[labels.length - 1] && <text x="240" y="28" textAnchor="middle" fill="#21324a" fontSize="26" fontWeight="800">{labels[labels.length - 1]}</text>}
    </svg>
  );
}

export function DataIncrementalLab() {
  const [strategy, setStrategy] = useState<Strategy>('both');
  const data = dataIncremental.ours[strategy];
  return (
    <div className="roll-page data-results-layout">
      <div className="data-result-chart">
        <div className="result-paper-roll" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
        <div className="result-chart-title">数据增量：COCO → CelebA-HQ</div>
        <div className="paired-scale">
          <span>旧码流</span>
          <DotScale values={[data.old]} range={[0, 280]} labels={['旧码流 BD-Rate']} />
          <span>新数据</span>
          <DotScale values={[data.next ?? -20]} range={[-20, 0]} labels={['新数据 BD-Rate']} />
        </div>
      </div>
      <aside className="roll-side-panel">
        <div className="roll-segmented vertical">
          {(Object.keys(strategyLabels) as Strategy[]).map(key => (
            <button key={key} className={strategy === key ? 'is-active' : ''} onClick={() => setStrategy(key)}>{strategyLabels[key]}</button>
          ))}
        </div>
        <div className="result-metrics-grid">
          <MetricNumber label="旧码流" value={data.old} tone={data.old > 100 ? 'red' : 'green'} />
          <MetricNumber label="新数据" value={data.next} tone="blue" />
          <MetricNumber label="平均" value={data.avg} tone={strategy === 'kr' ? 'green' : 'orange'} />
        </div>
        <div className={`roll-feedback ${strategy === 'kr' ? 'is-success' : strategy === 'both' ? 'is-failure' : ''}`}>
          {strategy === 'pre' ? '预训练模型保持旧码流，但不能主动改善新数据。' : strategy === 'both' ? '新数据最强，旧码流却从可控范围跳到 262.9%。' : '旧码流最低，新数据比端到端微调略退，但整体更均衡。'}
        </div>
        <p className="roll-note">BD-Rate 相对 VTM 22.0，越低越好；两条尺度不共享纵轴。</p>
      </aside>
    </div>
  );
}

export function RateIncrementalLab() {
  const [direction, setDirection] = useState<Direction>('lowHigh');
  const [backbone, setBackbone] = useState<Backbone>('ours');
  const [strategy, setStrategy] = useState<Strategy>('kr');
  const data = rateResults[direction][backbone][strategy];
  return (
    <div className="roll-page rate-layout">
      <div className="rate-scene">
        <svg viewBox="0 0 760 470" role="img" aria-label={`${direction === 'lowHigh' ? '低到高' : '高到低'}码率增量，${backboneLabels[backbone]}，${strategyLabels[strategy]}`}>
          <rect width="760" height="470" rx="22" fill="#f5f8f0" />
          <rect x="50" y="54" width="660" height="92" rx="46" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
          <path d="M90 100 H670" stroke="#27446e" strokeWidth="12" strokeLinecap="round" />
          <circle cx={direction === 'lowHigh' ? 610 : 150} cy="100" r="24" fill="#f07e47" />
          <text x="90" y="42" fill="#68778f" fontSize="26">低码率</text>
          <text x="670" y="42" textAnchor="end" fill="#68778f" fontSize="26">高码率</text>
          <g transform="translate(48 180)">
            <rect width="660" height="212" rx="20" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
            <text x="28" y="46" fill="#21324a" fontSize="28" fontWeight="800">{backboneLabels[backbone]} · {direction === 'lowHigh' ? '低到高' : '高到低'}</text>
            <rect x="30" y="84" width={Math.min(570, data.old * 11 + 42)} height="38" rx="10" fill={data.old > 20 ? '#c43f52' : '#228d5c'} />
            <text x="44" y="112" fill="#fffdf8" fontSize="26" fontWeight="800">旧码流 {data.old.toFixed(2)}%</text>
            <rect x="30" y="144" width={Math.min(570, Math.max(22, (data.next ?? 0) * 13 + 42))} height="38" rx="10" fill="#27446e" />
            <text x="44" y="172" fill="#fffdf8" fontSize="26" fontWeight="800">新码率 {data.next === undefined ? '—' : `${data.next.toFixed(2)}%`}</text>
          </g>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="roll-segmented compact">
          <button className={direction === 'lowHigh' ? 'is-active' : ''} onClick={() => setDirection('lowHigh')}>低→高</button>
          <button className={direction === 'highLow' ? 'is-active' : ''} onClick={() => setDirection('highLow')}>高→低</button>
        </div>
        <div className="model-picker small">
          {(Object.keys(backboneLabels) as Backbone[]).map(key => <button key={key} className={backbone === key ? 'is-active' : ''} onClick={() => setBackbone(key)}>{backboneLabels[key]}</button>)}
        </div>
        <div className="roll-segmented compact">
          <button className={strategy === 'both' ? 'is-active' : ''} onClick={() => setStrategy('both')}>端到端</button>
          <button className={strategy === 'kr' ? 'is-active' : ''} onClick={() => setStrategy('kr')}>知识回放</button>
        </div>
        <MetricNumber label="平均" value={data.avg} tone={strategy === 'kr' ? 'green' : 'orange'} />
        <div className={`roll-feedback ${strategy === 'kr' ? 'is-success' : 'is-warning'}`}>
          {direction === 'lowHigh' ? '向上扩展时，KR 同时保住旧码流并改善新码率。' : '向下扩展时，新码率损失更大，但旧码流仍然稳定。'}
        </div>
        <p className="roll-note">Kodak 测试，BD-Rate 相对 VTM 22.0；两个方向不可合并。</p>
      </aside>
    </div>
  );
}

export function BackboneTransferLab() {
  const [backbone, setBackbone] = useState<Backbone>('msh');
  const rows = dataIncremental[backbone];
  return (
    <div className="roll-page transfer-layout">
      <div className="transfer-cabinet">
        <svg viewBox="0 0 760 470" role="img" aria-label={`${backboneLabels[backbone]} 的知识回放迁移结果`}>
          <rect width="760" height="470" rx="22" fill="#f5f8f0" />
          <rect x="38" y="32" width="684" height="382" rx="24" fill="#7b5a43" stroke="#4d3a2d" strokeWidth="6" />
          {(['pre', 'both', 'kr'] as Strategy[]).map((key, index) => {
            const value = rows[key];
            return (
              <g key={key} transform={`translate(68 ${72 + index * 106})`}>
                <rect width="624" height="82" rx="14" fill="#fffdf8" stroke={key === 'kr' ? '#228d5c' : '#d7deea'} strokeWidth={key === 'kr' ? 5 : 3} />
                <text x="24" y="52" fill="#21324a" fontSize="28" fontWeight="800">{strategyLabels[key]}</text>
                <text x="280" y="52" fill={value.old > 100 ? '#c43f52' : '#228d5c'} fontSize="28" fontWeight="800">旧 {value.old.toFixed(2)}%</text>
                <text x="500" y="52" fill="#27446e" fontSize="28" fontWeight="800">新 {value.next?.toFixed(2)}%</text>
              </g>
            );
          })}
          <text x="380" y="448" textAnchor="middle" fill="#68778f" fontSize="26">COCO → CelebA-HQ</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="roll-segmented vertical">
          {(Object.keys(backboneLabels) as Backbone[]).map(key => (
            <button key={key} className={backbone === key ? 'is-active' : ''} onClick={() => setBackbone(key)}>{backboneLabels[key]}</button>
          ))}
        </div>
        <div className="transfer-insight">
          <b>{backboneLabels[backbone]}</b>
          <span>KR 后旧码流 {rows.kr.old.toFixed(2)}%</span>
          <span>KR 后新数据 {rows.kr.next?.toFixed(2)}%</span>
        </div>
        <div className="roll-feedback is-success">三个骨干都显示：端到端微调的新数据收益伴随旧码流失配，KR 将矛盾压回可控范围。</div>
        <p className="roll-note">这里只引用 Table 3 的数据增量结果，不能外推成其他数据集上的保证。</p>
      </aside>
    </div>
  );
}

type FlatPoint = { id: string; backbone: Backbone; strategy: Strategy; old: number; next: number };

const flatPoints: FlatPoint[] = (Object.keys(dataIncremental) as Backbone[]).flatMap(backbone =>
  (Object.keys(dataIncremental[backbone]) as Strategy[]).map(strategy => ({
    id: `${backbone}-${strategy}`,
    backbone,
    strategy,
    old: dataIncremental[backbone][strategy].old,
    next: dataIncremental[backbone][strategy].next ?? 0,
  })),
);

export function CompatibilityFrontierLab() {
  const [selectedId, setSelectedId] = useState('ours-kr');
  const selected = flatPoints.find(point => point.id === selectedId) ?? flatPoints[0];
  const x = (value: number) => 92 + (value + 20) / 40 * 650;
  const y = (value: number) => 346 - Math.min(306, Math.sqrt(Math.max(0, value)) / Math.sqrt(420) * 306);
  return (
    <div className="roll-page frontier-layout">
      <div className="frontier-chart">
        <svg viewBox="0 0 840 440" role="img" aria-label={`兼容性—性能前沿，当前选择 ${selected.backbone} ${selected.strategy}`}>
          <rect width="840" height="440" rx="20" fill="#fffdf8" stroke="#d7deea" strokeWidth="3" />
          <path d="M88 54 V350 H800" fill="none" stroke="#d7deea" strokeWidth="4" />
          <text x="18" y="60" fill="#68778f" fontSize="24">旧码流</text>
          <text x="760" y="392" fill="#68778f" fontSize="24">新数据</text>
          <path d="M88 350 L800 54" stroke="#228d5c" strokeWidth="4" strokeDasharray="12 9" opacity=".5" />
          <text x="620" y="92" fill="#228d5c" fontSize="24" fontWeight="800">更理想方向</text>
          {flatPoints.map(point => {
            const active = point.id === selected.id;
            const color = point.strategy === 'both' ? '#c43f52' : point.strategy === 'kr' ? '#228d5c' : '#27446e';
            return (
              <g key={point.id} role="button" tabIndex={0} onClick={() => setSelectedId(point.id)}
                onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedId(point.id); } }}>
                <circle cx={x(point.next)} cy={y(point.old)} r={active ? 15 : 9} fill={color} stroke={active ? '#f07e47' : 'none'} strokeWidth="6" />
                {active && <text x={Math.min(710, x(point.next) + 18)} y={y(point.old) - 16} fill="#21324a" fontSize="24" fontWeight="800">{backboneLabels[point.backbone]} · {strategyLabels[point.strategy]}</text>}
              </g>
            );
          })}
          <text x="94" y="388" fill="#68778f" fontSize="24">-20%</text>
          <text x="780" y="388" textAnchor="end" fill="#68778f" fontSize="24">20%</text>
          <text x="16" y="350" fill="#68778f" fontSize="24">0</text>
          <text x="4" y="72" fill="#68778f" fontSize="24">420</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="frontier-selected">
          <b>{backboneLabels[selected.backbone]}</b>
          <span>{strategyLabels[selected.strategy]}</span>
        </div>
        <div className="result-metrics-grid two">
          <MetricNumber label="旧码流" value={selected.old} tone={selected.old > 100 ? 'red' : 'green'} />
          <MetricNumber label="新数据" value={selected.next} tone="blue" />
        </div>
        <div className={`roll-feedback ${selected.strategy === 'kr' ? 'is-success' : selected.strategy === 'both' ? 'is-failure' : 'is-warning'}`}>
          {selected.strategy === 'both' ? '新数据很好，旧码流极差。' : selected.strategy === 'kr' ? '更靠近左下角，但新数据不一定优于端到端微调。' : '旧码流稳定，新数据改善有限。'}
        </div>
        <p className="roll-note">纵轴为便于展示 262–419% 的失配点采用平方根刻度；点值仍按原表标注。</p>
      </aside>
    </div>
  );
}
