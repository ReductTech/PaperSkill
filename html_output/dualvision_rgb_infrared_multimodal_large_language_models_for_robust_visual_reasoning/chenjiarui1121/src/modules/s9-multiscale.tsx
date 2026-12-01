import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, LEVELS, N_TOK, TA, TYPES, TYPE_ZH, fmtInt, pairCount, series, wins, type DegType, Label } from './dv-kit';

// Eq. 4 (p.4): three sequential blocks; each block's keys/values are the original IR tokens,
// restricted to radius r_ℓ. Right: Table A (p.12), all variants with 3 blocks, DV-500 accuracy.

type Design = 'global' | 'r1' | 'multi';
const RADII: Record<Design, number[]> = { global: [Infinity, Infinity, Infinity], r1: [1, 1, 1], multi: [1, 2, 3] };
const W = 9, CW = 22; // 9 × 9 window around the query
const CX = (i: number) => 70 + i * 120;
const CY = (v: number) => 24 + (89 - v) * 26; // 78–89 %

export function S9Multiscale(_: WidgetProps) {
  const [d, setD] = useState<Design>('multi');
  const [t, setT] = useState<DegType>('fog');
  const radii = RADII[d];
  const pairs = useMemo(() => radii.map(r => pairCount(r)), [d]);
  const allWins = wins(TA.map(x => x.s));
  const sel = TA.find(x => x.id === d)!;
  const rows = TA.map(x => series(x.s, t));
  const best = [0, 1, 2, 3, 4].map(i => Math.max(...rows.map(r => r[i])));
  const mine = series(sel.s, t);
  const top = mine.filter((v, i) => v >= best[i] - 1e-9).length;
  const fb = d === 'global'
    ? `全局：每个块都和全部 576 个红外词元交互，共 ${fmtInt(pairs[0] * 3)} 对；在 13 种条件中只赢 ${allWins[0]} 种。`
    : d === 'r1'
      ? `固定 r = 1：三个块都只看上下左右 5 格。它赢 ${allWins[1]} 种条件：原图（88.58%）、模糊低与高、暗光低与中；${TYPE_ZH[t]}下 5 档中 ${top} 档最高。`
      : `多尺度：邻域从 5 格扩到 13、29 格：小半径负责精确对应，大半径补充周围的上下文。共赢 ${allWins[2]} 种条件（含 1 个并列），优势集中在雾和重度退化；${TYPE_ZH[t]}下 5 档中 ${top} 档最高。`;
  return <div className="dv-page dv-s6">
    <div className="dv-s6-left">
      <div className="dv-row" role="group" aria-label="注意力设计">
        {TA.map(x => <button key={x.id} className={`dv-chip ${d === x.id ? 'is-on' : ''}`} aria-pressed={d === x.id} onClick={() => setD(x.id)}>{x.name}</button>)}
      </div>
      <div className="dv-s6-blocks">
        {radii.map((r, b) => <figure key={b}>
          <svg viewBox={`0 0 ${W * CW} ${W * CW}`} width={W * CW} height={W * CW} role="img" aria-label={`第 ${b + 1} 块的邻域`}>
            <rect width={W * CW} height={W * CW} fill="#2a2a2a" />
            {Array.from({ length: W * W }, (_, k) => {
              const x = k % W - 4, y = Math.floor(k / W) - 4;
              const inside = x * x + y * y <= r * r + 1e-9;
              return <rect key={k} x={(x + 4) * CW + 1} y={(y + 4) * CW + 1} width={CW - 2} height={CW - 2}
                fill={x === 0 && y === 0 ? C.orange : inside ? C.green : '#4a4a4a'} opacity={inside || (x === 0 && y === 0) ? .9 : .6} />;
            })}
          </svg>
          <figcaption className="dv-text">块 {b + 1}：{isFinite(r) ? `r = ${r}` : '全局'}<br /><span className="dv-muted">{fmtInt(pairs[b])} 对</span></figcaption>
        </figure>)}
      </div>
      <div className="dv-formula dv-h dv-s6-eq">
        <SymbolHint meaning="Ẑ^(ℓ)：第 ℓ 个块做完交叉注意力、还没过 FFN 的中间词元，N×d。">Ẑ<sup>(ℓ)</sup></SymbolHint> = Z<sup>(ℓ−1)</sup> + xAttn
        <sub><SymbolHint meaning="r_ℓ：第 ℓ 个块的邻域半径；论文用 r = 1、2、3 依次增大。">r<sub>ℓ</sub></SymbolHint></sub>(
        <SymbolHint meaning="LN：层归一化，先归一化再做注意力（残差在外面）。">LN</SymbolHint>(Z<sup>(ℓ−1)</sup>),{' '}
        <SymbolHint meaning="Z^IR：原始红外词元。每个块的键和值都取自它，而不是上一块的输出。">Z<sup>IR</sup></SymbolHint>)<br />
        <SymbolHint meaning="Z^(ℓ)：第 ℓ 个块的输出；Z^(0) = Z^RGB，最后 Z_fused = Z^(3)，仍是 576 个词元。">Z<sup>(ℓ)</sup></SymbolHint> = Ẑ<sup>(ℓ)</sup> +{' '}
        <SymbolHint meaning="FFN：逐词元的两层 MLP，不让词元之间交换信息。">FFN</SymbolHint>(LN(Ẑ<sup>(ℓ)</sup>))
      </div>
    </div>
    <div className="dv-s6-right">
      <div className="dv-row" role="group" aria-label="退化类型">
        {TYPES.map(x => <button key={x.id} className={`dv-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.zh}</button>)}
        <span className="dv-text dv-muted">DV-500 准确率 %</span>
      </div>
      <svg viewBox="0 0 640 330" width="640" height="330" role="img" aria-label={`表 A：${TYPE_ZH[t]}下三种注意力设计的准确率`}>
        {[80, 83, 86, 89].map(v => <g key={v}><line x1="56" x2="630" y1={CY(v)} y2={CY(v)} stroke={C.line} /><Label x={0} y={CY(v) + 9} size={26} fill={C.muted}>{v}</Label></g>)}
        {LEVELS.map((s, i) => <Label key={s} x={CX(i)} y={322} size={26} anchor="middle" fill={C.muted}>{s}</Label>)}
        {TA.map((x, k) => {
          const v = rows[k], on = x.id === d;
          const col = x.id === 'multi' ? C.green : x.id === 'r1' ? C.blue : C.grey;
          return <g key={x.id} opacity={on ? 1 : .45}>
            <path d={v.map((y, i) => `${i ? 'L' : 'M'}${CX(i)} ${CY(y)}`).join(' ')} stroke={col} strokeWidth={on ? 6 : 3} fill="none" />
            {v.map((y, i) => <circle key={i} cx={CX(i)} cy={CY(y)} r={on ? 8 : 5} fill={col}><title>{`${x.name} · ${LEVELS[i]}：${y}%`}</title></circle>)}
          </g>;
        })}
      </svg>
      <p className="dv-text dv-muted">绿：多尺度　蓝：固定 r = 1　灰：全局</p>
      <p className="dv-text" aria-live="polite">{fb}</p>
    </div>
  </div>;
}
