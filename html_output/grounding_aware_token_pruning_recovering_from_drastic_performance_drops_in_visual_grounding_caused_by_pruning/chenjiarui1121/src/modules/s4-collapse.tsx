import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, Chart, GridLines, N, Photo, PrunedCells, TARGETS, pruneKeep, fmt, type Lab } from './gap-kit';
import { FIG4, TABLE1, TABLE5, TABLE8 } from './gap-data';

const W = 1060, H = 310, PL = 70, PR = 44, PT = 34, PB = 52;
const x = (t: number) => PL + (t / 100) * (W - PL - PR);
const y = (v: number) => PT + (1 - v / 75) * (H - PT - PB);
const GQA = TABLE8[0].gqa; // LLaVA-v1.5-7B: w/o, CLS-visual 50 %
const REF = [TABLE5[0].full[0], TABLE5[0].pruned[0]]; // LLaVA-v1.5-7B RefCOCO val: 56.14 → 15.34

export function S4Collapse(_: WidgetProps) {
  const [i, setI] = useState(3);
  const [gq, setGq] = useState(30);
  const [gr, setGr] = useState(30);
  const [shown, setShown] = useState(false);
  const t = FIG4.tokens[i], v = FIG4.cls[i];
  const exact = i === 3;
  const kept = useMemo(() => new Set(pruneKeep('cls', t / 100, 'cap')), [t]);
  const pruned = Array.from({ length: N }, (_, j) => j).filter(j => !kept.has(j));
  
  const path = FIG4.tokens.map((tk, j) => `${j ? 'L' : 'M'}${x(tk)} ${y(FIG4.cls[j])}`).join(' ');
  const labels: Lab[] = [
    ...[0, 25, 50, 75].map(g => ({ x: PL - 12, y: y(g) + 9, t: g, a: 'end' as const })),
    ...[0, 25, 50, 75, 100].map(g => ({ x: x(g), y: H - 12, t: `${g}%`, a: (g === 100 ? 'end' : g === 0 ? 'start' : 'middle') as Lab['a'] })),
    { x: x(2), y: y(FIG4.baseline) - 12, t: '不剪枝 64.41' },
    { x: x(t) + (t > 70 ? 22 : -22), y: y(v) - 16, t: `${exact ? '' : '≈'}${fmt(v, 2)}`, a: t > 70 ? 'start' : 'end', c: C.orange, b: true },
  ];
  return <div className="gap-page gap-s4">
    <div className="gap-s4-left">
      <Photo size={372} label={`保留约 ${Math.round(t)}% 图块`}>
        <PrunedCells cells={pruned} />
        <GridLines color="rgba(255,255,255,.5)" width={0.6} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={3} dashed />
      </Photo>
      {shown && <div className="gap-callout">
        <p className="gap-text"><b>MiniGPTv2 只剪 1%</b></p>
        <p className="gap-text">RefCOCO val：{TABLE1.refFull} → <b className="gap-red">{TABLE1.refPruned}</b></p>
        <p className="gap-text">GQA：{TABLE1.gqaFull} → <b className="gap-blue">{TABLE1.gqaPruned}</b></p>
      </div>}
      {!shown && <p className="gap-text gap-muted">左图：按 CLS-视觉打分保留一半图块。</p>}
    </div>
    {!shown ? <div className="gap-s4-right gap-guess">
      <p className="gap-h">拖动滑块，写下你的猜测</p>
      <label className="gap-slider is-stack">
        <span className="gap-text">问答 GQA 准确率（不剪枝 {GQA[0]}）→ 你的预测 <b className="gap-orange">{gq}</b></span>
        <input type="range" min={0} max={GQA[0]} step={0.5} value={gq} onChange={e => setGq(Number(e.target.value))} aria-valuetext={`预测 GQA ${gq}`} />
      </label>
      <label className="gap-slider is-stack">
        <span className="gap-text">定位 RefCOCO val 准确率（不剪枝 {REF[0]}）→ 你的预测 <b className="gap-orange">{gr}</b></span>
        <input type="range" min={0} max={REF[0]} step={0.5} value={gr} onChange={e => setGr(Number(e.target.value))} aria-valuetext={`预测 RefCOCO val ${gr}`} />
      </label>
      <div className="gap-row"><button className="gap-btn gap-btn-main" onClick={() => setShown(true)}>提交预测，查看实测</button></div>
    </div> : <div className="gap-s4-right">
      <Chart w={W} h={H} labels={labels} label="LLaVA-v1.5-7B 在 RefCOCO testA 上的准确率随保留比例变化">
        {[0, 25, 50, 75].map(g => <line key={g} x1={PL} x2={W - PR} y1={y(g)} y2={y(g)} stroke={C.line} strokeWidth="1.5" />)}
        <line x1={x(0)} x2={x(100)} y1={y(FIG4.baseline)} y2={y(FIG4.baseline)} stroke={C.muted} strokeWidth="3" strokeDasharray="12 8" />
        <path d={path} fill="none" stroke={C.red} strokeWidth="5" />
        {FIG4.tokens.map((tk, j) => <circle key={j} cx={x(tk)} cy={y(FIG4.cls[j])} r={j === i ? 13 : 8}
          fill={j === i ? C.orange : C.red} stroke="#fff" strokeWidth="3" style={{ cursor: 'pointer' }} onClick={() => setI(j)} />)}
        <line x1={x(t)} x2={x(t)} y1={y(v) + 14} y2={y(0)} stroke={C.orange} strokeWidth="2" strokeDasharray="6 6" />
      </Chart>
      <label className="gap-slider">
        <span className="gap-text">保留比例</span>
        <input type="range" min={0} max={FIG4.tokens.length - 1} step={1} value={i} onChange={e => setI(Number(e.target.value))}
          aria-valuetext={`保留约 ${Math.round(t)}%，准确率约 ${fmt(v, 1)}`} />
        <b className="gap-text gap-blue">约 {Math.round(t)}%</b>
      </label>
      <div className="gap-s4-pair">
        <div><span className="gap-text">GQA（保留 50%）<span className="gap-orange">｜你预测 {gq}</span></span>
          <span className="gap-meter is-wide" aria-hidden="true"><span style={{ width: `${(GQA[1] / 70) * 100}%`, background: C.blue }} /><i style={{ left: `calc(${(gq / 70) * 100}% - ${gq * 0.07}px)`, background: C.orange, width: 5 }} /></span>
          <b className="gap-text gap-blue">{GQA[0]} → {GQA[1]}</b></div>
        <div><span className="gap-text">RefCOCO val（保留 50%）<span className="gap-orange">｜你预测 {gr}</span></span>
          <span className="gap-meter is-wide" aria-hidden="true"><span style={{ width: `${(REF[1] / 70) * 100}%`, background: C.red }} /><i style={{ left: `calc(${(gr / 70) * 100}% - ${gr * 0.07}px)`, background: C.orange, width: 5 }} /></span>
          <b className="gap-text gap-red">{REF[0]} → {REF[1]}</b></div>
      </div>
      <p className="gap-feedback is-bad" aria-live="polite">
        {exact ? `你预测 GQA ${gq}、RefCOCO val ${gr}；实测 GQA 只降 ${fmt(GQA[0] - GQA[1], 2)}，RefCOCO val 降 ${fmt(REF[0] - REF[1], 2)}。掉分几乎只发生在定位题上。`
          : t > 70 ? `RefCOCO testA 上，保留约 ${Math.round(t)}% 时已明显低于不剪枝的 64.41。`
          : `RefCOCO testA 上，保留约 ${Math.round(t)}% 时只剩约 ${fmt(v, 1)}。`}
      </p>
    </div>}
  </div>;
}
