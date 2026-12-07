import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, DeskBg, Handwriting } from './pc-kit';

const PAGES = [
  { name: '猫', F: 4.0 },
  { name: '雨', F: 1.0 },
  { name: '周末', F: 0.25 },
];
const BUDGET = 1.0;
const NEED = 0.6;

export function PcFisher(_props: WidgetProps) {
  const [lambda, setLambda] = useState(2.0);
  const [sel, setSel] = useState(0);
  const delta = (f: number) => Math.min(1, Math.sqrt((2 * BUDGET) / (lambda * f)));
  const cur = PAGES[sel];

  let tone = 'blue';
  let feedback = '墨轻的页可以挪：新内容借用这里，损失最小。';
  if (lambda <= 0.6) {
    tone = 'red';
    feedback = '守护太弱：连墨最重的页都被推走，旧技能受损。';
  } else if (lambda >= 6) {
    tone = 'red';
    feedback = '守护太强：所有页都推不动，新科目写不进去。';
  } else if (cur.F >= 3 && delta(cur.F) < NEED) {
    tone = 'green';
    feedback = '墨重的页几乎不动：猫的识别被守住，改写压力落到别的页。';
  } else if (cur.F >= 3) {
    tone = 'orange';
    feedback = '墨重的页也开始让步：旧技能开始受损，应该把改写挪到墨轻的页。';
  }

  const curve = Array.from({ length: 60 }, (_, i) => {
    const f = 0.15 + (i / 59) * 4.0;
    const d = Math.min(1, Math.sqrt((2 * BUDGET) / (lambda * f)));
    return `${40 + ((f - 0.15) / 4.0) * 480},${180 - d * 155}`;
  }).join(' ');

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '880px minmax(0,1fr)' }}>
      <div className="pc-scene">
        <svg viewBox="0 0 880 622" role="img" aria-label="不同墨重的页面允许的改动幅度">
          <DeskBg w={880} h={622} />
          <text x={60} y={66} fontSize={28} fontWeight={800} fill={C.muted}>旧页的"墨重"= 参数的重要性 F（点击选择一页）</text>
          {PAGES.map((pg, i) => {
            const x = 60 + i * 272;
            const on = sel === i;
            const d = delta(pg.F);
            return (
              <g key={pg.name} style={{ cursor: 'pointer' }} onClick={() => setSel(i)} role="button" tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(i); } }}>
                <rect x={x} y={104} width={224} height={18} rx={9} fill={C.line} />
                <rect x={x} y={104} width={Math.max(10, (pg.F / 4.2) * 224)} height={18} rx={9} fill={C.orange} />
                <text x={x + 2} y={96} fontSize={24} fontWeight={800} fill={C.orange}>F = {pg.F.toFixed(2)}</text>
                <rect x={x} y={146} width={220} height={300} rx={10}
                  fill={C.sheet} stroke={on ? C.blue : C.line} strokeWidth={on ? 4 : 2} />
                <text x={x + 110} y={186} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.ink}>{pg.name}</text>
                <Handwriting x={x + 18} y={200} w={184} h={220} lines={6} color={C.blue} opacity={0.55} />
                <line x1={x + 18} y1={492} x2={x + 18 + 176} y2={492} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
                <line x1={x + 18} y1={492} x2={x + 18 + 176 * d} y2={492}
                  stroke={on && d < NEED ? C.green : on ? C.orange : C.muted} strokeWidth={10} strokeLinecap="round" />
                <line x1={x + 18 + 176 * NEED} y1={476} x2={x + 18 + 176 * NEED} y2={508} stroke={C.red} strokeWidth={3} strokeDasharray="4 4" />
                <text x={x + 2} y={530} fontSize={24} fontWeight={700} fill={C.muted}>可改写 Δ = {d.toFixed(2)}</text>
                <text x={x + 2} y={562} fontSize={24} fontWeight={700} fill={d >= NEED ? C.blue : C.red}>
                  {d >= NEED ? '够放下新内容' : '不够放下新内容'}
                </text>
              </g>
            );
          })}
          <text x={60} y={592} fontSize={24} fontWeight={700} fill={C.muted}>红色虚线 = 新科目需要的最小改动 0.60</text>
        </svg>
      </div>

      <div className="pc-panel">
        <div className="pc-h">守护强度 λ</div>
        <div className="pc-ctl-row">
          <input className="pc-range" type="range" min={0.2} max={8} step={0.1} value={lambda}
            aria-label="守护强度" onChange={(e) => setLambda(Number(e.target.value))} />
          <b className="pc-val">λ = {lambda.toFixed(1)}</b>
        </div>
        <svg viewBox="0 0 552 190" role="img" aria-label="可改写幅度随重要性变化的曲线" style={{ width: '100%', height: 190 }}>
          <rect width={552} height={190} fill={C.sheet} />
          <line x1={40} y1={16} x2={40} y2={180} stroke={C.line} />
          <line x1={40} y1={180} x2={530} y2={180} stroke={C.line} />
          <polyline points={curve} fill="none" stroke={C.blue} strokeWidth={4} />
          {PAGES.map((pg) => (
            <circle key={pg.name} cx={40 + ((pg.F - 0.15) / 4.0) * 480} cy={180 - delta(pg.F) * 155} r={7} fill={C.orange} />
          ))}
        </svg>
        <div className="pc-plot-note">横轴：重要性 F　·　纵轴：可改写幅度 Δ</div>
        <div className="pc-formula">
          <div>
            罚项 ={' '}
            <SymbolHint meaning="λ：守护强度，控制惩罚的力度。">λ</SymbolHint>/{'2'} ·{' '}
            <SymbolHint meaning="F：该参数对旧任务的重要性（对角 Fisher 信息）。">F</SymbolHint> ·{' '}
            <SymbolHint meaning="Δθ：参数相对旧解的改动量。">Δθ</SymbolHint><sup>2</sup>
          </div>
          <div>
            可用改写 ≈ √( 2·
            <SymbolHint meaning="预算：训练允许的总惩罚额度，这里固定为 1（示意）。">预算</SymbolHint> / (
            <SymbolHint meaning="λ：守护强度，越大越不许动。">λ</SymbolHint>
            <SymbolHint meaning="F：墨越重（F 越大），可挪动的幅度越小。">F</SymbolHint>) )
          </div>
        </div>
        <div className={`pc-fb is-${tone}`}>{feedback}</div>
      </div>
    </div>
  );
}
