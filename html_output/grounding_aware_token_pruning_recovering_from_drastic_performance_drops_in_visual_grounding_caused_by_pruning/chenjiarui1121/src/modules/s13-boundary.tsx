import React, { useMemo, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, CELL, G, GridLines, N, Photo, PrunedCells, TARGETS, TARGET_CELLS, clamp, pruneKeep, svgPoint } from './gap-kit';
import { TABLE3, TABLE8 } from './gap-data';

const BASE = pruneKeep('cls', 0.5);
const S = 3; // 3 × 3 block of extra-pruned patches

export function S13Boundary(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pos, setPos] = useState({ r: 1, c: 8 }); // top-left cell of the block
  const [down, setDown] = useState(false);
  const block = useMemo(() => {
    const s = new Set<number>();
    for (let r = pos.r; r < pos.r + S; r++) for (let c = pos.c; c < pos.c + S; c++) s.add(r * G + c);
    return s;
  }, [pos]);
  const kept = BASE.filter(i => !block.has(i));
  const keptSet = new Set(kept);
  const pruned = Array.from({ length: N }, (_, i) => i).filter(i => !keptSet.has(i));
  const left = TARGET_CELLS.cap.filter(i => keptSet.has(i)).length;
  const pick = (e: React.PointerEvent) => {
    const p = svgPoint(svgRef.current!, e.clientX, e.clientY);
    setPos({ r: clamp(Math.floor(p.y / CELL) - 1, 0, G - S), c: clamp(Math.floor(p.x / CELL) - 1, 0, G - S) });
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setPos(p => ({ r: clamp(p.r + d[0], 0, G - S), c: clamp(p.c + d[1], 0, G - S) }));
  };
  const trim = TABLE3.trim;
  const vqa = TABLE8[0];
  return <div className="gap-page gap-s13">
    <div className="gap-s13-left">
      <Photo size={470} label="拖动橙色剪除区域：区域内的图块全部被剪掉，GAP 照常保留其余 token 的原编号"
        overlayProps={{ ref: svgRef, tabIndex: 0, className: 'gap-clickable', role: 'button', ...{ 'data-slide-keys': '' }, onKeyDown: key,
          onPointerDown: e => { setDown(true); (e.currentTarget as Element).setPointerCapture?.(e.pointerId); pick(e); },
          onPointerMove: e => down && pick(e), onPointerUp: () => setDown(false), onPointerCancel: () => setDown(false) }}>
        <PrunedCells cells={pruned} />
        <GridLines color="rgba(255,255,255,.55)" width={0.6} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />
        <rect x={pos.c * CELL} y={pos.r * CELL} width={S * CELL} height={S * CELL} fill="rgba(240,126,71,.18)" stroke={C.orange} strokeWidth="4" style={{ cursor: 'grab' }} />
      </Photo>
      <p className="gap-text">目标图块保留 <b className={`gap-em ${left === 6 ? 'gap-green' : 'gap-red'}`}>{left} / 6</b>
        <span className="gap-muted">　保留下来的 token 编号都正确</span></p>
    </div>
    <div className="gap-s13-right">
      <p className={`gap-feedback ${left === 6 ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {left === 6 ? '剪除区域没有覆盖目标：目标的 6 个图块都在，且 GAP 下位置编号与剪枝前一致。把剪除区域拖到目标上试试。'
          : `目标的图块只剩 ${left}/6：被剪的 token 已完全丢弃，GAP 只保留其余 token 的位置编号，无法补回被丢弃图块的内容。`}
      </p>
      <div className="gap-limit">
        <h3 className="gap-h">保留比例很低时，加 GAP 仍远低于不剪枝</h3>
        <div className="gap-limit-bars">
          {[{ l: '不剪枝', v: TABLE3.full[0], c: '#8e9ab0' }, { l: `TRIM 留 ${trim.tokens}%`, v: trim.pruned[0], c: C.red }, { l: `TRIM + GAP`, v: trim.gap[0], c: C.green }].map(d =>
            <div key={d.l}><span className="gap-text">{d.l}</span><span className="gap-meter is-wide" aria-hidden="true"><span style={{ width: `${d.v / 60 * 100}%`, background: d.c }} /></span><b className="gap-text">{d.v}</b></div>)}
        </div>
        <p className="gap-text gap-muted">LLaVA-v1.5-7B，RefCOCO val；PruMerge+ 留 25% 加 GAP 也只到 {TABLE3.prumerge.gap[0]}。</p>
      </div>
      <div className="gap-limit">
        <h3 className="gap-h">VQA 任务上 GAP 的影响很小</h3>
        <p className="gap-text">GQA {vqa.gqa[1]} → {vqa.gqa[2]}，OKVQA {vqa.okvqa[1]} → {vqa.okvqa[2]}，VizWiz {vqa.vizwiz[1].toFixed(2)} → {vqa.vizwiz[2]}</p>
      </div>
      <div className="gap-limit">
        <h3 className="gap-h">还没验证过的地方</h3>
        <p className="gap-text">只测了 RefCOCO/+/g 和 5 个模型；“错位是主因”有消融支持，结论中仍称假设。</p>
      </div>
    </div>
  </div>;
}
