import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C } from './dv-kit';

// 教学重放 of Fig. C (p.13): candidate captions per round with their IR-CLIP (IR LanguageBind)
// similarity scores as printed in the figure; Sec. 4.1 (p.5) and Supp. C.1 describe the loop.
// Table 2 (p.5): LLM-as-judge caption quality on ~1700 pairs.

type Item = [string, string, number];
const ROUNDS: { name: string; items: Item[] }[] = [
  { name: '第 1 轮', items: [['Outdoor', '户外', .52], ['Indoor', '室内', .01], ['Human', '人', .48], ['Animals', '动物', .02]] },
  { name: '第 2 轮', items: [['Building', '建筑', .56], ['Trees', '树', .43], ['1 person', '1 个人', .33], ['People', '人们', .53]] },
  { name: '第 N 轮', items: [['Street', '街道', .48], ['Walking', '行走', .46], ['Cars', '汽车', .05], ['Trucks', '卡车', .02]] },
];
const HIGH = 0.3;
const T2 = [
  { m: '准确性', v: [51.1, 35.6, 9.6, 3.7], n: [873, 609, 164, 64] },
  { m: '细节', v: [0.1, 47.2, 47.2, 5.5], n: [2, 807, 807, 94] },
];
const GRADE = ['很好', '好', '一般', '差'];
const GCOL = [C.green, '#7fbf9a', '#e2b26a', C.red];

export function S12Agentic(_: WidgetProps) {
  const [step, setStep] = useState(0); // 0..2 rounds, 3 = final caption + quality
  const seen = ROUNDS.slice(0, Math.min(step + 1, 3)).flatMap(r => r.items);
  const pos = seen.filter(x => x[2] >= HIGH), neg = seen.filter(x => x[2] < HIGH);
  const fb = step < 3
    ? `${ROUNDS[step].name}：Sonnet 提出候选，IR-CLIP 给出与红外图的相似度。高分的保留并继续细化，低分的也不扔，作为“图里没有什么”的反例放进下一轮上下文。`
    : '9 轮后，Claude Opus 读入全部高分与低分候选，写出最终描述；再由 Sonnet 把每条描述改成 2–4 个问答。';
  return <div className="dv-page dv-s7">
    <div className="dv-s7-left">
      <div className="dv-notebook">
        <img src="./images/fig2-ir.jpg" alt="待标注的红外图像（与图 C 相同）" width={420} height={315} />
        <span className="dv-text dv-muted">直接看着真实红外图写描述，而不是改写 RGB 的描述</span>
      </div>
      <div className="dv-row dv-s7-steps" role="group" aria-label="标注轮次">
        {[...ROUNDS.map(r => r.name), '汇总'].map((n, i) => <button key={n} className={`dv-chip ${step === i ? 'is-on' : ''}`} aria-pressed={step === i} onClick={() => setStep(i)}>{n}</button>)}
      </div>
    </div>
    <div className="dv-s7-mid">
      {step < 3 ? <>
        <p className="dv-h">{ROUNDS[step].name}候选与 IR-CLIP 分数</p>
        <div className="dv-hbars">
          {ROUNDS[step].items.map(([en, zh, s]) => <div key={en} className="dv-hbar dv-s7-bar">
            <span className="dv-text">{zh}<em className="dv-muted"> {en}</em></span>
            <span className="dv-hbar-track"><span style={{ width: `${s / 0.6 * 100}%`, background: s >= HIGH ? C.green : C.red }} /></span>
            <b className="dv-text">{s.toFixed(2)}</b>
          </div>)}
        </div>
      </> : <>
        <p className="dv-h">最终描述</p>
        <p className="dv-text dv-s7-caption">“Outdoor scene with showing a building and trees with people walking on the street”<br /><span className="dv-muted">户外场景：有建筑和树，街上有人在走。</span></p>
        <p className="dv-h">描述质量（约 1700 对，LLM 评审）</p>
        {T2.map(r => <div key={r.m} className="dv-s7-stack">
          <span className="dv-text">{r.m}</span>
          <span className="dv-stack">{r.v.map((v, i) => <span key={i} style={{ width: `${v}%`, background: GCOL[i] }} title={`${GRADE[i]} ${r.n[i]}（${v}%）`} />)}</span>
          <b className="dv-text">{(r.v[0] + r.v[1]).toFixed(1)}%</b>
        </div>)}
        <p className="dv-text dv-muted">深绿很好、浅绿好、黄一般、红差；右侧 = 很好 + 好。红外本身细节少，细节分偏低在意料之中。</p>
      </>}
      <p className="dv-text" aria-live="polite">{fb}</p>
    </div>
    <div className="dv-s7-ctx">
      <p className="dv-text"><b>下一轮的上下文</b></p>
      <div className="dv-s7-list">
        {pos.map(x => <span key={x[0]} className="dv-tagline is-good">✓ {x[1]} {x[2].toFixed(2)}</span>)}
        {neg.map(x => <span key={x[0]} className="dv-tagline is-bad">✗ {x[1]} {x[2].toFixed(2)}</span>)}
      </div>
    </div>
  </div>;
}
