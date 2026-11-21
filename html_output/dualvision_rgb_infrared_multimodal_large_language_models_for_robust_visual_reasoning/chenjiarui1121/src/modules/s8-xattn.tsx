import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, pairCount } from './dv-kit';

// Worked example of Eq. 3 (p.4) on a 3 × 3 grid. All numbers are invented for the example and shown
// as such on the page: one number per token, W matrices omitted, k = v = the IR reading,
// q = z (2 when RGB is bright, 0.2 when it is dark), d_k = 1.

const IR = [.1, .1, .1, .1, .9, .1, .1, .8, .1];
const NAMES = ['左上', '上', '右上', '左', '中', '右', '左下', '下', '右下'];

export function S8Xattn(_: WidgetProps) {
  const [u, setU] = useState(4);
  const [q, setQ] = useState(2);
  const [all, setAll] = useState(false);
  const calc = useMemo(() => {
    const ux = u % 3, uy = Math.floor(u / 3);
    const nb = IR.map((_, i) => i).filter(i => { const dx = i % 3 - ux, dy = Math.floor(i / 3) - uy; return all || dx * dx + dy * dy <= 1; });
    const sc = nb.map(i => q * IR[i]);
    const e = sc.map(Math.exp), Z = e.reduce((a, b) => a + b, 0), a = e.map(v => v / Z);
    const o = nb.reduce((acc, i, j) => acc + a[j] * IR[i], 0);
    const mean = nb.reduce((acc, i) => acc + IR[i], 0) / nb.length;
    return { nb, sc, a, o, mean };
  }, [u, q, all]);
  const z = q, zt = z + calc.o;
  return <div className="dv-page dv-s8x">
    <div className="dv-s8x-left">
      <div className="dv-row" role="group" aria-label="RGB 明暗">
        <button className={`dv-chip ${q === 2 ? 'is-on' : ''}`} aria-pressed={q === 2} onClick={() => setQ(2)}>RGB 明亮</button>
        <button className={`dv-chip ${q !== 2 ? 'is-on' : ''}`} aria-pressed={q !== 2} onClick={() => setQ(.2)}>RGB 很暗</button>
      </div>
      <div className="dv-s8x-grid" role="group" aria-label="红外 3×3 网格，点一格作为查询位置">
        {IR.map((v, i) => <button key={i} className={`dv-s8x-cell ${i === u ? 'is-q' : ''} ${calc.nb.includes(i) ? 'is-nb' : ''}`}
          style={{ background: `rgb(${Math.round(40 + v * 170)},${Math.round(34 + v * 60)},30)` }} aria-label={`${NAMES[i]}格，红外读数 ${v}`} aria-pressed={i === u} onClick={() => setU(i)}>{v.toFixed(1)}</button>)}
      </div>
      <div className="dv-row" role="group" aria-label="邻域范围">
        <button className={`dv-chip ${!all ? 'is-on' : ''}`} aria-pressed={!all} onClick={() => setAll(false)}>r = 1</button>
        <button className={`dv-chip ${all ? 'is-on' : ''}`} aria-pressed={all} onClick={() => setAll(true)}>全图</button>
      </div>
    </div>
    <table className="dv-tbl dv-s8x-tbl">
      <thead><tr><th>红外格</th><th>k = v</th><th>分数 q×k</th><th>权重 α</th></tr></thead>
      <tbody>{calc.nb.map((i, j) => <tr key={i}><td>{NAMES[i]}</td><td>{IR[i].toFixed(1)}</td><td>{calc.sc[j].toFixed(2)}</td><td>{calc.a[j].toFixed(2)}</td></tr>)}</tbody>
    </table>
    <div className="dv-s8x-side">
      <div className="dv-formula dv-h">
        <SymbolHint meaning="α_u：RGB 词元 u 分给邻域内每个红外词元的权重，和为 1。">α<sub>u</sub></SymbolHint> = softmax(
        <SymbolHint meaning="q_u：由 RGB 词元算出的查询。本例 q 明亮时取 2，很暗时取 0.2。">q<sub>u</sub></SymbolHint>
        <SymbolHint meaning="K_u：邻域内红外词元的键。本例 k 就是红外读数。">K<sub>u</sub><sup>⊤</sup></SymbolHint> /{' '}
        <SymbolHint meaning="√d_k：按键的维度缩放分数。本例 d_k = 1。">√d<sub>k</sub></SymbolHint>)<br />
        <SymbolHint meaning="o_u：用 α 对邻域的值加权求和。">o<sub>u</sub></SymbolHint> = α<sub>u</sub>
        <SymbolHint meaning="V_u：邻域内红外词元的值。本例 v 也是红外读数。">V<sub>u</sub></SymbolHint><br />
        <SymbolHint meaning="z̃_u：融合后的词元，仍在 u 的位置；序列长度不变。">z̃<sub>u</sub></SymbolHint> = z<sub>u</sub> + o<sub>u</sub>
        <SymbolHint meaning="W_O：把输出映射回词元维度。本例省略。">W<sub>O</sub></SymbolHint>
      </div>
      <p className="dv-text dv-feedback is-good" aria-live="polite">o = {calc.o.toFixed(2)}（{calc.nb.length} 格简单平均 {calc.mean.toFixed(2)}）。z̃ = {z.toFixed(1)} + {calc.o.toFixed(2)} = {zt.toFixed(2)}。</p>
      <p className="dv-text">{q === 2 ? '明亮时 q 大，权重集中到分数高的格子。' : '很暗时 q 小，权重接近平均，但 o 不为零，红外信息照样加进词元。'}</p>
      <p className="dv-text dv-muted">算例数字为教学设定：每词元 1 个数，省略投影矩阵 W。3×3 上 r = 1 共比较 {pairCount(1, 3)} 次，全图 81 次。</p>
    </div>
  </div>;
}
