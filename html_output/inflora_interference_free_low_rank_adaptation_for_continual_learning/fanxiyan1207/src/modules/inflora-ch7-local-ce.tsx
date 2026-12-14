import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const classNames = ['旧 A', '旧 B', '新 1', '新 2', '新 3', '新 4'];
const baseLogits = [3.4, 2.7, 2.9, 1.9, 1.3, 0.7];

function softmaxLoss(logits: number[], indexes: number[], target: number) {
  const values = indexes.map((index) => logits[index]);
  const max = Math.max(...values);
  const denominator = values.reduce((sum, value) => sum + Math.exp(value - max), 0);
  const targetValue = logits[indexes[target]];
  return max + Math.log(denominator) - targetValue;
}

export function InfloraLocalCE(_props: WidgetProps) {
  const [state, setState] = useState({ maskOld: true, step: 0 as 0 | 1 | 2 });
  const logits = [...baseLogits];
  logits[2] = baseLogits[2] + state.step * 0.7;
  logits[3] = baseLogits[3] + state.step * 0.32;
  const activeIndexes = state.maskOld ? [2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
  const targetInActive = state.maskOld ? 0 : 2;
  const loss = softmaxLoss(logits, activeIndexes, targetInActive);
  const maxLogit = Math.max(...logits);

  return <div className="inflora-scene inflora-local-ce">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 850 590" role="img" aria-label={`局部交叉熵 ${loss.toFixed(3)}，旧类 logits ${state.maskOld ? '已屏蔽' : '参与计算'}`}>
        <rect x="24" y="500" width="802" height="54" rx="9" fill="#315264"/>
        <path d="M86 88 H706" stroke="#92400e" strokeWidth="18" strokeLinecap="round"/>
        <path d="M116 88 V438 M676 88 V438" stroke="#92400e" strokeWidth="12"/>
        <path d="M84 438 H708" stroke="#92400e" strokeWidth="18" strokeLinecap="round"/>
        <text x="380" y="58" textAnchor="middle" fill="#92400e" fontSize="34" fontWeight="800">当前任务雕刻夹具</text>
        {classNames.map((name, index) => {
          const x = 104 + index * 112;
          const height = logits[index] / maxLogit * 250;
          const oldClass = index < 2;
          const muted = oldClass && state.maskOld;
          return <g key={name}>
            <rect x={x} y="170" width="88" height="230" rx="8" fill="#f8edda" stroke="#92400e" strokeWidth="3"/>
            <rect x={x + 10} y={380 - height} width="68" height={height} rx="7"
              fill={oldClass ? (muted ? '#d7deea' : '#c43f52') : '#228d5c'} opacity={muted ? 0.52 : 1}/>
            <text x={x + 44} y="430" textAnchor="middle" fill={muted ? '#68778f' : '#21324a'} fontSize="28" fontWeight="700">{name}</text>
            {muted && <path d={`M${x + 12} 374 L${x + 76} 186`} stroke="#68778f" strokeWidth="6"/>}
          </g>;
        })}
        <g transform={`translate(420 282) rotate(${-8 + state.step * 12})`}>
          <path d="M-46 -72 L42 -34 L54 92 L-52 66 Z" fill={state.maskOld ? '#f07e47' : '#c43f52'}
            stroke={state.maskOld ? '#9a3f19' : '#8e2337'} strokeWidth="5"/>
          <path d="M-30 -48 L28 -20 M-36 -18 L34 10 M-40 18 L42 42" stroke="#fff4e4" strokeWidth="4" opacity=".75"/>
          <text x="0" y="16" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="800">Aₜ</text>
        </g>
        {[0, 1].map((index) => <g key={index} transform={`translate(${600 + index * 74} 126)`}>
          <rect x="-26" y="-20" width="52" height="40" rx="7" fill="#d7deea" stroke="#526177" strokeWidth="3"/>
          <path d="M-16 0 H16" stroke="#526177" strokeWidth="5"/>
          <text y="58" textAnchor="middle" fill="#68778f" fontSize="28" fontWeight="700">冻结</text>
        </g>)}
        <text x="708" y="535" textAnchor="middle" fill="#f5f8f0" fontSize="28" fontWeight="700">合成 logits</text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>只比较当前类别</h2>
      <button className={`inflora-toggle ${state.maskOld ? 'is-good' : 'is-danger'}`}
        aria-pressed={state.maskOld}
        onClick={() => setState((value) => ({ ...value, maskOld: !value.maskOld }))}>
        旧类 logits：{state.maskOld ? '已屏蔽' : '参与计算'}
      </button>
      <div className="inflora-formula-strip">
        L = −
        <SymbolHint meaning="y_t：当前任务中样本的真实类别 one-hot 向量。">yₜ</SymbolHint>
        · log(
        <SymbolHint meaning="e：线性层输出 logits 向量。">e</SymbolHint>
        <span className="inflora-sub">Cₜ</span>)
      </div>
      <div className="inflora-formula-strip is-result">
        <SymbolHint meaning="C_t：当前任务的类别集合；旧类 logits 被排除。">Cₜ</SymbolHint>
        {' = '}{state.maskOld ? '新 1、新 2、新 3、新 4' : '全部六类'}
      </div>
      <div className="inflora-step-row">
        <button onClick={() => setState((value) => ({ ...value, step: Math.min(2, value.step + 1) as 0 | 1 | 2 }))}>
          前进一步
        </button>
        <button onClick={() => setState((value) => ({ ...value, step: 0 }))}>回到零步</button>
      </div>
      <div className={`inflora-feedback ${state.maskOld ? 'is-good' : 'is-danger'}`} aria-live="polite">
        示意局部 CE = {loss.toFixed(3)}。{state.maskOld
          ? '目标只在四个当前类别里归一化，旧类不进入分母。'
          : '旧类 logits 进入分母会改变目标；这不是式 (9) 的局部 CE。'}
      </div>
      <div className="inflora-lock-ledger">
        <span>W</span><b>冻结</b><span>旧 A/B</span><b>冻结</b><span>Bₜ</span><b>冻结</b><span>Aₜ</span><b className="is-movable">可训练</b>
      </div>
    </aside>
  </div>;
}
