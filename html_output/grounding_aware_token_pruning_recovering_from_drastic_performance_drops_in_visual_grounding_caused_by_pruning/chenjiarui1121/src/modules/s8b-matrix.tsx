import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, GridLines, Mosaic, N, TARGETS, TARGET_CELLS, assignIds, misplaced, pruneKeep, type Tok } from './gap-kit';
import { TABLE5 } from './gap-data';

// The 2 × 2 layout is the tutorial's own arrangement of Table 5 and Fig. 2 (LLaVA-v1.5-7B, RefCOCO val).
const ROW = TABLE5[0];
const ALL = Array.from({ length: N }, (_, i) => i);
const KEPT = pruneKeep('cls', 0.5);
const SHIFT = 12; // illustrative: Fig. 2 does not state the shift amount
const HOT = new Set(TARGET_CELLS.cap);

type Key = 'full-ok' | 'full-bad' | 'cut-ok' | 'cut-bad';
const CELLS: Record<Key, { name: string; value: string; toks: Tok[]; tone: string; say: string }> = {
  'full-ok': { name: '不剪枝', value: String(ROW.full[0]), tone: 'is-base', toks: assignIds(ALL, 'gap'),
    say: '基线：token 全在，编号正确，RefCOCO val 56.14。' },
  'full-bad': { name: '只扰乱编号', value: '显著下降', tone: 'is-bad', toks: ALL.map(orig => ({ orig, id: (orig - SHIFT + N) % N })),
    say: '一个 token 都没删，定位显著下降，问答几乎不受影响。原文这一组只有柱状图、没有数值，所以只比较高低。' },
  'cut-ok': { name: 'GAP', value: String(ROW.gap[0]), tone: 'is-good', toks: assignIds(KEPT, 'gap'),
    say: '内容同样减少，编号正确，51.42。只比不剪枝低 4.72，这大致是“少了内容”本身的代价。' },
  'cut-bad': { name: '标准剪枝', value: String(ROW.pruned[0]), tone: 'is-bad', toks: assignIds(KEPT, 'compact'),
    say: '内容减少，编号也错位，15.34。同样保留一半，编号对不对相差 36.08。' },
};

export function S8bMatrix(_: WidgetProps) {
  const [k, setK] = useState<Key>('cut-bad');
  const cell = CELLS[k];
  const mis = misplaced(cell.toks);
  const btn = (key: Key) => <button className={`gap-mx ${CELLS[key].tone} ${k === key ? 'is-on' : ''}`} aria-pressed={k === key} onClick={() => setK(key)}>
    <b className="gap-text">{CELLS[key].name}</b><span className={key === 'full-bad' ? 'gap-text' : 'gap-em'}>{CELLS[key].value}</span>
  </button>;
  return <div className="gap-page gap-s8b">
    <div className="gap-s8b-left">
      <Mosaic toks={cell.toks} size={400} highlight={HOT} label={`${cell.name}：按位置编号摆放的图块`}>
        <GridLines color="rgba(255,255,255,.35)" width={0.5} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />
      </Mosaic>
      <p className="gap-text gap-muted">按位置编号摆放的图块</p>
    </div>
    <div className="gap-s8b-side">
      <div className="gap-matrix">
        <span /><span className="gap-text gap-mh">编号正确</span><span className="gap-text gap-mh">编号错位</span>
        <span className="gap-text gap-mh">token 全在</span>{btn('full-ok')}{btn('full-bad')}
        <span className="gap-text gap-mh">token 被剪</span>{btn('cut-ok')}{btn('cut-bad')}
      </div>
      <p className="gap-text">保留 token：<b>{cell.toks.length}</b> / {N}　编号改变：<b className={mis.count ? 'gap-red' : 'gap-green'}>{mis.count}</b> 个</p>
      <p className={`gap-feedback ${cell.tone === 'is-bad' ? 'is-bad' : cell.tone === 'is-good' ? 'is-good' : 'is-info'}`} aria-live="polite">{cell.say}</p>
    </div>
  </div>;
}
