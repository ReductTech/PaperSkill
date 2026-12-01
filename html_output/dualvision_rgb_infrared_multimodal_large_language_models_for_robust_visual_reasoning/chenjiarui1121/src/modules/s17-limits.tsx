import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, G, clamp, svgPoint, Label } from './dv-kit';

// Geometry of Eq. 2 under misregistration (an interpretation; the paper assumes aligned pairs,
// footnote 1 p.3, and lists misalignment-tolerant fusion as future work, Sec. 6 p.8). If the IR
// print is shifted by d tokens, the true counterpart of RGB token u sits at u + d; block ℓ can
// reach it only when |d| ≤ r_ℓ. Whether the learned weights would use it is not tested.

const CELL = 17, P = G * CELL; // 408 px
const X0 = 40, Y0 = 40;
const U = { x: 6, y: 18 }; // a pedestrian in Fig. 2(a)

export function S17Limits(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [d, setD] = useState({ x: 2, y: 0 });
  const drag = useRef<{ x: number; y: number; d: { x: number; y: number } } | null>(null);
  const dist = Math.hypot(d.x, d.y);
  const cover = [1, 2, 3].map(r => dist <= r + 1e-9);
  const down = (e: React.PointerEvent) => {
    if (!svgRef.current) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    drag.current = { x: p.x, y: p.y, d };
  };
  const move = (e: React.PointerEvent) => {
    if (!drag.current || !svgRef.current) return;
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    setD({ x: clamp(Math.round(drag.current.d.x + (p.x - drag.current.x) / CELL), -5, 5), y: clamp(Math.round(drag.current.d.y + (p.y - drag.current.y) / CELL), -5, 5) });
  };
  const key = (e: React.KeyboardEvent) => {
    const k = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!k) return;
    e.preventDefault();
    setD(v => ({ x: clamp(v.x + k[0], -5, 5), y: clamp(v.y + k[1], -5, 5) }));
  };
  const ux = X0 + (U.x + .5) * CELL, uy = Y0 + (U.y + .5) * CELL;
  const tx = ux + d.x * CELL, ty = uy + d.y * CELL;
  const reach = cover.findIndex(Boolean);
  const fb = dist === 0
    ? '完全对齐：真正对应的红外词元就在正中，三个块都能直接用上它。'
    : reach < 0
      ? `错位 ${dist.toFixed(1)} 格（336 输入下约 ${Math.round(dist * 14)} 像素）：三个块的邻域都不包含真正的对应位置，只含偏移后其他位置的红外词元。`
      : `错位 ${dist.toFixed(1)} 格（约 ${Math.round(dist * 14)} 像素）：${['三个块都还够得着', 'r = 2、3 的块还够得着，r = 1 的块已经错过', '只有 r = 3 的块还够得着'][reach]}。`;
  return <div className="dv-page dv-s13">
    <svg ref={svgRef} viewBox="0 0 720 500" width="720" height="500" onPointerMove={move} onPointerUp={() => { drag.current = null; }}
      role="group" aria-label="拖动红外照片制造错位">
      <rect width="720" height="500" rx="18" fill={C.glow} stroke="#eadfb8" strokeWidth="3" />
      <rect x={X0 - 8} y={Y0 - 8} width={P + 16} height={P + 16} fill="#ffffff" />
      <image href="./images/fig2-rgb.jpg" x={X0} y={Y0} width={P} height={P} preserveAspectRatio="none" />
      <defs><pattern id="dv-s13-ir" patternUnits="userSpaceOnUse" x={X0 + d.x * CELL - P} y={Y0 + d.y * CELL - P} width={3 * P} height={3 * P}>
        <image href="./images/fig2-ir.jpg" x={P} y={P} width={P} height={P} preserveAspectRatio="none" opacity=".55" />
      </pattern></defs>
      <rect x={X0} y={Y0} width={P} height={P} fill="url(#dv-s13-ir)" />
      {[3, 2, 1].map((r, i) => <circle key={r} cx={ux} cy={uy} r={(r + .5) * CELL} fill="none" stroke={cover[r - 1] ? C.green : C.red} strokeWidth="3" strokeDasharray={i === 0 ? undefined : '6 5'} />)}
      <rect x={ux - CELL / 2} y={uy - CELL / 2} width={CELL} height={CELL} fill={C.orange} stroke="#ffffff" strokeWidth="2" />
      <path d={`M${tx - 9} ${ty - 9} L${tx + 9} ${ty + 9} M${tx + 9} ${ty - 9} L${tx - 9} ${ty + 9}`} stroke={C.orange} strokeWidth="5" />
      <g className="dv-drag" tabIndex={0} role="slider" aria-label="红外照片偏移（方向键移动）" aria-valuemin={-5} aria-valuemax={5} aria-valuenow={d.x}
        aria-valuetext={`横向 ${d.x} 格，纵向 ${d.y} 格`} onKeyDown={key} onPointerDown={down}>
        <rect x={X0} y={Y0} width={P} height={P} fill="transparent" />
      </g>
      <Label x={X0 + P + 24} y={Y0 + 30} size={28} fill={C.ink}>■ RGB 词元 u</Label>
      <Label x={X0 + P + 24} y={Y0 + 74} size={28} fill={C.orange}>✕ 真正对应处</Label>
      <Label x={X0 + P + 24} y={Y0 + 118} size={28} fill={C.muted}>圈：r=1、2、3</Label>
      <Label x={X0 + P + 24} y={Y0 + 180} size={28} fill={C.ink}>偏移</Label>
      <Label x={X0 + P + 24} y={Y0 + 226} size={44} fill={reach === 0 ? C.green : reach < 0 ? C.red : C.orange} weight={800}>{d.x}, {d.y}</Label>
      <Label x={X0 + P + 24} y={Y0 + 266} size={28} fill={C.muted}>（格）</Label>
      <Label x={X0} y={490} size={28} fill={C.ink}>拖动半透明的红外照片</Label>
    </svg>
    <div className="dv-s13-side">
      <p className="dv-text" aria-live="polite">{fb}</p>
      <p className="dv-text dv-muted">这一页是按“只问附近”的规则推算的，论文没有实际测过图像错位时的准确率。</p>
      <ul className="dv-limits dv-text">
        <li><b>配准：</b>需要逐像素对齐的红外–RGB 图对</li>
        <li><b>退化：</b>合成的，只加在 RGB 上，红外被当作理想不变</li>
        <li><b>数据：</b>只来自 HDRT 与 LLVIP，偏城市与低光</li>
        <li><b>标注：</b>描述、问答和质量评审都由 LLM 完成</li>
        <li><b>评测：</b>是非题；约 75% 的节省是理论比值</li>
      </ul>
      <p className="dv-text">论文提出的下一步：容忍错位的融合、端到端微调、更广的退化基准和真实场景评测。</p>
    </div>
  </div>;
}
