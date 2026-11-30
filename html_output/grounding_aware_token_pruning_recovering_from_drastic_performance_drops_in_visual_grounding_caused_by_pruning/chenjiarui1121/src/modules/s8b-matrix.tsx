import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, GridLines, Mosaic, N, TARGETS, TARGET_CELLS, assignIds, misplaced, pruneKeep, type Tok } from './gap-kit';
import { TABLE5 } from './gap-data';

const ROW = TABLE5[0];
const ALL = Array.from({ length: N }, (_, i) => i);
const KEPT = pruneKeep('cls', 0.5);
const SHIFT = 12;
const HOT = new Set(TARGET_CELLS.cap);

type Key = 'full-ok' | 'full-bad' | 'cut-ok' | 'cut-bad';
const CELLS: Record<Key, { name: string; value: string; toks: Tok[]; tone: string; say: string }> = {
  'full-ok': { name: '不剪枝（基线）', value: String(ROW.full[0]), tone: 'is-base', toks: assignIds(ALL, 'gap'),
    say: '对照组：视觉 token 完整、position ID 正确，RefCOCO val 达 56.14。' },
  'full-bad': { name: '只扰乱编号', value: '显著暴跌', tone: 'is-bad', toks: ALL.map(orig => ({ orig, id: (orig - SHIFT + N) % N })),
    say: '100% 信息都在，仅扰乱 position ID 就导致定位显著暴跌、问答无损（原文图 2b 仅给柱高未列数值）。' },
  'cut-ok': { name: 'GAP（剪枝+原编号）', value: String(ROW.gap[0]), tone: 'is-good', toks: assignIds(KEPT, 'gap'),
    say: '同样砍掉一半 token，仅保留原编号就回到 51.42——较不剪枝只差 4.72，这才是“信息减少”本身的真实代价。' },
  'cut-bad': { name: '标准剪枝', value: String(ROW.pruned[0]), tone: 'is-bad', toks: assignIds(KEPT, 'compact'),
    say: '砍一半 token 再重排连续编号，暴跌至 15.34——与 GAP 仅差在编号，分数却相差整整 36.08！' },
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
      <p className="gap-text gap-muted">按 position ID 还原出的空间布局</p>
    </div>
    <div className="gap-s8b-side">
      <div className="gap-matrix">
        <span /><span className="gap-text gap-mh">编号正确</span><span className="gap-text gap-mh">编号错位</span>
        <span className="gap-text gap-mh">token 完整</span>{btn('full-ok')}{btn('full-bad')}
        <span className="gap-text gap-mh">剪除 50%</span>{btn('cut-ok')}{btn('cut-bad')}
      </div>
      <p className="gap-text">保留 token：<b>{cell.toks.length}</b> / {N}　编号错位：<b className={mis.count ? 'gap-red' : 'gap-green'}>{mis.count}</b> 个</p>
      <p className={`gap-feedback ${cell.tone === 'is-bad' ? 'is-bad' : cell.tone === 'is-good' ? 'is-good' : 'is-info'}`} aria-live="polite">{cell.say}</p>
    </div>
  </div>;
}
