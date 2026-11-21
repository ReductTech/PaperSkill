import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, clamp, svgPoint } from './dv-kit';

// Eq. 1 (p.3) and Supp. D (p.13): 336 × 336 input, 14 × 14 patches → 24 × 24 = 576 tokens of 1024
// numbers. The 3 × 3 grid is the small example used in the following steps (N = 9).
// The photo is Fig. 1 resized to the encoder's square input.

const SIZE = 540;
const QUESTION = ['画', '面', '里', '有', '人', '吗'];

export function S1Tokens(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [g, setG] = useState(24);
  const [cell, setCell] = useState({ x: 7, y: 19 });
  const [drag, setDrag] = useState(false);
  const c = { x: Math.min(cell.x, g - 1), y: Math.min(cell.y, g - 1) };
  const N = g * g, idx = c.y * g + c.x + 1, cw = SIZE / g;
  const pick = (e: React.PointerEvent) => {
    if (!svgRef.current) return;
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    setCell({ x: clamp(Math.floor(p.x / cw), 0, g - 1), y: clamp(Math.floor(p.y / cw), 0, g - 1) });
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setCell({ x: clamp(c.x + d[0], 0, g - 1), y: clamp(c.y + d[1], 0, g - 1) });
  };
  const px = 336 / g;
  return <div className="dv-page dv-s1t">
    <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} className="dv-s1t-img"
      onPointerMove={e => (drag || e.pointerType === 'mouse') && pick(e)} onPointerUp={() => setDrag(false)} onPointerLeave={() => setDrag(false)}>
      <image href="./images/fig1-rgb.jpg" width={SIZE} height={SIZE} preserveAspectRatio="none" />
      {Array.from({ length: g + 1 }, (_, i) => <g key={i} stroke="#ffffff" strokeOpacity=".5" strokeWidth="1"><line x1={i * cw} x2={i * cw} y1="0" y2={SIZE} /><line y1={i * cw} y2={i * cw} x1="0" x2={SIZE} /></g>)}
      <rect x={c.x * cw} y={c.y * cw} width={cw} height={cw} fill={C.orange} fillOpacity=".35" stroke={C.orange} strokeWidth="3" />
      <rect width={SIZE} height={SIZE} fill="transparent" role="slider" tabIndex={0} aria-label="图像小块位置（方向键移动）" aria-valuemin={1} aria-valuemax={N} aria-valuenow={idx}
        aria-valuetext={`第 ${c.y + 1} 行第 ${c.x + 1} 列`} className="dv-drag" onKeyDown={key}
        onPointerDown={e => { (e.target as Element).setPointerCapture?.(e.pointerId); setDrag(true); pick(e); }} />
    </svg>
    <div className="dv-s1t-side">
      <div className="dv-row" role="group" aria-label="切块网格">
        <button className={`dv-chip ${g === 24 ? 'is-on' : ''}`} aria-pressed={g === 24} onClick={() => setG(24)}>论文：24 × 24</button>
        <button className={`dv-chip ${g === 3 ? 'is-on' : ''}`} aria-pressed={g === 3} onClick={() => setG(3)}>极简例子：3 × 3</button>
      </div>
      <div className="dv-formula dv-h">
        <SymbolHint meaning="Z：一张图的全部词元，N 行 d 列。">Z</SymbolHint> ={' '}
        <SymbolHint meaning="E：预训练的视觉编码器，本文用冻结的 CLIP ViT-L/14。">E</SymbolHint>(
        <SymbolHint meaning="X：输入图像，缩放到 336×336 像素。">X</SymbolHint>)，Z ∈ ℝ
        <sup><SymbolHint meaning="N：词元个数。24×24 = 576。">N</SymbolHint>×<SymbolHint meaning="d：每个词元的数字个数，1024。">d</SymbolHint></sup>
      </div>
      <div className="dv-metrics">
        <div><b className="dv-em">{N}</b><span className="dv-text dv-muted">个图像词元 N</span></div>
        <div><b className="dv-em">1024</b><span className="dv-text dv-muted">每个词元的数字个数</span></div>
      </div>
      <div className="dv-s1t-seq" aria-label="词元序列">
        <span className="dv-tok is-on">第 {idx} 个</span><span className="dv-text dv-muted">… 共 {N} 个图像词元 …</span>
        {QUESTION.map(q => <span key={q} className="dv-tok is-text">{q}</span>)}
      </div>
      <p className="dv-text" aria-live="polite">这一小块（{px}×{px} 像素）在第 {c.y + 1} 行第 {c.x + 1} 列，编码后是序列里第 {idx} 个词元。模型读的就是这串词元，文字词元排在后面。</p>
    </div>
  </div>;
}
