import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, LEVELS, T3, TEXT_ONLY, TYPES, paramText, series, type DegType } from './dv-kit';

// Contact sheet of the original Fig. 4 tiles (p.6). Parameters from Supp. C.2 (p.13);
// accuracies from Table 3 (p.8), DV-500 exact-match accuracy, higher is better.

const FILES = ['low', 'mod', 'high', 'highest'];
const src = (t: DegType, c: number) => c === 0 ? './images/fig4-ir.jpg' : c === 1 ? './images/fig4-orig.jpg' : `./images/fig4-${t}-${FILES[c - 2]}.jpg`;

export function S13Dv500(_: WidgetProps) {
  const [sel, setSel] = useState<{ t: DegType; c: number }>({ t: 'fog', c: 5 });
  const lvl = sel.c <= 1 ? 0 : sel.c - 1;
  const dv = T3.find(r => r.group === 'ours')!, ft = T3.find(r => r.group === 'ft')!;
  const base = T3.filter(r => r.group === 'open' || r.group === 'closed');
  const bestBase = base.reduce((a, b) => series(b, sel.t)[lvl] > series(a, sel.t)[lvl] ? b : a);
  const cond = sel.c === 0 ? '红外（所有条件都不变）' : lvl === 0 ? '原图（干净条件）' : `${TYPES.find(x => x.id === sel.t)!.zh} · ${LEVELS[lvl]}`;
  const rows = [
    { n: 'DualVision', v: series(dv, sel.t)[lvl], col: C.green },
    { n: 'LLaVA 1.5（微调）', v: series(ft, sel.t)[lvl], col: C.blue },
    { n: `${bestBase.name}（未微调中最高）`, v: series(bestBase, sel.t)[lvl], col: C.grey },
  ];
  return <div className="dv-page dv-s9">
    <div className="dv-s9-left">
      <div className="dv-sheet" role="grid" aria-label="图 4：DV-500 的退化条件样张">
        <div className="dv-sheet-head" role="row">{['红外', ...LEVELS].map(h => <span key={h} className="dv-text" role="columnheader">{h}</span>)}</div>
        {TYPES.map(row => <div key={row.id} className="dv-sheet-row" role="row">
          {[0, 1, 2, 3, 4, 5].map(c => {
            const on = sel.t === row.id && sel.c === c;
            return <button key={c} role="gridcell" className={`dv-tile ${on ? 'is-on' : ''}`} aria-pressed={on}
              aria-label={`${row.zh}行，${c === 0 ? '红外' : LEVELS[c - 1]}`} onClick={() => setSel({ t: row.id, c })}>
              <img src={src(row.id, c)} alt="" width={102} height={69} />
            </button>;
          })}
          <span className="dv-text dv-sheet-label">{row.zh}</span>
        </div>)}
      </div>
      <ul className="dv-facts dv-text">
        <li>500 对 HDRT 红外–RGB 图，500 道题，每题都要两种模态才能答好</li>
        <li>开放式问题改写成是非题，按完全匹配算准确率</li>
        <li>只退化 RGB：3 类 × 4 级 + 原图 = 13 种条件</li>
        <li>不给图、只给文字时 {TEXT_ONLY}%，接近随机，说明是非题平衡</li>
      </ul>
    </div>
    <div className="dv-s9-right">
      <img className="dv-s9-preview" src={src(sel.t, sel.c)} alt={`放大的${cond}样张`} width={466} height={314} />
      <p className="dv-h">{cond}</p>
      <p className="dv-text dv-muted">{sel.c === 0 ? '长波红外测的是热辐射，论文把它当作不受这三类退化影响（理想化假设）。' : paramText(sel.t, lvl)}</p>
      {sel.c !== 0 && <div className="dv-hbars">
        {rows.map(r => <div key={r.n} className="dv-hbar">
          <span className="dv-text">{r.n}</span>
          <span className="dv-hbar-track"><span style={{ width: `${r.v}%`, background: r.col }} /></span>
          <b className="dv-text">{r.v.toFixed(1)}</b>
        </div>)}
      </div>}
    </div>
  </div>;
}
