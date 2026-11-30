import React, { useRef, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

type Box = { cx: number; cy: number; w: number; h: number };
const P1: Box = { cx: 300, cy: 210, w: 190, h: 150 };
const P2: Box = { cx: 600, cy: 330, w: 190, h: 150 };
const D2: Box = { cx: 560, cy: 300, w: 190, h: 150 };

function iou(a: Box, b: Box) {
  const ix = Math.max(0, Math.min(a.cx + a.w / 2, b.cx + b.w / 2) - Math.max(a.cx - a.w / 2, b.cx - b.w / 2));
  const iy = Math.max(0, Math.min(a.cy + a.h / 2, b.cy + b.h / 2) - Math.max(a.cy - a.h / 2, b.cy - b.h / 2));
  const inter = ix * iy;
  const union = a.w * a.h + b.w * b.h - inter;
  return union > 0 ? inter / union : 0;
}
const rect = (b: Box) => ({ x: b.cx - b.w / 2, y: b.cy - b.h / 2, width: b.w, height: b.h });

export function SortIou() {
  const [det, setDet] = useState<Box>({ cx: 350, cy: 235, w: 190, h: 150 });
  const [iouMin, setIouMin] = useState(0.3);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);

  const rows: { name: string; box: Box; fixed?: boolean }[] = [
    { name: '检测框 D（可拖）', box: det },
    { name: '检测框 D2', box: D2, fixed: true },
  ];
  const cols: { name: string; box: Box }[] = [
    { name: '预测框 P1', box: P1 },
    { name: '预测框 P2', box: P2 },
  ];
  const matrix = rows.map(r => cols.map(c => iou(r.box, c.box)));
  const bestD = Math.max(matrix[0][0], matrix[0][1]);
  const bestCol = matrix[0][0] >= matrix[0][1] ? 0 : 1;
  const matched = bestD >= iouMin;

  const toSvg = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (860 / r.width), y: (e.clientY - r.top) * (520 / r.height) };
  };
  const onDown = (e: React.PointerEvent) => {
    const pt = toSvg(e);
    dragRef.current = { dx: det.cx - pt.x, dy: det.cy - pt.y };
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const pt = toSvg(e);
    const cx = Math.max(110, Math.min(750, pt.x + dragRef.current.dx));
    const cy = Math.max(90, Math.min(430, pt.y + dragRef.current.dy));
    setDet({ ...det, cx, cy });
  };
  const onUp = () => { dragRef.current = null; };

  const cell = (v: number) => {
    const ok = v >= iouMin;
    return <td className={ok ? 'sx-cell-ok' : 'sx-cell-no'}>{v.toFixed(2)}{ok ? '' : ' ✕'}</td>;
  };

  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <svg ref={svgRef} viewBox="0 0 860 520" className="sx-scene" role="img" aria-label="草地上有两个预测框，拖动绿色检测框改变重叠程度"
          onPointerMove={onMove} onPointerUp={onUp}>
          <rect x="0" y="0" width="860" height="520" fill="#f5f8f0" />
          <rect x="0" y="360" width="860" height="160" fill="#b8c9a7" />
          <path d="M0 410 Q430 386 860 428" stroke="#92400e" strokeWidth="5" opacity=".3" fill="none" />
          <rect {...rect(P1)} fill="none" stroke="#27446e" strokeWidth="3.5" strokeDasharray="10 8" />
          <text x={P1.cx - 95} y={P1.cy - 88} fontSize="24" fontWeight="700" fill="#27446e">预测框 P1</text>
          <rect {...rect(P2)} fill="none" stroke="#27446e" strokeWidth="3.5" strokeDasharray="10 8" />
          <text x={P2.cx - 95} y={P2.cy - 88} fontSize="24" fontWeight="700" fill="#27446e">预测框 P2</text>
          <rect {...rect(D2)} fill="none" stroke="#228d5c" strokeWidth="3" opacity=".55" />
          <text x={D2.cx - 95} y={D2.cy + 104} fontSize="24" fill="#228d5c">检测框 D2</text>
          {matched && (
            <line x1={det.cx} y1={det.cy} x2={cols[bestCol].box.cx} y2={cols[bestCol].box.cy} stroke="#228d5c" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
          )}
          <g onPointerDown={onDown} style={{ cursor: 'grab' }}>
            <rect {...rect(det)} fill="#228d5c" fillOpacity=".14" stroke="#228d5c" strokeWidth="4.5" />
            <text x={det.cx - 95} y={det.cy - 88} fontSize="24" fontWeight="700" fill="#228d5c">检测框 D（拖我）</text>
          </g>
        </svg>
        <p className={`sx-feedback ${matched ? 'is-good' : 'is-bad'}`} aria-live="polite">
          {matched
            ? `D 与 ${cols[bestCol].name} 的 IoU = ${bestD.toFixed(2)} ≥ ${iouMin.toFixed(2)}：这对配对有效，将作为成本进入匈牙利求解。`
            : `D 与所有预测框的 IoU 都低于门槛 ${iouMin.toFixed(2)}：它不会配给任何轨迹——之后会被当作新目标（见第 4 章）。`}
        </p>
      </div>
      <aside className="sx-side">
        <p className="sx-heading-sm">成本矩阵（IoU）</p>
        <table className="sx-matrix">
          <thead><tr><th></th><th>P1</th><th>P2</th></tr></thead>
          <tbody>
            <tr><th>D</th>{cell(matrix[0][0])}{cell(matrix[0][1])}</tr>
            <tr><th>D2</th>{cell(matrix[1][0])}{cell(matrix[1][1])}</tr>
          </tbody>
        </table>
        <label className="sx-slider">
          <span><SymbolHint meaning="IOU_min：可接受指派的最低 IoU 门槛；论文定义该门槛，官方开源实现默认取 0.3。">IOU_min</SymbolHint> 门槛 <b>{iouMin.toFixed(2)}</b></span>
          <input type="range" min="0.1" max="0.9" step="0.05" value={iouMin} onChange={e => setIouMin(Number(e.target.value))} />
        </label>
        <p className="sx-text">每个格子 = 对应两个框的交并比，由框的实际位置实时算出。匈牙利算法就在这张矩阵上找总和最大的配对（下一页）。把门槛拉高，看看哪些格子先被作废。</p>
      </aside>
    </div>
  );
}

export default SortIou;
