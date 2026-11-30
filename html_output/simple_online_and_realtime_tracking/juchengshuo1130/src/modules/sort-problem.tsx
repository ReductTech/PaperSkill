import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { DogShape } from './sort-cover';

type Pt = { x: number; y: number };
// Dog A runs right and down; dog B runs left and up. They cross between frame 1 and 2.
const frames: { a: Pt; b: Pt }[] = [
  { a: { x: 180, y: 150 }, b: { x: 680, y: 300 } },
  { a: { x: 400, y: 205 }, b: { x: 470, y: 252 } },
  { a: { x: 620, y: 252 }, b: { x: 255, y: 205 } },
];

function Snapshot({ index, guessed }: { index: number; guessed: null | 'A' | 'B' }) {
  const f = frames[index];
  const reveal = index < 2 || guessed !== null;
  const dogAt = (pt: Pt, coat: string, ear: string, flip: boolean) => (
    <g transform={`translate(${pt.x} ${pt.y}) scale(${flip ? -0.78 : 0.78} 0.78)`}>
      <DogShape coat={coat} ear={ear} />
    </g>
  );
  const box = (pt: Pt, highlight = false) => (
    <rect x={pt.x - 52} y={pt.y - 48} width="104" height="92" fill="none"
      stroke={highlight ? '#f07e47' : '#228d5c'} strokeWidth={highlight ? 5 : 3.5} />
  );
  const tag = (pt: Pt, label: string, color: string) => (
    <g>
      <rect x={pt.x - 52} y={pt.y - 84} width="36" height="30" rx="9" fill={color} />
      <text x={pt.x - 34} y={pt.y - 62} textAnchor="middle" fontSize="21" fontWeight="700" fill="#fff">{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 880 470" className="sx-photo" role="img" aria-label={`第 ${index + 1} 帧监控快照`}>
      <rect x="6" y="6" width="868" height="458" fill="#f5f8f0" stroke="#d7deea" strokeWidth="3" />
      <rect x="6" y="330" width="868" height="134" fill="#b8c9a7" />
      <path d="M6 372 Q440 348 874 388" stroke="#92400e" strokeWidth="5" opacity=".3" fill="none" />
      <g fill="#76906a"><circle cx="770" cy="330" r="30" /><circle cx="806" cy="320" r="38" /><circle cx="842" cy="334" r="26" /></g>
      <text x="30" y="52" fontSize="26" fontWeight="700" fill="#21324a">公园监控 · 第 {index + 1} 帧</text>
      {box(f.a)}
      {box(f.b, index === 2)}
      {dogAt(f.a, '#d9a45b', '#b57e35', false)}
      {dogAt(f.b, '#e3b96f', '#c19245', true)}
      {reveal ? tag(f.a, 'A', '#27446e') : null}
      {reveal ? tag(f.b, 'B', '#228d5c') : null}
      {!reveal && (
        <g fontSize="34" fontWeight="700" fill="#f07e47">
          <text x={f.a.x - 40} y={f.a.y - 58}>?</text>
          <text x={f.b.x - 40} y={f.b.y - 58}>?</text>
        </g>
      )}
      {index === 2 && (
        <text x={f.b.x} y={f.b.y + 92} textAnchor="middle" fontSize="24" fontWeight="700" fill="#f07e47">← 高亮框里的是哪只？</text>
      )}
    </svg>
  );
}

export function SortProblem() {
  const [frame, setFrame] = useState(0);
  const [guess, setGuess] = useState<null | 'A' | 'B'>(null);
  const correct = guess === 'B';
  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <Snapshot index={frame} guessed={guess} />
        <div className="sx-stepper">
          <button type="button" className="sx-btn" disabled={frame === 0} onClick={() => { setFrame(frame - 1); setGuess(null); }}>← 上一帧</button>
          <span className="sx-frame-label">第 {frame + 1} / 3 帧</span>
          <button type="button" className="sx-btn" disabled={frame === 2} onClick={() => setFrame(frame + 1)}>下一帧 →</button>
        </div>
      </div>
      <aside className="sx-side">
        <p className="sx-text">监控每秒拍一张照片，检测器只在照片上画出框，<strong>不写名字</strong>。两只长得很像的金毛，第 2 帧到第 3 帧之间交叉而过。</p>
        {frame < 2 && <p className="sx-text">前两帧里项圈上还看得见 A、B。翻到第 3 帧，标签被摘掉了——只剩框。</p>}
        {frame === 2 && guess === null && (
          <div>
            <p className="sx-heading-sm">第 3 帧高亮框里的是哪只狗？</p>
            <div className="sx-row">
              <button type="button" className="sx-btn sx-btn-big" onClick={() => setGuess('A')}>狗 A</button>
              <button type="button" className="sx-btn sx-btn-big" onClick={() => setGuess('B')}>狗 B</button>
            </div>
          </div>
        )}
        {frame === 2 && guess !== null && (
          <p className={`sx-feedback ${correct ? 'is-blue' : 'is-bad'}`} aria-live="polite">
            {correct
              ? '猜对了——但你靠的是记住花色和走向。真正的跟踪器拿不到这些：它每帧只有框的位置和大小，必须把「哪只狗」算出来。这就是数据关联问题。'
              : '认错了：高亮框里是狗 B。只看框的位置和大小，交叉之后谁是谁并不显然——把身份算对，正是数据关联要解决的问题。'}
          </p>
        )}
      </aside>
    </div>
  );
}

export default SortProblem;
