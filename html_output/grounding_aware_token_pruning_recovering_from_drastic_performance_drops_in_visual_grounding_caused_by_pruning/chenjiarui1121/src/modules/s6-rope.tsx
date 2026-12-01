import React, { useMemo, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, CELL, Chart, G, GridLines, N, Photo, PrunedCells, ROPE_D, Ticket, cellOf, clamp, fmt, pruneKeep, ropeScore, ropeTheta, svgPoint, type Lab } from './gap-kit';

const A = 51; // the yellow cap's head (row 4, col 3)
const KEPT = new Set(pruneKeep('cls', 0.5));
const COMPACT_ID = (() => { const m = new Map<number, number>(); [...KEPT].sort((a, b) => a - b).forEach((o, j) => m.set(o, j)); return m; })();
const PRUNED = Array.from({ length: N }, (_, i) => i).filter(i => !KEPT.has(i));
const centre = (i: number) => { const { row, col } = cellOf(i); return { x: (col + 0.5) * CELL, y: (row + 0.5) * CELL }; };
const rel = (from: number, to: number) => { const a = cellOf(from), b = cellOf(to); return { dr: b.row - a.row, dc: b.col - a.col }; };
const say = ({ dr, dc }: { dr: number; dc: number }) => {
  if (!dr && !dc) return '同一格';
  const v = dr ? `${dr > 0 ? '下' : '上'} ${Math.abs(dr)} 行` : '';
  const h = dc ? `${dc > 0 ? '右' : '左'} ${Math.abs(dc)} 列` : '';
  return [v, h].filter(Boolean).join('、');
};

// Score curve s(Δ) over every Δ reachable from A in the original grid (−51 … 92).
const CW = 684, CH = 168, CL = 56, CR = 12, CT = 14, CB = 40, DMIN = -A, DMAX = N - 1 - A;
const cx = (d: number) => CL + ((d - DMIN) / (DMAX - DMIN)) * (CW - CL - CR);
const cy = (v: number) => CT + ((1 - v) / 1) * (CH - CT - CB);
const CURVE = Array.from({ length: DMAX - DMIN + 1 }, (_, i) => DMIN + i).map((d, i) => `${i ? 'L' : 'M'}${cx(d).toFixed(1)} ${cy(ropeScore(d)).toFixed(1)}`).join(' ');
const DIALS = [0, 16].map(i => ({ i, period: (2 * Math.PI) / ropeTheta(i), perId: (ropeTheta(i) * 180) / Math.PI }));

function Dial({ period, idA, idB, label }: { period: number; idA: number; idB: number; label: string }) {
  const R = 74, cx = 92, cy = 92;
  const ang = (id: number) => (2 * Math.PI * id) / period - Math.PI / 2;
  const hand = (id: number, color: string, len: number) => <line x1={cx} y1={cy} x2={cx + len * Math.cos(ang(id))} y2={cy + len * Math.sin(ang(id))} stroke={color} strokeWidth="7" strokeLinecap="round" />;
  const d = (((idB - idA) % period) + period) % period;
  const deg = Math.round((d / period) * 360);
  const a0 = ang(idA), a1 = ang(idA) + (2 * Math.PI * d) / period;
  const r = 40;
  const arc = d === 0 ? '' : `M${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}`;
  return <div className="gap-dial">
    <svg viewBox="0 0 184 184" width={184} height={184} role="img" aria-label={`${label}：两针相差 ${deg} 度`}>
      <circle cx={cx} cy={cy} r={R + 8} fill="#f7f3ff" stroke={C.purple} strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return <line key={i} x1={cx + (R + 2) * Math.cos(a)} y1={cy + (R + 2) * Math.sin(a)} x2={cx + (R + 8) * Math.cos(a)} y2={cy + (R + 8) * Math.sin(a)} stroke={C.purple} strokeWidth="2" opacity=".5" />; })}
      {arc && <path d={arc} fill="none" stroke={C.purple} strokeWidth="5" opacity=".55" />}
      {hand(idA, C.orange, R - 6)}
      {hand(idB, C.blue, R - 18)}
      <circle cx={cx} cy={cy} r="7" fill={C.ink} />
    </svg>
    <p className="gap-text"><b>{label}</b><br />两针差 <b className="gap-purple">{deg}°</b></p>
  </div>;
}

export function S6Rope(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [b, setB] = useState(63);
  const [compact, setCompact] = useState(false);
  const [down, setDown] = useState(false);
  const idOf = (i: number) => (compact ? COMPACT_ID.get(i) : i);
  const idA = idOf(A)!, idBraw = idOf(b);
  const bGone = idBraw === undefined;
  const idB = idBraw ?? 0;
  const delta = idB - idA;
  const believed = A + delta;
  const truth = rel(A, b);
  const thought = believed >= 0 && believed < N ? rel(A, believed) : null;
  const same = !bGone && believed === b;
  const trueDelta = b - A;
  const score = ropeScore(delta);
  const pick = (e: React.PointerEvent) => {
    const p = svgPoint(svgRef.current!, e.clientX, e.clientY);
    const i = clamp(Math.floor(p.y / CELL), 0, G - 1) * G + clamp(Math.floor(p.x / CELL), 0, G - 1);
    if (i !== A) setB(i);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -G, ArrowDown: G } as Record<string, number>)[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setB(x => { const n = clamp(x + d, 0, N - 1); return n === A ? x : n; });
  };
  const pa = centre(A), pb = centre(b), pt = thought ? centre(believed) : null;
  return <div className="gap-page gap-s6">
    <Photo size={440} label="拖动蓝色标记 B，比较它与橙色 A 的编号差"
      overlayProps={{ ref: svgRef, tabIndex: 0, className: 'gap-clickable', role: 'button', ...{ 'data-slide-keys': '' }, onKeyDown: key,
        onPointerDown: e => { setDown(true); (e.currentTarget as Element).setPointerCapture?.(e.pointerId); pick(e); },
        onPointerMove: e => down && pick(e), onPointerUp: () => setDown(false), onPointerCancel: () => setDown(false) }}>
      {compact && <PrunedCells cells={PRUNED} opacity={0.6} />}
      <GridLines color="rgba(255,255,255,.6)" width={0.6} />
      <defs><marker id="gap-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={C.blue} /></marker>
        <marker id="gap-arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={C.red} /></marker></defs>
      {!bGone && pt && !same && <line x1={pa.x} y1={pa.y} x2={pt.x} y2={pt.y} stroke={C.red} strokeWidth="3.5" strokeDasharray="7 5" markerEnd="url(#gap-arr-r)" />}
      {!bGone && pt && !same && <circle cx={pt.x} cy={pt.y} r="11" fill="none" stroke={C.red} strokeWidth="3.5" strokeDasharray="5 4" />}
      <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={C.blue} strokeWidth="3.5" markerEnd="url(#gap-arr-b)" />
      <circle cx={pa.x} cy={pa.y} r="11" fill={C.orange} stroke="#fff" strokeWidth="3" />
      <circle cx={pb.x} cy={pb.y} r="13" fill={bGone ? '#9aa3b2' : C.blue} stroke="#fff" strokeWidth="3" style={{ cursor: 'grab' }} />
    </Photo>
    <div className="gap-s6-dials">
      {DIALS.map(d => <Dial key={d.i} period={d.period} idA={idA} idB={idB} label={`第 ${d.i} 组：每号转 ${fmt(d.perId, 1)}°`} />)}
    </div>
    <div className="gap-s6-side">
      <div className="gap-row gap-wrap" role="group" aria-label="编号方式">
        <button className={`gap-chip ${!compact ? 'is-on' : ''}`} aria-pressed={!compact} onClick={() => setCompact(false)}>原始编号</button>
        <button className={`gap-chip ${compact ? 'is-on' : ''}`} aria-pressed={compact} onClick={() => setCompact(true)}>剪掉一半后重新编号</button>
      </div>
      <p className="gap-formula gap-text">
        <SymbolHint meaning="s：A 对 B 的注意力打分（softmax 之前，未除以 √d）。">s</SymbolHint> = ⟨<SymbolHint meaning="R(mθ)：RoPE 按 A 的位置编号 m 把查询向量的第 i 组二维分量旋转 m·θᵢ 角。">R(mθ)</SymbolHint>q, <SymbolHint meaning="R(nθ)：按 B 的位置编号 n 旋转键向量。">R(nθ)</SymbolHint>k⟩ = ⟨q, R((<SymbolHint meaning="Δ = n − m：B 与 A 的位置编号之差。旋转后的打分只通过它依赖位置。">n − m</SymbolHint>)θ)k⟩，<SymbolHint meaning="θᵢ：第 i 组的旋转频率，标准 RoPE 取 10000^(−2i/d)，i = 0 … d/2 − 1。">θᵢ = 10000<sup>−2i/d</sup></SymbolHint>
      </p>
      <p className="gap-text gap-muted">补充：取 <SymbolHint meaning="d：每个注意力头的维度。LLaVA-v1.5 的 Vicuna-7B 为 128（LLaMA 架构，背景知识）。">d = {ROPE_D}</SymbolHint>，并设 q = k、每组分量为 (1, 0)，只看位置的作用：s(Δ) = Σ cos(Δθᵢ) / 64。</p>
      <p className="gap-text">{bGone ? 'B 已被剪掉，没有打分。' : <>
        A <Ticket tone="orange">{idA}</Ticket> B <Ticket tone="blue">{idB}</Ticket> Δ = <b className="gap-purple">{delta}</b>，s = <b className={`gap-em ${same ? 'gap-green' : 'gap-red'}`}>{fmt(score, 3)}</b>
        {!same && <span className="gap-muted">（原编号 Δ = {trueDelta}，s = {fmt(ropeScore(trueDelta), 3)}）</span>}</>}
      </p>
      <Chart w={CW} h={CH} label={`打分 s 随编号差 Δ 变化；当前 Δ = ${delta}，s = ${fmt(score)}`} labels={[
        ...[1, 0.5, 0].map(v => ({ x: CL - 10, y: cy(v) + 9, t: v, a: 'end' as const })),
        ...[-48, -24, 0, 24, 48, 72].map(d => ({ x: cx(d), y: CH - 6, t: d, a: 'middle' as const })),
        { x: 2, y: cy(1) + 9, t: 's', c: C.purple, b: true }, { x: 2, y: CH - 6, t: 'Δ', c: C.purple, b: true },
      ]}>
        {[1, 0.5, 0].map(v => <line key={v} x1={CL} x2={CW - CR} y1={cy(v)} y2={cy(v)} stroke={C.line} strokeWidth="1.5" />)}
        <path d={CURVE} fill="none" stroke={C.purple} strokeWidth="2.5" opacity=".7" />
        {!same && !bGone && <circle cx={cx(trueDelta)} cy={cy(ropeScore(trueDelta))} r="9" fill="none" stroke={C.blue} strokeWidth="3.5" />}
        {!bGone && <circle cx={cx(clamp(delta, DMIN, DMAX))} cy={cy(score)} r="9" fill={same ? C.green : C.red} stroke="#fff" strokeWidth="2.5" />}
      </Chart>
      <p className={`gap-feedback ${bGone ? 'is-info' : same ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {bGone ? 'B 所在的图块已被剪掉，换一个格子。'
          : same ? `编号差 ${delta}：按剪枝前逐行编号的规则，对应“${say(truth)}”，与 B 的实际位置一致。`
          : `向量不变，编号差 ${trueDelta} → ${delta}，打分 ${fmt(ropeScore(trueDelta), 3)} → ${fmt(score, 3)}；按逐行规则，差 ${delta} 对应“${thought ? say(thought) : '图像之外'}”。`}
      </p>
    </div>
  </div>;
}
