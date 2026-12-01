import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { THEATER_URI, Ticket } from './gap-kit';

// A 3 × 3 version of the row-major numbering described in Sec. 4.2.1 (illustrative size).
const W = 3, TILE = 170;
const IDS = Array.from({ length: W * W }, (_, i) => i);
const at = (i: number) => ({ r: Math.floor(i / W), c: i % W });
const say = (dr: number, dc: number) => {
  const v = dr ? `${dr > 0 ? '下' : '上'} ${Math.abs(dr)} 行` : '';
  const h = dc ? `${dc > 0 ? '右' : '左'} ${Math.abs(dc)} 列` : '';
  return [v, h].filter(Boolean).join('、') || '同一块';
};

export function S2bIds(_: WidgetProps) {
  const [pair, setPair] = useState([0, 3]);
  const [next, setNext] = useState(0);
  const pick = (i: number) => {
    setPair(p => (next === 0 ? [i, p[1]] : [p[0], i]));
    setNext(n => 1 - n);
  };
  const [a, b] = pair;
  const pa = at(a), pb = at(b);
  return <div className="gap-page gap-s2b">
    <div className="gap-tiles" role="group" aria-label="3 乘 3 的图块，点击选择两块">
      {IDS.map(i => { const { r, c } = at(i);
        return <button key={i} className={`gap-tile ${i === a ? 'is-a' : i === b ? 'is-b' : ''}`} aria-pressed={i === a || i === b} aria-label={`图块，位置编号 ${i}`} onClick={() => pick(i)}
          style={{ backgroundImage: `url("${THEATER_URI}")`, backgroundSize: `${W * TILE}px ${W * TILE}px`, backgroundPosition: `${-c * TILE}px ${-r * TILE}px` }}>
          <Ticket tone={i === a ? 'orange' : i === b ? 'blue' : 'muted'}>{i}</Ticket>
        </button>; })}
    </div>
    <div className="gap-s2b-side">
      <p className="gap-text">排成一行后，上下左右的关系看不出来，所以每个 token 带一个序号，叫位置编号。下面是 3×3 的简化例子：</p>
      <div className="gap-idstrip" aria-label="排成一行后的位置编号">
        {IDS.map(i => <Ticket key={i} tone={i === a ? 'orange' : i === b ? 'blue' : 'muted'}>{i}</Ticket>)}
      </div>
      <p className="gap-formula gap-em">
        <SymbolHint meaning="p：图块的位置编号。这里从第一个视觉 token 算起，实际序列前面还有文字 token。">p</SymbolHint> = <SymbolHint meaning="r：图块所在的行，从 0 开始。">r</SymbolHint> × <SymbolHint meaning="W：每行的图块数。这里是 3，LLaVA-1.5 的 336 像素输入是 24。">W</SymbolHint> + <SymbolHint meaning="c：图块所在的列，从 0 开始。">c</SymbolHint>
      </p>
      <p className="gap-text">点左图选两块：<Ticket tone="orange">{a}</Ticket> 和 <Ticket tone="blue">{b}</Ticket>，编号差 <b className="gap-em gap-blue">{b - a}</b></p>
      <p className="gap-feedback is-info" aria-live="polite">按逐行规则，{b} 在 {a} 的{say(pb.r - pa.r, pb.c - pa.c)}。每行 3 块，所以编号差 3 就是正下方一格；LLaVA-1.5 每行 24 块，正下方一格的编号差是 24。</p>
    </div>
  </div>;
}
