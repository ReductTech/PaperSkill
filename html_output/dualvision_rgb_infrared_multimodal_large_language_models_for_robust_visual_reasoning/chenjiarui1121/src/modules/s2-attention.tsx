import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, fmtInt } from './dv-kit';

// p.4 Computational Efficiency: Transformers cost grows with the square of sequence length;
// concatenation gives 2N tokens and O(4N²). The matrix counts image tokens only (文字词元未计).

const CELL = 26;

export function S2Attention(_: WidgetProps) {
  const [two, setTwo] = useState(false);
  const [sel, setSel] = useState(4);
  const n = two ? 18 : 9;
  const s = Math.min(sel, n - 1);
  const colour = (i: number) => (i < 9 ? C.rgb : C.ir);
  return <div className="dv-page dv-s2a">
    <div className="dv-s2a-left">
      <div className="dv-row" role="group" aria-label="词元数">
        <button className={`dv-chip ${!two ? 'is-on' : ''}`} aria-pressed={!two} onClick={() => setTwo(false)}>一张图：N = 9</button>
        <button className={`dv-chip ${two ? 'is-on' : ''}`} aria-pressed={two} onClick={() => setTwo(true)}>两张图：2N = 18</button>
      </div>
      <div className="dv-s2a-seq" role="group" aria-label="点一个词元">
        {Array.from({ length: n }, (_, i) => <button key={i} className={`dv-s2a-tok ${i === s ? 'is-on' : ''}`} style={{ background: colour(i) }} aria-pressed={i === s} aria-label={`第 ${i + 1} 个词元`} onClick={() => setSel(i)}>{i + 1}</button>)}
      </div>
      <svg viewBox={`0 0 ${18 * CELL} ${18 * CELL}`} width={18 * CELL} height={18 * CELL} role="img" aria-label={`${n} 乘 ${n} 的比较矩阵`}>
        {Array.from({ length: n * n }, (_, k) => {
          const x = k % n, y = Math.floor(k / n), on = y === s;
          return <rect key={k} x={x * CELL + 1} y={y * CELL + 1} width={CELL - 2} height={CELL - 2} fill={on ? C.orange : '#cfd8e2'} />;
        })}
      </svg>
    </div>
    <div className="dv-s2a-side">
      <p className="dv-text">大模型的核心计算是<b>注意力</b>（attention）：序列里每个词元都要和所有词元比一次。每一行是一个词元要做的比较。</p>
      <div className="dv-formula dv-h">
        <SymbolHint meaning="拼接得到 2N 个词元，计算量随长度平方增长。">O((2N)²) = O(4N²)</SymbolHint>
      </div>
      <table className="dv-tbl">
        <thead><tr><th>词元数</th><th>比较次数</th></tr></thead>
        <tbody>
          <tr className={!two ? 'is-on' : ''}><td>9（3×3 例子）</td><td>81</td></tr>
          <tr className={two ? 'is-on' : ''}><td>18（两张 3×3）</td><td>324</td></tr>
          <tr><td>576（论文）</td><td>{fmtInt(576 * 576)}</td></tr>
          <tr><td>1152（两张图）</td><td>{fmtInt(1152 * 1152)}</td></tr>
        </tbody>
      </table>
      <p className="dv-text" aria-live="polite">第 {s + 1} 个词元要比较 {n} 次，全部词元共 {n} × {n} = {n * n} 次。{two ? '长度翻倍，次数变成 4 倍。' : '再加一张图会怎样，点“两张图”看。'}</p>
    </div>
  </div>;
}
