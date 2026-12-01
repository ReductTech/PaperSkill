import React, { useMemo, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, G, N_TOK, clamp, fmtInt, neighbors, pairCount, svgPoint, Label } from './dv-kit';

// Eq. 2 (p.3) on the real token grid: 336 × 336 input, 14 × 14 patches → 24 × 24 tokens
// (Supp. D). The two prints are the aligned Fig. 2(a) pair, resized to the encoder's square input.

const CELL = 16, P = G * CELL; // 384 px per print
const X_RGB = 30, X_IR = 470, Y0 = 40;
const RADII = [1, 2, 3, Infinity];

export function S7Neighborhood(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cell, setCell] = useState({ x: 12, y: 15 });
  const [r, setR] = useState(2);
  const [drag, setDrag] = useState(false);
  const nb = useMemo(() => isFinite(r) ? neighbors(cell.x, cell.y, r) : [], [cell, r]);
  const total = useMemo(() => pairCount(r), [r]);
  const count = isFinite(r) ? nb.length : N_TOK;
  const interior = isFinite(r) ? neighbors(12, 12, r).length : N_TOK;
  const pick = (e: React.PointerEvent) => {
    if (!svgRef.current) return;
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    const x = Math.floor((p.x - X_RGB) / CELL), y = Math.floor((p.y - Y0) / CELL);
    if (x >= 0 && x < G && y >= 0 && y < G) setCell({ x, y });
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setCell(c => ({ x: clamp(c.x + d[0], 0, G - 1), y: clamp(c.y + d[1], 0, G - 1) }));
  };
  const cx = X_RGB + (cell.x + .5) * CELL, cy = Y0 + (cell.y + .5) * CELL;
  const lr = isFinite(r) ? (r + .5) * CELL : 0;
  const edge = isFinite(r) && count < interior;
  const fb = !isFinite(r)
    ? `全局：每个 RGB 词元都要和全部 576 个红外词元算一遍，合计 ${fmtInt(total)} 对。`
    : `第 ${cell.y + 1} 行第 ${cell.x + 1} 列的 RGB 词元只看 ${count} 个红外词元${edge ? `（靠近边缘，被截掉 ${interior - count} 个）` : ''}。576 个词元合计 ${fmtInt(total)} 对，只有全局的 ${(total / (N_TOK * N_TOK) * 100).toFixed(1)}%。`;
  return <div className="dv-page dv-s4">
    <svg ref={svgRef} viewBox="0 0 884 470" width="884" height="470" className="dv-s4-svg"
      onPointerMove={e => (drag || e.pointerType === 'mouse') && pick(e)} onPointerUp={() => setDrag(false)} onPointerLeave={() => setDrag(false)}>
      <rect x="0" y="0" width="884" height="470" rx="18" fill={C.glow} stroke="#eadfb8" strokeWidth="3" />
      <g>
        <rect x={X_RGB - 8} y={Y0 - 8} width={P + 16} height={P + 16} fill="#ffffff" />
        <image href="./images/fig2-rgb.jpg" x={X_RGB} y={Y0} width={P} height={P} preserveAspectRatio="none" />
        <rect x={X_IR - 8} y={Y0 - 8} width={P + 16} height={P + 16} fill="#ffffff" />
        <image href="./images/fig2-ir.jpg" x={X_IR} y={Y0} width={P} height={P} preserveAspectRatio="none" />
      </g>
      {[X_RGB, X_IR].map(x0 => <g key={x0} stroke="#ffffff" strokeOpacity=".28" strokeWidth="1">
        {Array.from({ length: G + 1 }, (_, i) => <g key={i}><line x1={x0 + i * CELL} x2={x0 + i * CELL} y1={Y0} y2={Y0 + P} /><line x1={x0} x2={x0 + P} y1={Y0 + i * CELL} y2={Y0 + i * CELL} /></g>)}
      </g>)}
      {/* IR neighbourhood N_r(u) */}
      {isFinite(r)
        ? nb.map(([x, y]) => <rect key={`${x}-${y}`} x={X_IR + x * CELL} y={Y0 + y * CELL} width={CELL} height={CELL} fill={C.green} fillOpacity=".45" stroke="#7ee0a9" strokeWidth="1.5" />)
        : <rect x={X_IR} y={Y0} width={P} height={P} fill={C.green} fillOpacity=".3" stroke={C.green} strokeWidth="4" />}
      <rect x={X_IR + cell.x * CELL} y={Y0 + cell.y * CELL} width={CELL} height={CELL} fill="none" stroke={C.orange} strokeWidth="3.5" />
      <path d={`M${cx} ${cy} L${X_IR + (cell.x + .5) * CELL} ${Y0 + (cell.y + .5) * CELL}`} stroke={C.orange} strokeWidth="2.5" strokeDasharray="7 6" opacity=".9" />
      {/* query token and its radius-r neighbourhood on the RGB grid */}
      <g tabIndex={0} role="slider" aria-label="RGB 词元位置（方向键移动）" aria-valuemin={1} aria-valuemax={576} aria-valuenow={cell.y * G + cell.x + 1}
        aria-valuetext={`第 ${cell.y + 1} 行第 ${cell.x + 1} 列`} className="dv-drag" onKeyDown={key}
        onPointerDown={e => { (e.target as Element).setPointerCapture?.(e.pointerId); setDrag(true); pick(e); }}>
        <rect x={X_RGB} y={Y0} width={P} height={P} fill="transparent" />
        {isFinite(r) && <circle cx={cx} cy={cy} r={lr} fill="#ffffff" fillOpacity=".12" stroke={C.green} strokeWidth="4" />}
        <rect x={X_RGB + cell.x * CELL} y={Y0 + cell.y * CELL} width={CELL} height={CELL} fill={C.orange} stroke="#ffffff" strokeWidth="2" />
      </g>
      <Label x={X_RGB} y={458} size={26} fill={C.ink}>RGB 词元 u（查询）</Label>
      <Label x={X_IR} y={458} size={26} fill={C.ink}>红外词元（键、值）</Label>
    </svg>
    <div className="dv-s4-side">
      <div className="dv-formula dv-em dv-s4-eq">
        <SymbolHint meaning="N_r(u)：RGB 词元 u 的邻域，即它允许查看的红外词元编号集合。">𝒩<sub>r</sub>(u)</SymbolHint> = {'{'} v :{' '}
        <SymbolHint meaning="ρ：两个网格坐标之间的二维欧氏距离。">ρ</SymbolHint>(
        <SymbolHint meaning="p_v^IR：红外词元 v 在 24×24 网格上的坐标。">p<sub>v</sub><sup>IR</sup></SymbolHint>,{' '}
        <SymbolHint meaning="φ(p_u^RGB)：RGB 词元 u 的坐标映射到红外网格；两图分辨率相同时就是原坐标。">φ(p<sub>u</sub><sup>RGB</sup>)</SymbolHint>) ≤{' '}
        <SymbolHint meaning="r：邻域半径，单位是词元格。论文的三个块分别用 r = 1、2、3。">r</SymbolHint> {'}'}
      </div>
      <div className="dv-row" role="group" aria-label="邻域半径">
        <span className="dv-text">半径</span>
        {RADII.map(x => <button key={String(x)} className={`dv-chip ${r === x ? 'is-on' : ''}`} aria-pressed={r === x} onClick={() => setR(x)}>{isFinite(x) ? `r = ${x}` : '全局'}</button>)}
      </div>
      <div className="dv-metrics">
        <div><b className="dv-em">{count}</b><span className="dv-text dv-muted">这个词元看几格</span></div>
        <div><b className="dv-em">{fmtInt(total)}</b><span className="dv-text dv-muted">576 个词元合计</span></div>
      </div>
      <p className="dv-text" aria-live="polite">{fb}</p>
    </div>
  </div>;
}
