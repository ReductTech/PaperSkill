import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, IMG, Photo, TARGETS, clamp, fmt, iou, svgPoint, type Box, type TargetId } from './gap-kit';

const START: Box = [150, 66, 214, 140];
const MIN = 24;

export function S1Rec(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [target, setTarget] = useState<TargetId>('cap');
  const [box, setBox] = useState<Box>(START);
  const [drag, setDrag] = useState<null | { mode: 'move' | 'size'; dx: number; dy: number }>(null);
  const gt = TARGETS[target].box;
  const v = iou(box, gt);
  const ok = v >= 0.5;
  const norm = box.map(x => (x / IMG).toFixed(2));
  const pt = (e: React.PointerEvent) => svgPoint(svgRef.current!, e.clientX, e.clientY);
  const start = (mode: 'move' | 'size') => (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const p = pt(e);
    setDrag({ mode, dx: p.x - (mode === 'move' ? box[0] : box[2]), dy: p.y - (mode === 'move' ? box[1] : box[3]) });
  };
  const move = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = pt(e);
    setBox(b => {
      if (drag.mode === 'move') {
        const w = b[2] - b[0], h = b[3] - b[1];
        const x0 = clamp(p.x - drag.dx, 0, IMG - w), y0 = clamp(p.y - drag.dy, 0, IMG - h);
        return [x0, y0, x0 + w, y0 + h];
      }
      return [b[0], b[1], clamp(p.x - drag.dx, b[0] + MIN, IMG), clamp(p.y - drag.dy, b[1] + MIN, IMG)];
    });
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setBox(b => e.shiftKey
      ? [b[0], b[1], clamp(b[2] + d[0], b[0] + MIN, IMG), clamp(b[3] + d[1], b[1] + MIN, IMG)]
      : (() => { const w = b[2] - b[0], h = b[3] - b[1]; const x0 = clamp(b[0] + d[0], 0, IMG - w), y0 = clamp(b[1] + d[1], 0, IMG - h); return [x0, y0, x0 + w, y0 + h] as Box; })());
  };
  return <div className="gap-page gap-s1">
    <Photo size={590} label="示例图像：拖动橙色框，框住指代表达所描述的目标"
      overlayProps={{ ref: svgRef, onPointerMove: move, onPointerUp: () => setDrag(null), onPointerCancel: () => setDrag(null) }}>
      {ok && <BoxRect box={gt} color={C.green} width={2} dashed />}
      <g className="gap-drag" tabIndex={0} role="slider" aria-label="预测框：方向键移动，Shift+方向键改变大小"
        aria-valuetext={`IoU ${fmt(v)}`} aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100} onKeyDown={key}>
        <rect x={box[0]} y={box[1]} width={box[2] - box[0]} height={box[3] - box[1]} fill="rgba(240,126,71,.12)"
          stroke={ok ? C.green : C.orange} strokeWidth="3.5" onPointerDown={start('move')} style={{ cursor: drag ? 'grabbing' : 'grab' }} />
        <circle cx={box[2]} cy={box[3]} r="9" fill="#fff" stroke={ok ? C.green : C.orange} strokeWidth="3" onPointerDown={start('size')} style={{ cursor: 'nwse-resize' }} />
      </g>
    </Photo>
    <div className="gap-s1-side">
      <div className="gap-row gap-wrap" role="group" aria-label="指代表达">
        {(Object.keys(TARGETS) as TargetId[]).map(t => <button key={t} className={`gap-chip ${target === t ? 'is-on' : ''}`}
          aria-pressed={target === t} onClick={() => setTarget(t)}>{TARGETS[t].name}</button>)}
      </div>
      <div className="gap-dialog">
        <p className="gap-text"><b>用户：</b>请框出“{TARGETS[target].name}”。</p>
        <p className="gap-text"><b>模型：</b><code className="gap-code">[{norm.join(', ')}]</code></p>
      </div>
      <p className="gap-text gap-muted">定位时，模型以文字形式逐个输出方框的左上角和右下角坐标（按图宽、图高换算到 0–1）。问答只需回答文字，不用给坐标。</p>
      <div className="gap-iou">
        <span className="gap-text">与真值框的 IoU</span>
        <span className="gap-meter" aria-hidden="true"><span style={{ width: `${v * 100}%`, background: ok ? C.green : C.red }} /><i style={{ left: '50%' }} /></span>
        <b className={`gap-em ${ok ? 'gap-green' : 'gap-red'}`}>{fmt(v)}</b>
      </div>
      <p className={`gap-feedback ${ok ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {ok ? `IoU ${fmt(v)} ≥ 0.5：按 ACC@0.5 记为正确。RefCOCO 的 ACC@0.5 就是按此规则逐题判定的正确率。`
          : `IoU ${fmt(v)} < 0.5：框没有压住“${TARGETS[target].short}”，记为错误。拖动框或右下角圆点再试。`}
      </p>
    </div>
  </div>;
}
