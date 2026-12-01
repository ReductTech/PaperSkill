import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, GridLines, METHOD_ZH, N, Photo, PrunedCells, TARGETS, TARGET_CELLS, BoxRect, fmt, keepCount, pruneKeep, type Method } from './gap-kit';

const TEXT = 60; // illustrative text length around the image
const NOTE: Record<Method, string> = {
  cls: 'CLS-视觉：用视觉编码器的 [CLS] token 与各图块的相似度打分。',
  text: '文本-视觉：用问题里的文字与图块的相似度打分。',
  random: '随机：得分随机生成（式 6），常作对照基线。',
  spatial: '空间：按固定间隔保留（式 7），与图块内容无关。',
};

export function S3Prune(_: WidgetProps) {
  const [r, setR] = useState(0.5);
  const [method, setMethod] = useState<Method>('cls');
  const kept = useMemo(() => pruneKeep(method, r, 'cap'), [method, r]);
  const keptSet = new Set(kept);
  const pruned = Array.from({ length: N }, (_, i) => i).filter(i => !keptSet.has(i));
  const k = keepCount(r);
  const tCells = TARGET_CELLS.cap;
  const tKept = tCells.filter(i => keptSet.has(i)).length;
  const cost = ((k + TEXT) / (N + TEXT)) ** 2;
  return <div className="gap-page gap-s3">
    <Photo size={590} label={`${METHOD_ZH[method]}打分，保留 ${k} 个图块`}>
      <PrunedCells cells={pruned} />
      <GridLines color="rgba(255,255,255,.55)" width={0.6} />
      <BoxRect box={TARGETS.cap.box} color={C.orange} width={3} dashed />
    </Photo>
    <div className="gap-s3-side">
      <div className="gap-row gap-wrap" role="group" aria-label="打分方式">
        <span className="gap-text">打分</span>
        {(Object.keys(METHOD_ZH) as Method[]).map(m => <button key={m} className={`gap-chip ${method === m ? 'is-on' : ''}`} aria-pressed={method === m} onClick={() => setMethod(m)}>{METHOD_ZH[m]}</button>)}
      </div>
      <label className="gap-slider">
        <span className="gap-text">保留比例 r</span>
        <input type="range" min={0.1} max={1} step={0.05} value={r} onChange={e => setR(Number(e.target.value))} aria-valuetext={`保留 ${Math.round(r * 100)}%`} />
        <b className="gap-text gap-blue">{Math.round(r * 100)}%</b>
      </label>
      <div className="gap-formula">
        <p className="gap-em">
          <SymbolHint meaning="k：保留下来的视觉 token 个数。">k</SymbolHint> = <SymbolHint meaning="N：视觉 token 总数；这里用 12 × 12 = 144 格演示（LLaVA-1.5 实际为 576）。">N</SymbolHint> × <SymbolHint meaning="r：保留比例，0 < r ≤ 1，可以预先设定，也可以自适应选择。">r</SymbolHint> = {N} × {fmt(r)} {Number.isInteger(N * r) ? '=' : '≈'} <b className="gap-blue">{k}</b>
        </p>
        <p className="gap-text">
          <SymbolHint meaning="I：得分最高的 k 个 token 的原下标，topk 默认按得分从高到低排列。">I</SymbolHint> = topk(<SymbolHint meaning="S：每个视觉 token 的重要性得分，长度为 N 的向量。">S</SymbolHint>, k)，
          <SymbolHint meaning="V_pruned：剪枝后的视觉 token 序列，长度从 N 变为 k。">V<sub>pruned</sub></SymbolHint> = <SymbolHint meaning="V：视觉编码器输出的 N 个视觉 token（N × d 矩阵）。">V</SymbolHint>[I]
        </p>
      </div>
      <p className="gap-text">{NOTE[method]}</p>
      <div className="gap-cost">
        <span className="gap-text">黄帽子观众的 {tCells.length} 个图块保留 <b className={tKept === tCells.length ? 'gap-green' : 'gap-red'}>{tKept}</b> 个</span>
        <span className="gap-text">注意力计算量约为原来的 <b className="gap-blue">{Math.round(cost * 100)}%</b></span>
      </div>
      <p className="gap-feedback is-info" aria-live="polite">
        {r >= 1 ? '保留 100%：不剪枝。' : `剪掉 ${N - k} 个，序列变短，计算量大约省下 ${Math.round((1 - cost) * 100)}%。被剪的 token 直接丢弃。`}
      </p>
    </div>
  </div>;
}
