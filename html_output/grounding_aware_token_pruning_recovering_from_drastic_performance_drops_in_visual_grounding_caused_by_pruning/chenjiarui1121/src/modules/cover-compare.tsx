import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';
import { BoxRect, C, GridLines, Mosaic, Photo, PrunedCells, TARGETS, TARGET_CELLS, Ticket, assignIds, misplaced, pruneKeep, useReducedMotion, N } from './gap-kit';

// Same image, same query, same 50 % CLS-style pruning (illustrative scores) on both sides.
// Old: kept tokens renumbered 0…71 (Fig. 3b). New: kept tokens keep their IDs (Fig. 3c).
const KEPT = pruneKeep('cls', 0.5, 'cap');
const KEPT_SET = new Set(KEPT);
const PRUNED = Array.from({ length: N }, (_, i) => i).filter(i => !KEPT_SET.has(i));
const HEAD = TARGET_CELLS.cap[0];
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

export function CoverCompare({ moduleId }: WidgetProps) {
  const { progress, playing } = useCoverPlayback();
  const reduced = useReducedMotion();
  const isNew = moduleId === 'newMethod';
  const p = reduced && !playing ? 1 : progress;
  const toks = assignIds(KEPT, isNew ? 'gap' : 'compact');
  const mis = misplaced(toks);
  const headId = toks.find(t => t.orig === HEAD)!.id;
  const phase = p < 0.18 ? 0 : p < 0.4 ? 1 : p < 0.72 ? 2 : 3;
  const fade = ease((p - 0.18) / 0.2);
  const slide = ease((p - 0.42) / 0.26);
  const hi = new Set(TARGET_CELLS.cap);
  const size = 344;
  const overlay = <>
    <GridLines color="rgba(255,255,255,.55)" width={0.6} />
    {phase >= 3 && <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />}
  </>;
  return <div className="gap-cover">
    {phase < 2
      ? <Photo size={size} label="一张图切成 12×12 个图块，剪掉一半">
          <GridLines color="rgba(255,255,255,.55)" width={0.6} />
          {phase === 1 && <PrunedCells cells={PRUNED} opacity={0.78 * fade} />}
          <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />
        </Photo>
      : <Mosaic toks={toks} size={size} from={isNew ? 1 : slide} highlight={hi}
          label={isNew ? '保留原编号：图块仍在原位置，只多出被剪的空格' : '重新编号：剩下的图块按新编号整体前移'}>{overlay}</Mosaic>}
    <div className="gap-cover-side">
      <p className={phase === 0 ? 'is-on' : ''}>① 定位：“戴黄帽子的观众”</p>
      <p className={phase === 1 ? 'is-on' : ''}>② 剪掉一半：144 → 72</p>
      <p className={phase === 2 ? 'is-on' : ''}>③ {isNew ? '沿用原编号' : '从 0 起重新编号'}</p>
      <div className="gap-cover-ticket">
        头顶 <Ticket tone="muted">{HEAD}</Ticket> → <Ticket tone={phase >= 2 ? (isNew ? 'green' : 'red') : 'muted'}>{phase >= 2 ? headId : '?'}</Ticket>
      </div>
      <p className={`gap-cover-result ${phase >= 3 ? (isNew ? 'is-good' : 'is-bad') : ''}`}>
        {phase >= 3 ? `编号改变 ${mis.count}/${toks.length}｜RefCOCO val ${isNew ? "51.42" : "15.34"}` : '④ 位置编号是否对应原位置……'}
      </p>
    </div>
  </div>;
}
