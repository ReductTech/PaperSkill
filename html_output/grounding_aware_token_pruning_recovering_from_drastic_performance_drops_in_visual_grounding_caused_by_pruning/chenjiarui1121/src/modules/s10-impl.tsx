import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { TARGETS, IMG, Ticket } from './gap-kit';
import { TABLE6 } from './gap-data';

// Toy sequence: 40 prompt tokens before the image (o), N = 144 visual tokens, k = 72 kept, 20 question tokens.
const O = 40, NV = 144, K = 72, T = 20;
const ANSWER = ['[', ...TARGETS.cap.box.flatMap((v, i) => [(v / IMG).toFixed(2), i < 3 ? ',' : '']).filter(Boolean), ']'];
const PREFILL = O + K + T;

export function S10Impl(_: WidgetProps) {
  const [t, setT] = useState(0);
  const done = t >= ANSWER.length;
  const stdId = O + K + T + t, gapId = O + NV + T + t;
  return <div className="gap-page gap-s10">
    <div className="gap-s10-left">
      <pre className="gap-pre" aria-label="GAP 只改了这几行（伪代码）">
        <span>keep = sort(topk(S, k))   </span><span className="gap-muted"># 任意剪枝方法</span>{'\n'}
        <span>V = V[keep]               </span><span className="gap-muted"># 被剪 token 照样丢掉</span>{'\n'}
        <span className="is-std">pos_v = o + arange(k)     </span><span className="gap-red"># 标准剪枝</span>{'\n'}
        <span className="is-gap">pos_v = o + keep          </span><span className="gap-green"># GAP</span>{'\n'}
        <span className="is-gap">pos_t = o + N + arange(T) </span><span className="gap-green"># GAP：文字接原长度</span>{'\n'}
        <span>cos, sin = rope(pos)      </span><span className="gap-muted"># RoPE 用新编号</span>
      </pre>
      <div className="gap-s10-fig" aria-label="5 个视觉 token 剪掉 2 个后的位置编号">
        <p className="gap-text gap-muted">文字 2 个、视觉 5 个（剪掉第 2、4 个）、文字 2 个</p>
        <div className="gap-idrow"><span className="gap-text gap-red">标准剪枝</span>{[0, 1, 2, 3, 4, 5, 6].map(n => <Ticket key={n} tone={n >= 3 ? 'red' : 'muted'}>{n}</Ticket>)}</div>
        <div className="gap-idrow"><span className="gap-text gap-green">GAP</span>{[0, 1, 2, 4, 6, 7, 8].map(n => <Ticket key={n} tone={n >= 3 ? 'green' : 'muted'}>{n}</Ticket>)}</div>
      </div>
      <table className="gap-table" aria-label="单张 RTX 4090，RefCOCO 上的平均">
        <thead><tr><th>实测</th><th>首词元延迟</th><th>显存</th></tr></thead>
        <tbody>{TABLE6.map((d, i) => <tr key={d.name} className={i === 2 ? 'is-gap' : ''}><td>{d.name}</td><td>{d.ttft.toFixed(2)} ms</td><td>{d.mem.toFixed(2)} GB</td></tr>)}</tbody>
      </table>
    </div>
    <div className="gap-s10-right">
      <div className="gap-row">
        <button className="gap-btn gap-btn-main" onClick={() => setT(x => Math.min(ANSWER.length, x + 1))} disabled={done}>生成下一个词元</button>
        <button className="gap-btn" onClick={() => setT(0)} disabled={t === 0}>重来</button>
      </div>
      <div className="gap-row">
        <span className="gap-text gap-muted">模型输出</span>
        <span className="gap-answer" aria-live="polite">{ANSWER.slice(0, t).map((a, i) => <span key={i}>{a}</span>)}{!done && <span className="gap-caret">▍</span>}</span>
      </div>
      <table className="gap-table">
        <thead><tr><th /><th className="gap-red">标准剪枝</th><th className="gap-green">GAP</th></tr></thead>
        <tbody>
          <tr><td>送入的 token 数</td><td>{PREFILL + t}</td><td>{PREFILL + t}</td></tr>
          <tr><td>下一个词元的编号</td><td className="gap-red">{stdId}</td><td className="gap-green">{gapId}</td></tr>
          <tr><td>KV 缓存条目</td><td>{PREFILL + t}</td><td>{PREFILL + t}</td></tr>
        </tbody>
      </table>
      <p className="gap-text gap-muted">假设前面有 40 个文字 token，144 个视觉 token 剪到 72 个，问题有 20 个 token。两边长度、缓存、注意力矩阵一样大，只有编号数字不同。</p>
      <p className={`gap-feedback ${done ? 'is-good' : 'is-info'}`} aria-live="polite">
        {done ? '框写完：每一步两边的计算量都相同。实测首词元延迟 52.22 → 52.46 ms，显存都是 13.96 GB。'
          : t === 0 ? '点“生成下一个词元”：看模型逐个写出框坐标时，两种做法的编号怎样延续。'
          : `第 ${t} 步：GAP 的新词元接在原长度 ${O + NV + T} 之后编号，标准剪枝接在 ${PREFILL} 之后；其余完全一样。`}
      </p>
    </div>
  </div>;
}
