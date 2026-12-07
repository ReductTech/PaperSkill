import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, DeskBg, Handwriting } from './pc-kit';

const F = [1.0, 0.8, 1.2, 0.9, 1.1, 0.7, 1.0, 1.3];

export function PcGamma(_props: WidgetProps) {
  const [gamma, setGamma] = useState(0.95);
  const [k, setK] = useState(8);
  const w = F.map((f, i) => (i < k ? Math.pow(gamma, k - 1 - i) * f : 0));
  const maxW = Math.max(0.001, ...w);
  const freed = 1 - Math.pow(gamma, k - 1);

  let tone = 'green';
  let feedback = '温和褪色：最近几科牢牢记住，更早的页让出空间，新科目还能写。';
  if (k < 4) {
    tone = 'blue';
    feedback = '任务还少，衰减的影响不明显：旧页都还很新。';
  } else if (gamma >= 0.99) {
    tone = 'red';
    feedback = '一点不褪色：旧页永远占满，新科目几乎写不进去。';
  } else if (freed >= 0.45) {
    tone = 'orange';
    feedback = '褪得太快：只剩最近一两科还算数，更早的能力被主动放弃。';
  }
  const gaugeColor = freed < 0.15 ? C.red : freed < 0.45 ? C.green : C.orange;

  return (
    <div className="pc-col" style={{ gap: 14 }}>
      <div className="pc-scene" style={{ height: 300 }}>
        <svg viewBox="0 0 1472 300" role="img" aria-label="旧任务的守护权重随遗忘系数 γ 变化">
          <DeskBg w={1472} h={300} />
          <text x={60} y={40} fontSize={28} fontWeight={800} fill={C.muted}>每个旧任务的当前守护权重（越靠右越新）</text>
          {F.map((_, i) => {
            const x = 70 + i * 150;
            const h = (w[i] / maxW) * 170;
            const on = i < k;
            return (
              <g key={i}>
                <rect x={x - 10} y={66} width={116} height={192} rx={8} fill={C.sheet} stroke={C.line} />
                <Handwriting x={x + 2} y={74} w={92} h={176} lines={7} color={C.blue} opacity={on ? 0.15 + 0.6 * (w[i] / maxW) : 0.08} />
                <rect x={x + 2} y={258 - h} width={92} height={h} rx={5}
                  fill={on ? (i === k - 1 ? C.green : w[i] / maxW > 0.5 ? C.orange : '#c99a6a') : C.line} opacity={on ? 0.9 : 0.5} />
                <text x={x + 48} y={284} textAnchor="middle" fontSize={26} fontWeight={800} fill={on ? C.ink : C.muted}>{i + 1}</text>
              </g>
            );
          })}
          <rect x={1290} y={66} width={130} height={192} rx={8} fill={C.sheet} stroke={C.blue} strokeWidth={3} />
          <Handwriting x={1304} y={78} w={102} h={168} lines={7} color={C.blue} opacity={0.15 + 0.85 * freed} />
          <text x={1355} y={284} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.blue}>新科目</text>
        </svg>
      </div>

      <div className="pc-page" style={{ gridTemplateColumns: '720px minmax(0,1fr)', height: 308 }}>
        <div className="pc-panel">
          <div className="pc-h">遗忘系数 γ</div>
          <div className="pc-ctl-row">
            <input className="pc-range" type="range" min={0.7} max={1} step={0.01} value={gamma}
              aria-label="遗忘系数" onChange={(e) => setGamma(Number(e.target.value))} />
            <b className="pc-val">γ = {gamma.toFixed(2)}</b>
          </div>
          <div className="pc-h" style={{ marginTop: 6 }}>已学到第几科</div>
          <div className="pc-ctl-row">
            <input className="pc-range" type="range" min={2} max={8} step={1} value={k}
              aria-label="已学任务数" onChange={(e) => setK(Number(e.target.value))} />
            <b className="pc-val">k = {k}</b>
          </div>
        </div>

        <div className="pc-panel">
          <div className="pc-ctl-row">
            <span className="pc-tick">历史让出的空间</span>
            <b className="pc-val" style={{ color: gaugeColor }}>{Math.round(freed * 100)}%</b>
          </div>
          <div className="pc-meter" style={{ height: 26 }}>
            <div className="pc-meter-fill" style={{ width: `${freed * 100}%`, background: gaugeColor }} />
          </div>
          <div className="pc-formula">
            <SymbolHint meaning="F：累计的对角 Fisher 重要性，衡量参数对已学任务有多重要。">F</SymbolHint>
            {' ← '}
            <SymbolHint meaning="γ：遗忘系数，小于 1 时旧的累计重要性按比例衰减。">γ</SymbolHint>
            {' · '}
            <SymbolHint meaning="F：上一轮结束时的累计重要性。">F</SymbolHint>
            {' + '}
            <SymbolHint meaning="F_new：当前任务新算出的重要性。">F<sub>new</sub></SymbolHint>
          </div>
          <div className={`pc-fb is-${tone}`}>{feedback}</div>
        </div>
      </div>
    </div>
  );
}
