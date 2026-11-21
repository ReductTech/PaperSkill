import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { BoxRect, C, GridLines, IdRuler, METHOD_ZH, Mosaic, TARGETS, TARGET_CELLS, Ticket, assignIds, fmt, keepCount, misplaced, pruneKeep, type IdMode, type Method } from './gap-kit';
import { TABLE7 } from './gap-data';

const HOT = new Set(TARGET_CELLS.cap);
const HEAD = TARGET_CELLS.cap[0];

function Side({ mode, kept }: { mode: IdMode; kept: number[] }) {
  const toks = assignIds(kept, mode);
  const mis = misplaced(toks);
  const head = toks.find(t => t.orig === HEAD);
  const gap = mode === 'gap';
  return <section className={`gap-s9-side ${gap ? 'is-gap' : 'is-std'}`}>
    <div className="gap-s9-top">
      <Mosaic toks={toks} size={310} highlight={HOT} label={gap ? 'GAP：每个图块画在原编号对应的格子' : '标准剪枝：图块按新编号前移'}>
        <GridLines color="rgba(255,255,255,.35)" width={0.5} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />
      </Mosaic>
      <div className="gap-s9-info">
        <h3 className={`gap-h ${gap ? 'gap-green' : 'gap-red'}`}>{gap ? 'GAP：沿用原编号' : '标准剪枝：重新编号'}</h3>
        <p className="gap-formula gap-text">
          <SymbolHint meaning="p_j：送入 LLM 的第 j 个视觉 token 的位置编号。">p<sub>j</sub></SymbolHint> = <SymbolHint meaning="o：视觉 token 之前文字所占的编号数（剪枝前后不变）。">o</SymbolHint> +{' '}
          {gap ? <SymbolHint meaning="I(j)：第 j 个保留 token 剪枝前的下标；保留的下标按从小到大排列（依据原文图 3c）。">I<sub>(j)</sub></SymbolHint>
            : <SymbolHint meaning="j：它在剪枝后序列里的序号 0…k−1，与剪枝前的位置无关。">j</SymbolHint>}
        </p>
        <p className="gap-text">目标头部 <Ticket tone="muted">{HEAD}</Ticket> → <Ticket tone={!head ? 'muted' : head.id === HEAD ? 'green' : 'red'}>{head ? head.id : '已剪'}</Ticket></p>
        <p className="gap-text">编号改变 <b className={`gap-em ${mis.count ? 'gap-red' : 'gap-green'}`}>{mis.count}</b> / {toks.length}</p>
      </div>
    </div>
    <IdRuler toks={toks} width={680} height={104} hot={HOT} label={gap ? '编号尺：所有连线竖直，编号不变' : '编号尺：连线向左倾斜，编号前移'} />
  </section>;
}

export function S9Gap(_: WidgetProps) {
  const [r, setR] = useState(0.5);
  const [method, setMethod] = useState<Method>('cls');
  const kept = useMemo(() => pruneKeep(method, r, 'cap'), [method, r]);
  const k = keepCount(r);
  const row = TABLE7[0].rows[method];
  const at50 = Math.abs(r - 0.5) < 1e-6;
  const fb = at50
    ? `LLaVA-1.5 保留 50% 时（相对不剪枝）：${METHOD_ZH[method]} ${row.avg[0]}% → 加 GAP ${row.avg[1]}%。`
    : `保留 ${k} 个：标准剪枝改变 ${misplaced(assignIds(kept, 'compact')).count} 个编号，GAP 为 0。各方法的实测分数只在保留 50% 时报告。`;
  return <div className="gap-page gap-s9">
    <div className="gap-row gap-s9-controls">
      <label className="gap-slider">
        <span className="gap-text">保留比例 r</span>
        <input type="range" min={0.1} max={0.9} step={0.05} value={r} onChange={e => setR(Number(e.target.value))} aria-valuetext={`保留 ${Math.round(r * 100)}%`} />
        <b className="gap-text gap-blue">{Math.round(r * 100)}%</b>
      </label>
      <div className="gap-row" role="group" aria-label="剪枝打分方式">
        {(Object.keys(METHOD_ZH) as Method[]).map(m => <button key={m} className={`gap-chip ${method === m ? 'is-on' : ''}`} aria-pressed={method === m} onClick={() => setMethod(m)}>{METHOD_ZH[m]}</button>)}
      </div>
    </div>
    <div className="gap-s9-pair">
      <Side mode="compact" kept={kept} />
      <Side mode="gap" kept={kept} />
    </div>
    <p className={`gap-feedback ${at50 ? 'is-good' : 'is-info'}`} aria-live="polite">{fb}</p>
  </div>;
}
