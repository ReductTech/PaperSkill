import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, LEVELS, TC, TD, TYPES, TYPE_ZH, series, wins, type DegType, type Series, Label } from './dv-kit';

// Table C (modalities) and Table D (fusion strategies), p.12; Fig. 5 / Fig. 6 (p.7) plot the same
// values. All on DV-500, LLaVA-1.5-7B backbone, accuracy %, higher is better.

type Group = 'mod' | 'fusion';
const IR_FLAT: Series = { orig: TC.ir, blur: [TC.ir, TC.ir, TC.ir, TC.ir], dark: [TC.ir, TC.ir, TC.ir, TC.ir], fog: [TC.ir, TC.ir, TC.ir, TC.ir] };
const SETS: Record<Group, { name: string; s: Series; col: string }[]> = {
  mod: [
    { name: '只用 RGB（未微调）', s: TC.rgb, col: C.red },
    { name: '只用红外（微调）', s: IR_FLAT, col: C.grey },
    { name: 'RGB + 红外（DualVision）', s: TC.dv, col: C.green },
  ],
  fusion: TD.map((x, i) => ({ name: x.name, s: x.s, col: [C.purple, '#b49cf0', C.red, C.green][i] })),
};
const X = (i: number) => 110 + i * 150;

export function S16Ablation(_: WidgetProps) {
  const [set, setSet] = useState<Group>('mod');
  const [t, setT] = useState<DegType>('blur');
  const rows = SETS[set];
  const lo = set === 'mod' ? 60 : 78, hi = set === 'mod' ? 90 : 89;
  const Y = (v: number) => 20 + (hi - v) / (hi - lo) * 380;
  const ticks = set === 'mod' ? [60, 70, 80, 90] : [78, 81, 84, 87];
  const vals = rows.map(r => series(r.s, t));
  const w = wins(rows.map(r => r.s));
  let fb: string;
  if (set === 'mod') {
    const gap = vals[2][4] - Math.max(vals[0][4], vals[1][4]);
    fb = `${TYPE_ZH[t]}最高：只用 RGB ${vals[0][4].toFixed(1)}%，只用红外 ${TC.ir}%（没有 RGB 可退化，表中只有一个值），两者融合 ${vals[2][4].toFixed(2)}%，比更好的单模态高 ${gap.toFixed(1)} 点。`;
  } else {
    const better = vals.slice(0, 3).flatMap((v, k) => v.map((y, i) => y > vals[3][i] + 1e-9 ? `${rows[k].name}在${LEVELS[i]}` : '')).filter(Boolean);
    fb = `DualVision 在 13 种条件中赢 ${w[3]} 种（相加 ${w[0]}、自适应 ${w[1]}、拼接 ${w[2]}，并列都算）。${TYPE_ZH[t]}下${better.length ? `被超过的位置：${better.join('、')}。` : '五档都最高。'}`;
  }
  return <div className="dv-page dv-s12">
    <svg viewBox="0 0 860 470" width="860" height="470" role="img" aria-label={`${set === 'mod' ? '表 C' : '表 D'}：${TYPE_ZH[t]}下的点图`}>
      {ticks.map(v => <g key={v}><line x1="70" x2="850" y1={Y(v)} y2={Y(v)} stroke={C.line} /><Label x={0} y={Y(v) + 9} size={26} fill={C.muted}>{v}</Label></g>)}
      {LEVELS.map((s, i) => <Label key={s} x={X(i)} y={462} size={26} anchor="middle" fill={C.muted}>{s}</Label>)}
      {vals.map((v, k) => <g key={rows[k].name}>
        {v.map((y, i) => <circle key={i} cx={X(i) + (k - (rows.length - 1) / 2) * 22} cy={Y(y)} r="11" fill={rows[k].col} stroke="#ffffff" strokeWidth="2" style={{ transition: 'cy .35s' }}><title>{`${rows[k].name} · ${LEVELS[i]}：${y}%`}</title></circle>)}
      </g>)}
    </svg>
    <div className="dv-s12-side">
      <div className="dv-row" role="group" aria-label="消融对象">
        <button className={`dv-chip ${set === 'mod' ? 'is-on' : ''}`} aria-pressed={set === 'mod'} onClick={() => setSet('mod')}>少一种图</button>
        <button className={`dv-chip ${set === 'fusion' ? 'is-on' : ''}`} aria-pressed={set === 'fusion'} onClick={() => setSet('fusion')}>换融合方式</button>
      </div>
      <div className="dv-row" role="group" aria-label="退化类型">
        {TYPES.map(x => <button key={x.id} className={`dv-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.zh}</button>)}
      </div>
      <div className="dv-s12-legend">{rows.map((r, k) => <span key={r.name} className="dv-text"><span className="dv-key" style={{ background: r.col }} />{r.name}{set === 'fusion' ? `　赢 ${w[k]}` : ''}</span>)}</div>
      <p className="dv-text dv-s12-note" aria-live="polite">{fb}</p>
    </div>
  </div>;
}
