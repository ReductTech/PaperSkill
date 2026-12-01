import React, { useMemo, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, CELL, G, GridLines, IdRuler, Mosaic, N, Photo, PrunedCells, TARGETS, TARGET_CELLS, Ticket, assignIds, cellBox, clamp, fmt, misplaced, pruneKeep, svgPoint } from './gap-kit';

const ALL = Array.from({ length: N }, (_, i) => i);
const HALF = new Set(ALL.filter(i => !new Set(pruneKeep('cls', 0.5)).has(i)));
const CLS_ORDER = pruneKeep('cls', 1);
const HEAD = TARGET_CELLS.cap[0];

export function S5Renumber(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pruned, setPruned] = useState<Set<number>>(new Set());
  const [scoreOrder, setScoreOrder] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [focus, setFocus] = useState(false);
  const toggle = (i: number) => setPruned(s => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const kept = useMemo(() => {
    const k = new Set(ALL.filter(i => !pruned.has(i)));
    return scoreOrder ? CLS_ORDER.filter(i => k.has(i)) : [...k];
  }, [pruned, scoreOrder]);
  const toks = assignIds(kept, 'compact', scoreOrder);
  const mis = misplaced(toks);
  const changed = mis.count;
  const head = toks.find(t => t.orig === HEAD);
  const hot = new Set(TARGET_CELLS.cap);
  const click = (e: React.PointerEvent) => {
    const p = svgPoint(svgRef.current!, e.clientX, e.clientY);
    const i = clamp(Math.floor(p.y / CELL), 0, G - 1) * G + clamp(Math.floor(p.x / CELL), 0, G - 1);
    setCursor(i); toggle(i);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -G, ArrowDown: G } as Record<string, number>)[e.key];
    if (d !== undefined) { e.preventDefault(); setCursor(c => clamp(c + d, 0, N - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(cursor); }
  };
  const n = pruned.size;
  const fb = n === 0 && !scoreOrder
    ? '还没剪：每个 token 的位置编号等于它的原编号，右图与原图一致。点左图任意图块把它剪掉。'
    : scoreOrder && n === 0
      ? `按得分顺序送入：编号仍是 0…${toks.length - 1}，但 ${changed} 个 token 的编号与原编号不符（顺序错位）。`
      : `剪掉 ${n} 个：${changed} 个 token 的编号前移，平均偏离原位置 ${fmt(mis.meanCells, 1)} 格（平移错位${scoreOrder ? '＋顺序错位' : ''}）。`;
  return <div className="gap-page gap-s5">
    <div className="gap-s5-col">
      <p className="gap-text gap-cap">原图：点图块剪掉 / 恢复</p>
      <Photo size={392} label="示例图像：点击图块将其剪掉或恢复；方向键移动光标，回车切换"
        overlayProps={{ ref: svgRef, tabIndex: 0, className: 'gap-clickable', role: 'button', ...{ 'data-slide-keys': '' }, onPointerDown: click, onKeyDown: key,
          onFocus: () => setFocus(true), onBlur: () => setFocus(false) }}>
        <PrunedCells cells={pruned} />
        <GridLines color="rgba(255,255,255,.6)" width={0.6} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={3} dashed />
        {focus && (() => { const b = cellBox(cursor); return <rect x={b[0]} y={b[1]} width={CELL} height={CELL} fill="none" stroke={C.blue} strokeWidth="3.5" />; })()}
      </Photo>
    </div>
    <div className="gap-s5-col">
      <p className="gap-text gap-cap">按位置编号排布的图块</p>
      <Mosaic toks={toks} size={392} highlight={hot} label="每个保留的图块画在它的位置编号按逐行规则对应的格子">
        <GridLines color="rgba(255,255,255,.35)" width={0.5} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />
      </Mosaic>
    </div>
    <div className="gap-s5-side">
      <div className="gap-row gap-wrap" role="group" aria-label="快捷操作">
        <button className="gap-chip" onClick={() => setPruned(new Set([0]))}>只剪第 0 号</button>
        <button className="gap-chip" onClick={() => setPruned(new Set(ALL.slice(0, 24)))}>剪掉前两排</button>
        <button className="gap-chip" onClick={() => setPruned(new Set(HALF))}>剪掉一半</button>
        <button className="gap-chip" onClick={() => setPruned(new Set())}>清空</button>
      </div>
      <label className="gap-check"><input type="checkbox" checked={scoreOrder} onChange={e => setScoreOrder(e.target.checked)} />
        <span className="gap-text">按得分高低的顺序送入</span></label>
      <p className="gap-text">目标头部图块：原编号 <Ticket tone="muted">{HEAD}</Ticket> → 新编号 <Ticket tone={!head ? 'muted' : head.id === HEAD ? 'green' : 'red'}>{head ? head.id : '已剪'}</Ticket></p>
      <p className="gap-text gap-muted">右图：把每个图块放到它新编号对应的座位上，看它被“认”成了哪里。</p>
      <p className="gap-text">编号变化的 token：<b className={changed ? 'gap-red' : 'gap-green'}>{changed}</b> / {toks.length}</p>
      <p className={`gap-feedback ${n === 0 && !scoreOrder ? 'is-info' : 'is-bad'}`} aria-live="polite">{fb}</p>
    </div>
    <div className="gap-s5-ruler">
      <div className="gap-ruler-label"><span className="gap-text gap-muted">原编号</span><span className="gap-text gap-muted">新编号</span></div>
      <IdRuler toks={toks} width={1300} height={132} hot={hot} label="上轴为原编号，下轴为新编号；斜线表示编号被改变" />
    </div>
  </div>;
}
