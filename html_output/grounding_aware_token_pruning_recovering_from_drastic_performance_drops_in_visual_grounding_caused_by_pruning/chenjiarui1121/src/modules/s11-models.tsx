import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, Chart, PrunedThumb, fmt } from './gap-kit';
import { SPLITS, SPLITS_SHORT, SPLIT_GROUPS, TABLE4, TABLE5 } from './gap-data';

const W = 930, H = 404, PL = 64, PT = 24, PB = 86;
const y = (v: number) => PT + (1 - v / 100) * (H - PT - PB);
const gw = (W - PL) / 8, bw = 26;
const NOTE: Record<string, string> = {
  llava15: '26.8% → 92.5%，五个模型中加 GAP 后最高。',
  llava16: '剪枝后仍有 63.3%，加 GAP 到 86.4%。',
  next: '56.0% → 85.2%。',
  minigpt: '剪枝后只剩 3.7%，加 GAP 到 79.0%，提升 75.3 个百分点，五个模型中最大。',
  shikra: '10.1% → 54.4%，五个模型中加 GAP 后最低。',
};

export function S11Models(_: WidgetProps) {
  const [m, setM] = useState(0);
  const [sp, setSp] = useState(0);
  const row = TABLE5[m];
  const series = [
    { key: 'full', label: '不剪枝', color: '#8e9ab0', vals: row.full },
    { key: 'pruned', label: '剪掉 50%', color: C.red, vals: row.pruned },
    { key: 'gap', label: '剪掉 50% + GAP', color: C.green, vals: row.gap },
  ];
  return <div className="gap-page gap-s11">
    <div className="gap-s11-chart">
      <div className="gap-row gap-wrap" role="group" aria-label="模型">
        {TABLE5.map((r, i) => <button key={r.id} className={`gap-chip ${m === i ? 'is-on' : ''}`} aria-pressed={m === i} onClick={() => setM(i)}>{r.name}</button>)}
      </div>
      <Chart w={W} h={H} label={`${row.name} 在 8 个指代定位数据集上的准确率（不剪枝/剪掉 50%/+GAP）：${SPLITS.map((sp, i) => `${sp} ${row.full[i]}/${row.pruned[i]}/${row.gap[i]}`).join('；')}`} labels={[
        ...[0, 25, 50, 75, 100].map(g => ({ x: PL - 10, y: y(g) + 9, t: g, a: 'end' as const })),
        ...SPLITS_SHORT.map((sp, i) => ({ x: PL + i * gw + gw / 2, y: y(0) + 34, t: sp, a: 'middle' as const })),
        ...SPLIT_GROUPS.map(g => ({ x: PL + ((g.from + g.to + 1) / 2) * gw, y: H - 10, t: g.name, a: 'middle' as const, c: C.ink, b: true })),
      ]}>
        {[0, 25, 50, 75, 100].map(g => <line key={g} x1={PL} x2={W} y1={y(g)} y2={y(g)} stroke={C.line} strokeWidth="1.5" />)}
        <rect x={PL + sp * gw + 2} y={PT - 6} width={gw - 4} height={y(0) - PT + 6} rx="8" fill="#eef3fb" />
        {SPLITS.map((name, i) => <g key={name} style={{ cursor: 'pointer' }} onClick={() => setSp(i)} tabIndex={0} role="button" aria-label={`查看 ${name}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSp(i); } }}>
          <rect x={PL + i * gw} y={PT} width={gw} height={y(0) - PT} fill="transparent" />
          {series.map((se, j) => { const x = PL + i * gw + (gw - 3 * bw) / 2 + j * bw; const v = se.vals[i];
            return <rect key={se.key} className="gap-bar" x={x} y={y(v)} width={bw - 3} height={y(0) - y(v)} fill={se.color} rx="3"><title>{`${name} · ${se.label}：${v}`}</title></rect>; })}
        </g>)}
      </Chart>
      <div className="gap-legend">{series.map(se => <span key={se.key} className="gap-text"><i style={{ background: se.color }} />{se.label}</span>)}</div>
    </div>
    <div className="gap-s11-side">
      <p className="gap-text gap-muted">8 个数据集平均，相对不剪枝</p>
      <div className="gap-s11-big">
        <span><b className="gap-em gap-red">{row.avg[1]}%</b><span className="gap-text">剪掉 50%</span></span>
        <span className="gap-em gap-muted">→</span>
        <span><b className="gap-em gap-green">{row.avg[2]}%</b><span className="gap-text">+ GAP</span></span>
      </div>
      <p className="gap-text">{TABLE4[row.id]}{row.reproduced ? '；不剪枝基线由作者复现' : ''}</p>
      <p className="gap-feedback is-good" aria-live="polite">{NOTE[row.id]}</p>
      <p className="gap-text"><b>{SPLITS[sp]}</b>（点柱组切换）<br />{row.full[sp]} → <b className="gap-red">{row.pruned[sp]}</b> → <b className="gap-green">{row.gap[sp]}</b>，Δ = +{fmt(row.gap[sp] - row.pruned[sp], 2)}</p>
      <div className="gap-row"><PrunedThumb size={120} /><p className="gap-text">五个模型剪枝后均下降超过 40%，加 GAP 提升 23%–75%。</p></div>
    </div>
  </div>;
}
