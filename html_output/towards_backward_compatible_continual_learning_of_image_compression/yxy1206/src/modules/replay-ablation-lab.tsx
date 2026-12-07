import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import './paper-widgets.css';

type ReplayView = 'new' | 'replay' | 'both';

const alphaPoints = [
  { alpha: 0, old: 262.9, next: -19.0 },
  { alpha: 0.25, old: 1.4, next: -16.8 },
  { alpha: 0.5, old: 0.87, next: -16.6 },
  { alpha: 0.75, old: 0.72, next: -16.3 },
  { alpha: 1, old: 0.63, next: -14.4 },
];

function SmallRoll({ kind, active, jam = false }: { kind: 'old' | 'new'; active: boolean; jam?: boolean }) {
  const color = kind === 'old' ? '#27446e' : '#f07e47';
  return (
    <svg viewBox="0 0 430 150" aria-hidden="true" className={`replay-roll ${active ? 'is-active' : ''}`}>
      <rect x="54" y="16" width="322" height="94" rx="10" fill="#fffdf7" stroke={jam ? '#c43f52' : color} strokeWidth={active ? 6 : 3} />
      {Array.from({ length: 12 }, (_, index) => (
        <rect key={index} x={78 + index * 24} y={index % 3 === 0 ? 36 : 62} width="12" height="14" rx="2" fill={color} opacity=".82" />
      ))}
      <circle cx="54" cy="63" r="38" fill="#e7dcc3" stroke={color} strokeWidth="4" />
      <circle cx="376" cy="63" r="38" fill="#e7dcc3" stroke={color} strokeWidth="4" />
      <circle cx="54" cy="63" r="10" fill={color} />
      <circle cx="376" cy="63" r="10" fill={color} />
      <text x="215" y="138" textAnchor="middle" fill="#21324a" fontSize="26" fontWeight="800">{kind === 'old' ? '旧纸卷' : '新纸卷'}</text>
    </svg>
  );
}

export function ReplayLoopLab() {
  const [view, setView] = useState<ReplayView>('both');
  const [alpha, setAlpha] = useState(0.5);
  const newWeight = 1 - alpha;
  return (
    <div className="roll-page replay-loop-layout">
      <div className="replay-branch-board">
        <button className={`replay-roll-button old ${view === 'replay' || view === 'both' ? 'is-active' : ''}`} onClick={() => setView('replay')} aria-label="查看旧纸卷训练分支">
          <SmallRoll kind="old" active={view === 'replay' || view === 'both'} />
        </button>
        <button className={`replay-roll-button new ${view === 'new' || view === 'both' ? 'is-active' : ''}`} onClick={() => setView('new')} aria-label="查看新数据训练分支">
          <SmallRoll kind="new" active={view === 'new' || view === 'both'} />
        </button>
        <svg className="replay-merge" viewBox="0 0 500 170" aria-hidden="true">
          <path d="M84 6 C84 68 206 44 238 90" fill="none" stroke={view !== 'new' ? '#228d5c' : '#d7deea'} strokeWidth="7" />
          <path d="M416 6 C416 68 294 44 262 90" fill="none" stroke={view !== 'replay' ? '#27446e' : '#d7deea'} strokeWidth="7" />
          <rect x="152" y="82" width="196" height="74" rx="14" fill={view === 'both' ? '#e7f3ec' : '#f3f5f3'} stroke={view === 'both' ? '#228d5c' : '#b8c9a7'} strokeWidth="4" />
          <text x="250" y="112" textAnchor="middle" fill="#21324a" fontSize="26" fontWeight="800">更新编码器/解码器</text>
          <text x="250" y="142" textAnchor="middle" fill="#68778f" fontSize="24">冻结熵模型</text>
        </svg>
        <div className="replay-keyboard" aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => <span key={index} className={view !== 'new' && index % 3 === 0 ? 'is-replaying' : ''} />)}
        </div>
      </div>
      <aside className="roll-side-panel replay-objective">
        <div className="roll-segmented compact">
          <button className={view === 'new' ? 'is-active' : ''} onClick={() => setView('new')}>新数据</button>
          <button className={view === 'replay' ? 'is-active' : ''} onClick={() => setView('replay')}>旧纸卷</button>
          <button className={view === 'both' ? 'is-active' : ''} onClick={() => setView('both')}>联合训练</button>
        </div>
        <div className="replay-formula">
          <span>(1−<SymbolHint meaning="α：知识回放损失在新旧目标加权和中的比例；范围 0 到 1。">α</SymbolHint>)</span>
          <span><SymbolHint meaning="L_new：新数据或新码率下的率失真损失。">L<sub>new</sub></SymbolHint></span>
          <i>+</i>
          <span><SymbolHint meaning="α：旧纸卷回放目标的权重。">α</SymbolHint></span>
          <span><SymbolHint meaning="L_KR：旧编码器产生旧潜变量后，新解码器重建旧数据产生的失真项。">L<sub>KR</sub></SymbolHint></span>
        </div>
        <label className="roll-slider-label">
          <span>回放权重 α</span><b>{alpha.toFixed(2)}</b>
          <input type="range" min="0" max="1" step="0.05" value={alpha} onChange={event => setAlpha(Number(event.target.value))} />
        </label>
        <div className="replay-weight-bar" aria-label={`新数据权重 ${newWeight.toFixed(2)}，旧纸卷权重 ${alpha.toFixed(2)}`}>
          <span style={{ width: `${newWeight * 100}%` }}>{Math.round(newWeight * 100)}% 新</span>
          <span style={{ width: `${alpha * 100}%` }}>{Math.round(alpha * 100)}% 旧</span>
        </div>
        <div className={`roll-feedback ${view === 'both' ? 'is-success' : ''}`}>
          {view === 'new' ? '新数据分支更新演奏能力。' : view === 'replay' ? '旧编码器生成旧潜变量，训练新解码器继续读懂。' : '两个目标同时写入同一组编码器与解码器参数。'}
        </div>
        <p className="roll-note">旧编码器固定，因此回放分支没有可优化的码率项。</p>
      </aside>
    </div>
  );
}

type AblationKey = 'none' | 'data' | 'loss' | 'both';

const ablationResults: Record<AblationKey, {
  label: string;
  old: number;
  next: number;
  avg: number;
  data: string;
  loss: string;
  insight: string;
}> = {
  none: {
    label: '不复用',
    old: 262.9,
    next: -19.0,
    avg: 122.0,
    data: '无旧数据',
    loss: '无回放损失',
    insight: '端到端微调只看新数据，旧码流几乎失效。',
  },
  data: {
    label: '仅旧数据',
    old: 23.0,
    next: -16.9,
    avg: 3.05,
    data: 'COCO',
    loss: '未启用',
    insight: '重放旧数据明显修复兼容性，但仍差于预训练的 1.87。',
  },
  loss: {
    label: '仅回放损失',
    old: 3.67,
    next: -16.3,
    avg: -6.32,
    data: 'CelebA',
    loss: '已启用',
    insight: '回放损失是主要贡献项；不额外使用 COCO，也把旧码流压到 3.67。',
  },
  both: {
    label: '数据 + 损失',
    old: 0.87,
    next: -16.6,
    avg: -7.87,
    data: 'COCO + CelebA',
    loss: '已启用',
    insight: '两种机制同时保留，旧码流和新数据平均表现都最好。',
  },
};

export function ReplayAblationLab() {
  const [selected, setSelected] = useState<AblationKey>('none');
  const active = ablationResults[selected];
  const order: AblationKey[] = ['none', 'data', 'loss', 'both'];
  const xFor = (value: number) => 56 + Math.log10(value + 1) / Math.log10(281) * 560;
  const selectedX = xFor(active.old);
  return (
    <div className="roll-page ablation-layout ablation-v2-layout">
      <div className="ablation-cabinet ablation-v2-chart">
        <svg viewBox="0 0 720 560" role="img" aria-label={`${active.label}配置：旧码流 BD-Rate ${active.old}%，新数据 BD-Rate ${active.next}%，平均 ${active.avg}%`}>
          <rect width="720" height="560" rx="24" fill="#f5f8f0" />
          <g transform="translate(34 28)">
            <rect width="316" height="74" rx="14" fill={active.data === '无旧数据' ? '#fff5f6' : '#fffdf8'} stroke={active.data === '无旧数据' ? '#c43f52' : '#27446e'} strokeWidth="4" />
            <text x="20" y="30" fill="#68778f" fontSize="22">旧数据</text>
            <text x="294" y="31" textAnchor="end" fill="#21324a" fontSize="25" fontWeight="900">{active.data}</text>
            <g transform="translate(18 43)">
              <rect width="70" height="14" rx="6" fill={active.data === '无旧数据' ? '#d7deea' : '#228d5c'} />
              <circle cx="8" cy="7" r="8" fill="#fffdf8" stroke="#228d5c" strokeWidth="3" />
            </g>
          </g>
          <g transform="translate(370 28)">
            <rect width="316" height="74" rx="14" fill={active.loss === '已启用' ? '#edf8f2' : '#fffdf8'} stroke={active.loss === '已启用' ? '#228d5c' : '#d7deea'} strokeWidth="4" />
            <text x="20" y="30" fill="#68778f" fontSize="22">知识回放损失</text>
            <text x="294" y="31" textAnchor="end" fill={active.loss === '已启用' ? '#228d5c' : '#c43f52'} fontSize="25" fontWeight="900">{active.loss}</text>
            <path d="M20 51 H65 M20 43 V59 M65 43 V59" stroke={active.loss === '已启用' ? '#228d5c' : '#d7deea'} strokeWidth="6" strokeLinecap="round" />
          </g>
          <text x="34" y="142" fill="#68778f" fontSize="23" fontWeight="800">旧码流 BD-Rate（对数位置，越低越好）</text>
          <path d="M56 286 H616" stroke="#d7deea" strokeWidth="8" strokeLinecap="round" />
          {[0, 1, 10, 100, 280].map(value => (
            <g key={value}>
              <path d={`M${xFor(value)} 268 V304`} stroke="#d7deea" strokeWidth="3" />
              <text x={xFor(value)} y="332" textAnchor="middle" fill="#68778f" fontSize="20">{value}</text>
            </g>
          ))}
          <path d={`M${xFor(1.87)} 222 V350`} stroke="#228d5c" strokeWidth="4" strokeDasharray="10 8" />
          <text x={xFor(1.87)} y="208" textAnchor="middle" fill="#228d5c" fontSize="21" fontWeight="900">预训练 1.87</text>
          {order.map(key => {
            const item = ablationResults[key];
            const isActive = key === selected;
            return (
              <g key={key}>
                <circle cx={xFor(item.old)} cy="286" r={isActive ? 18 : 10} fill={isActive ? '#f07e47' : '#27446e'} stroke="#fffdf8" strokeWidth="5" />
                <text x={xFor(item.old)} y={isActive ? 390 : 374} textAnchor="middle" fill={isActive ? '#21324a' : '#68778f'} fontSize={isActive ? 23 : 20} fontWeight={isActive ? 900 : 700}>{item.old.toFixed(2)}</text>
              </g>
            );
          })}
          <rect x="34" y="420" width="652" height="102" rx="16" fill="#fffdf8" stroke={active.old > 10 ? '#c43f52' : '#228d5c'} strokeWidth="4" />
          <text x="60" y="458" fill="#68778f" fontSize="22">当前选择</text>
          <text x="60" y="496" fill={active.old > 10 ? '#c43f52' : '#228d5c'} fontSize="31" fontWeight="900">{active.label}：旧码流 {active.old.toFixed(2)}%</text>
          <circle cx={Math.min(642, selectedX)} cy="474" r="9" fill="#f07e47" opacity=".35" />
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="ablation-choice-grid">
          {order.map(key => (
            <button key={key} className={selected === key ? 'is-active' : ''} onClick={() => setSelected(key)}>
              <span>{ablationResults[key].label}</span>
              <b>{ablationResults[key].old.toFixed(ablationResults[key].old >= 10 ? 1 : 2)}%</b>
            </button>
          ))}
        </div>
        <div className="ablation-value-grid">
          <div><span>旧码流</span><b className={active.old > 10 ? 'is-bad' : 'is-good'}>{active.old.toFixed(2)}%</b></div>
          <div><span>新数据</span><b>{active.next.toFixed(1)}%</b></div>
          <div><span>平均</span><b className={active.avg > 10 ? 'is-bad' : 'is-good'}>{active.avg.toFixed(2)}%</b></div>
        </div>
        <div className={`roll-feedback ${active.old > 10 ? 'is-failure' : active.old > 2 ? 'is-warning' : 'is-success'}`}>
          {active.insight}
        </div>
        <div className="ablation-config-note">
          <b>最容易被误读的一项</b>
          <p>“仅回放损失”不是无效配置：它不重放 COCO，而是在当前 CelebA 上沿旧编码路径计算重建约束。</p>
        </div>
        <p className="roll-note">Table 6；BD-Rate 越低越好；旧码流轴为对数位置。</p>
      </aside>
    </div>
  );
}

export function AlphaTradeoffLab() {
  const [selected, setSelected] = useState(2);
  const point = alphaPoints[selected];
  const x = (alpha: number) => 112 + alpha * 700;
  const yOld = (value: number) => value > 10 ? 96 : 340 - (Math.log10(value + .5) + .3) * 54;
  const yNext = (value: number) => 340 - (value + 20) * 18;
  return (
    <div className="roll-page alpha-layout">
      <div className="alpha-chart-card">
        <div className="alpha-legend">
          <span className="old">旧码流</span><span className="new">新数据</span><span>BD-Rate（越低越好）</span>
        </div>
        <svg viewBox="0 0 900 420" role="img" aria-label={`α=${point.alpha}，旧码流 ${point.old}%，新数据 ${point.next}%`}>
          <rect width="900" height="420" rx="20" fill="#fffdf8" stroke="#d7deea" strokeWidth="3" />
          <path d="M92 72 V342 H846" fill="none" stroke="#d7deea" strokeWidth="4" />
          <text x="30" y="66" fill="#68778f" fontSize="26">旧码流</text>
          <text x="812" y="374" fill="#68778f" fontSize="26">α</text>
          {alphaPoints.map((item, index) => {
            const selectedPoint = index === selected;
            return (
              <g key={item.alpha}>
                <line x1={x(item.alpha)} y1="72" x2={x(item.alpha)} y2="342" stroke="#d7deea" strokeWidth="2" />
                <circle cx={x(item.alpha)} cy={Math.min(330, Math.max(90, yOld(item.old)))} r={selectedPoint ? 15 : 10} fill="#c43f52" />
                <circle cx={x(item.alpha)} cy={Math.min(330, Math.max(90, yNext(item.next)))} r={selectedPoint ? 15 : 10} fill="#27446e" />
                <text x={x(item.alpha)} y="380" textAnchor="middle" fill="#21324a" fontSize="26">{item.alpha}</text>
              </g>
            );
          })}
          <circle cx={x(point.alpha)} cy={Math.min(330, Math.max(90, yOld(point.old)))} r="22" fill="none" stroke="#f07e47" strokeWidth="5" />
          <circle cx={x(point.alpha)} cy={Math.min(330, Math.max(90, yNext(point.next)))} r="22" fill="none" stroke="#f07e47" strokeWidth="5" />
          <text x="460" y="410" textAnchor="middle" fill="#68778f" fontSize="26">旧码流轴采用教学用压缩尺度；新数据轴保持线性</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="alpha-buttons">
          {alphaPoints.map((item, index) => (
            <button key={item.alpha} className={index === selected ? 'is-active' : ''} onClick={() => setSelected(index)}>{item.alpha}</button>
          ))}
        </div>
        <div className="alpha-values">
          <div><span>旧码流</span><b>{point.old.toFixed(2)}%</b></div>
          <div><span>新数据</span><b>{point.next.toFixed(1)}%</b></div>
        </div>
        <div className={`roll-feedback ${selected === 0 ? 'is-failure' : selected === 4 ? 'is-warning' : 'is-success'}`}>
          {selected === 0 ? 'α=0 是不回放的失配状态。' : selected === 4 ? 'α=1 几乎只顾旧码流。' : '0.25–0.75 的平均表现接近，0.5 是实验默认值。'}
        </div>
        <p className="roll-note">图中只连接和显示论文实际测量的五个 α 点，没有把插值当成实验数据。</p>
      </aside>
    </div>
  );
}
