import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { WidgetProps } from './registry';
import { Choice, Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import { AnswerFeedback } from './cocoop-answer-feedback';
import { Latex } from '../components/Latex';
import { useMotionEnabled } from './cocoop-motion';
import './cocoop-offset.css';

type Point = { x: number; y: number };
const initial: Point = { x: 0.8, y: -0.6 };
const zero: Point = { x: 0, y: 0 };
const shiftTrials = [
  { offset: initial, title: '四个点都落在各自起点的右下方', detail: '共享偏移是向右 0.8、向下 0.6。接下来只反转水平方向，注意四个绿点的高度。', action: '反转水平偏移' },
  { offset: { x: -.8, y: -.6 }, title: '四个点一起移到了左边', detail: '现在每个点都在原位左侧 0.8、下方 0.6。再单独反转竖直方向，横坐标会怎样？', action: '反转竖直偏移' },
  { offset: { x: -.8, y: .6 }, title: '横坐标没变，四个点一起移到了上方', detail: '每个点相对原位的偏移都是（−0.8，+0.6）。四个位置使用了同一份偏移，连成的四边形始终保持原形。' },
];
const points: Point[] = [{ x: -2, y: -1 }, { x: 0, y: 1 }, { x: 1, y: -1 }, { x: -1, y: 2 }];
const scale = 28;
const digit = (value: number) => value.toFixed(1).replace('-', '−');
const pair = (p: Point) => '(' + digit(p.x) + ', ' + digit(p.y) + ')';
const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const bound = (v: number) => Math.max(-1.5, Math.min(1.5, Math.round(v * 10) / 10));
const toScreen = (p: Point) => ({ x: p.x * scale, y: -p.y * scale });
// Order the four positions around their outline so the same shape can be compared before and after translation.
const outline = [0, 2, 1, 3].map(i => {
  const p = toScreen(points[i]);
  return p.x + ',' + p.y;
}).join(' ');

function measurePath(shift: Point) {
  const from = toScreen(add(points[1], shift));
  const to = toScreen(add(points[0], shift));
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const dx = (to.x - from.x) / length, dy = (to.y - from.y) / length;
  return 'M' + (from.x + dx * 12) + ' ' + (from.y + dy * 12) +
    ' L' + (to.x - dx * 14) + ' ' + (to.y - dy * 14);
}

export const CoCoOpOffset: React.FC<WidgetProps> = () => {
  const motion = useMotionEnabled();
  const [offset, setOffset] = useMemoryState('cocoop-offset', initial);
  const [guess, setGuess] = useMemoryState('cocoop-offset-guess', '');
  const [revealed, setRevealed] = useMemoryState('cocoop-offset-revealed', false);
  const [selected, setSelected] = useState(0);
  const [dragging, setDragging] = useState(false);
  const plot = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: number; origin: Point; offset: Point } | null>(null);
  const prefix = useId().replace(/:/g, '');
  const svgCoords = (event: PointerEvent<SVGElement>) => {
    const matrix = plot.current?.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
  };
  const grab = (event: PointerEvent<SVGGElement>, index: number) => {
    if (event.button !== 0 || drag.current) return;
    const pos = svgCoords(event);
    if (!pos || !plot.current) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    drag.current = { id: event.pointerId, origin: pos, offset };
    plot.current.setPointerCapture(event.pointerId);
    setSelected(index);
    setDragging(true);
  };
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const pos = svgCoords(event);
    if (pos) setOffset({
      x: bound(start.offset.x + (pos.x - start.origin.x) / scale),
      y: bound(start.offset.y - (pos.y - start.origin.y) / scale),
    });
  };
  const release = (event: PointerEvent<SVGSVGElement>) => {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const nudge = (event: KeyboardEvent<SVGGElement>) => {
    const keys: Record<string, Point> = { ArrowUp: { x: 0, y: .1 }, ArrowDown: { x: 0, y: -.1 }, ArrowLeft: { x: -.1, y: 0 }, ArrowRight: { x: .1, y: 0 } };
    const step = keys[event.key];
    if (!step) return;
    event.preventDefault();
    setOffset(p => ({ x: bound(p.x + step.x), y: bound(p.y + step.y) }));
  };
  const current = add(points[selected], offset);
  const from = toScreen(points[selected]);
  const to = toScreen(current);
  const changed = offset.x !== 0 || offset.y !== 0;
  const trial = shiftTrials.findIndex(row => row.offset.x === offset.x && row.offset.y === offset.y);

  return <Widget><section className="co-offset">
    <p><strong>拖动任意一个绿点，看看另外三个会怎样移动。</strong>每个点代表提示中的一个上下文向量，数字标出它所在的位置。</p>
    <LabSteps label="一次只改一个方向" steps={shiftTrials} index={trial} onChange={next => setOffset(shiftTrials[next].offset)}/>
    <div className="offset-workbench">
      <figure className="offset-figure">
        <svg ref={plot} className="offset-plot" viewBox="-142 -116 284 232" role="group" aria-label="四个上下文位置的共同平移。聚焦绿点后可用方向键移动。" data-dragging={dragging}
          onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
          <defs>
            <pattern id={prefix+'grid'} patternUnits="userSpaceOnUse" width={scale} height={scale}><path d="M 28 0 H 0 V 28" stroke="#dbd6e0" fill="none" /></pattern>
            {['#77618c', '#286e5f'].map((color, i) => <marker key={color} id={prefix+'tip'+i} viewBox="0 0 9 8" refX="8" refY="4" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" orient="auto"><path d="M0 0 L9 4 L0 8 Z" fill={color}/></marker>)}
          </defs>
          <rect x="-800" y="-400" width="1600" height="800" fill={'url(#'+prefix+'grid)'} />
          <path d="M-800 0 H800 M0 -400 V400" stroke="#c7bfce" strokeWidth="1.3" />
          <g aria-hidden="true" pointerEvents="none" className="offset-outlines" opacity={revealed ? .42 : 1}>
            <polygon points={outline} fill="#9c7fb815" stroke="#a38bb2" strokeWidth="1.15" strokeDasharray="3 3" />
            <polygon points={outline} transform={'translate('+offset.x*scale+' '+(-offset.y*scale)+')'} fill="#72a99824" stroke="#669d8d" strokeWidth="1.35" />
          </g>
          {points.map((point,i) => {
            const a = toScreen(point), b = toScreen(add(point,offset));
            return <g key={i} aria-hidden="true" pointerEvents="none">
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8b8497" strokeWidth="1.4" strokeDasharray="2.5 3.5" />
              {motion && changed && <circle r="2.8" fill="#367e6f">
                <animateMotion path={`M${a.x} ${a.y} L${b.x} ${b.y}`} dur="1.85s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="1.85s" repeatCount="indefinite"/>
              </circle>}
            </g>;
          })}
          {changed && !revealed && <g className="offset-components" aria-hidden="true" pointerEvents="none">
            <path d={'M'+from.x+' '+from.y+' H'+to.x} stroke="#8a659d"/>
            <path d={'M'+to.x+' '+from.y+' V'+to.y} stroke="#3b8174"/>
            <circle cx={to.x} cy={from.y} r="2.1" fill="#fff" stroke="#71627e" strokeWidth="1"/>
          </g>}
          {revealed && [zero, offset].map((shift,i) => <path className="offset-measure" data-vector-difference={i} key={i} d={measurePath(shift)} fill="none" pathLength="1" stroke={i ? '#286e5f' : '#77618c'} strokeWidth="2.5" markerEnd={'url(#'+prefix+'tip'+i+')'} />)}
          {points.map((p,i) => { const a = toScreen(p); return <g key={i} transform={'translate('+a.x+' '+a.y+')'}><circle r="9.5" fill="#f8f5fa" stroke="#9c90a5"/><text className="offset-node" fill="#72637c">{i+1}</text></g>; })}
          {points.map((p, i) => {
            const a = toScreen(add(p, offset));
            return <g key={i} className="offset-dot" data-offset-node={i+1} role="button" tabIndex={0} aria-label={'位置 '+(i+1)+'，可拖动或用方向键调整共享偏移'} aria-pressed={selected === i}
              transform={'translate('+a.x+' '+a.y+')'} onFocus={() => setSelected(i)} onKeyDown={nudge} onClick={() => setSelected(i)} onPointerDown={event => grab(event,i)}>
              <circle r="18" fill="transparent" />
              <circle className="offset-halo" r="14" fill="none" stroke="#427f70" strokeOpacity={selected === i ? .55 : 0}/>
              <circle r="10.5" fill="#387769" stroke="#fff" strokeWidth="1.5"/><text className="offset-node" fill="white">{i+1}</text>
            </g>;
          })}
        </svg>
        <figcaption><span className="offset-key">原始位置</span><span className="offset-key">加上偏移后</span></figcaption>
        <div className="offset-guided-trace"><strong>位置 {selected + 1}</strong>
          <span className="offset-leg" data-axis="x">{offset.x === 0 ? '水平' : offset.x > 0 ? '向右' : '向左'} {digit(Math.abs(offset.x))}</span>
          <span className="offset-leg" data-axis="y">{offset.y === 0 ? '竖直' : offset.y > 0 ? '向上' : '向下'} {digit(Math.abs(offset.y))}</span>
        </div>
      </figure>
      <div className="offset-controls">
        <div className="offset-readout"><strong>共享偏移 π</strong><output>{pair(offset)}</output></div>
        {(['x','y'] as const).map(axis => <label key={axis}>{axis === 'x' ? '左右移动' : '上下移动'}<output aria-hidden="true">{digit(offset[axis])}</output>
          <input type="range" aria-label={axis === 'x' ? '偏移横坐标' : '偏移纵坐标'} min="-1.5" max="1.5" step=".1" value={offset[axis]} onChange={e => setOffset({ ...offset, [axis]: Number(e.target.value) })} /></label>)}
        <div className="offset-presets"><button className="co-button" aria-label="暂时不加偏移：π = 0" onClick={() => setOffset(zero)}>偏移归零</button><button className="co-button" aria-label="恢复共享偏移示例" onClick={() => setOffset(initial)}>恢复示例</button></div>
        <div className="offset-trace"><strong>位置 {selected + 1}</strong><span>{pair(points[selected])} → {pair(current)}</span></div>
      </div>
    </div>
    <div className="offset-challenge">
      <Choice label="把位置 2 连到位置 1。平移后，这个向量的方向或长度会变吗？" value={guess} guide={!guess} options={[{ value: 'same', label: '差保持不变' }, { value: 'change', label: '差也会改变' }]} onChange={v => {setGuess(v); setRevealed(false);}}/>
      <div className="co-row"><button type="button" className="co-button co-action-primary" disabled={!guess || revealed} data-guide={!!guess && !revealed} onClick={() => setRevealed(true)}>{revealed ? '已核对向量差' : '核对向量差'}</button>{revealed && <button className="co-button" onClick={() => { setGuess(''); setRevealed(false); }}>重新预测</button>}</div>
      {revealed && <AnswerFeedback tone={guess === 'same' ? 'good' : 'warn'} title={guess === 'same' ? '判断正确。两支箭头等长、同向。' : '观察两支箭头。共同平移保留了它们的方向和长度。'}>
        <p className="offset-relation" title="v₁ 和 v₂ 是前两个位置的基础上下文，π 是两者共用的偏移。"><Latex tex={String.raw`(v_1+\pi)-(v_2+\pi)=v_1-v_2`} />。相减时，同一份偏移刚好抵消。</p>
        <div className="offset-verdict"><strong>v₁(x) − v₂(x) = (−2.0, −2.0)</strong><span>{changed ? '图中的箭头从各自的位置 2 指向位置 1。' : '偏移为零，两支箭头完全重合。'}</span></div>
        <button className="co-button offset-return" onClick={() => {
          const node = plot.current?.querySelector<SVGGElement>('[data-offset-node="' + (selected + 1) + '"]');
          node?.focus({ preventScroll: true });
          plot.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
        }}>回图拖动验证 ↑</button>
      </AnswerFeedback>}
    </div>
    <p className="co-muted">图中用二维坐标展示加法。真实模型由 Meta-Net 读取当前图像特征并算出 π，四个位置共用它。这里观察到的向量差属于文本编码器的输入端。</p>
  </section></Widget>;
};
