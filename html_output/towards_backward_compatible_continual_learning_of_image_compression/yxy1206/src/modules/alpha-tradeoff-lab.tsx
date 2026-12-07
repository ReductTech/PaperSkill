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

export function ReplayAblationLab() {
  const [oldData, setOldData] = useState(false);
  const [replayLoss, setReplayLoss] = useState(false);
  const effectiveLoss = replayLoss && oldData;
  const value = !oldData && !replayLoss ? 262.9 : oldData && !effectiveLoss ? 23 : effectiveLoss ? 3.67 : 262.9;
  const activeConfig = !oldData && !replayLoss ? 1 : oldData && !effectiveLoss ? 2 : effectiveLoss ? 3 : 1;
  return (
    <div className="roll-page ablation-layout">
      <div className="ablation-cabinet">
        <svg viewBox="0 0 610 470" role="img" aria-label={`旧数据${oldData ? '已保留' : '缺失'}，回放损失${effectiveLoss ? '已启用' : '未启用'}，旧码流 BD-Rate ${value}%`}>
          <rect width="610" height="470" rx="22" fill="#f5f8f0" />
          <rect x="42" y="34" width="526" height="354" rx="24" fill="#7b5a43" stroke="#4d3a2d" strokeWidth="6" />
          <rect x="70" y="62" width="470" height="122" rx="14" fill={oldData ? '#fffdf6' : '#e9e4d9'} stroke={oldData ? '#228d5c' : '#c43f52'} strokeWidth="4" />
          <text x="300" y="100" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="800">旧纸卷抽屉</text>
          <text x="300" y="142" textAnchor="middle" fill={oldData ? '#228d5c' : '#c43f52'} fontSize="30" fontWeight="900">{oldData ? '旧数据已保留' : '旧数据缺失'}</text>
          <g transform="translate(110 204)">
            <rect width="390" height="102" rx="14" fill="#fffdf8" stroke={effectiveLoss ? '#228d5c' : '#d7deea'} strokeWidth="4" />
            <text x="195" y="38" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="800">读孔夹紧约束</text>
            <text x="195" y="78" textAnchor="middle" fill={effectiveLoss ? '#228d5c' : '#68778f'} fontSize="26">{effectiveLoss ? '回放损失已启用' : '回放损失未启用'}</text>
          </g>
          <path d="M80 350 H530" stroke="#3e2f26" strokeWidth="12" strokeLinecap="round" />
          <text x="305" y="430" textAnchor="middle" fill={value > 100 ? '#c43f52' : value > 10 ? '#f07e47' : '#228d5c'} fontSize="34" fontWeight="900">旧码流 BD-Rate {value}%</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="ablation-switches">
          <button className={oldData ? 'is-on' : ''} onClick={() => { setOldData(!oldData); if (oldData) setReplayLoss(false); }}>
            <span>旧数据</span><b>{oldData ? '保留' : '关闭'}</b>
          </button>
          <button className={effectiveLoss ? 'is-on' : ''} disabled={!oldData} onClick={() => setReplayLoss(!replayLoss)}>
            <span>回放损失</span><b>{effectiveLoss ? '启用' : oldData ? '关闭' : '缺旧数据'}</b>
          </button>
        </div>
        <div className={`roll-feedback ${value > 100 ? 'is-failure' : value > 10 ? 'is-warning' : 'is-success'}`}>
          {!oldData ? '缺少旧纸卷，回放无从开始。' : !effectiveLoss ? '旧数据帮助明显，但 23% 仍不够。' : '回放损失把旧码流恢复到接近预训练水平。'}
        </div>
        <div className="ablation-config">
          <span>配置 {activeConfig}</span>
          <b>262.9 → 23 → 3.67</b>
          <p>这是 Table 6 的数据增量结果，越低越好。</p>
        </div>
        <div className="roll-note">“只启用回放损失”在缺少旧编码器潜变量时不是有效训练组合。</div>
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
