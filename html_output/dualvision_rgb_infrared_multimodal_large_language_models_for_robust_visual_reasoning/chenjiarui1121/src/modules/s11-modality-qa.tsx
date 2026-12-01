import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C } from './dv-kit';

// Questions 1–6 are the QA pairs printed in Fig. 3 (p.5); 7–8 are the example questions in
// Sec. 4.1 "From Captions to QA Pairs" (p.6). Each QA pair is tagged with the modality that
// provides the key evidence; for Fig. 3 the tag follows the caption the question came from (inferred).

type Mod = 'rgb' | 'ir';
const QS: { q: string; pair: 'a' | 'b' | null; mod: Mod; why: string }[] = [
  { q: '路灯发的是蓝光吗？', pair: 'a', mod: 'rgb', why: '光的颜色只有可见光能拍到；答案是黄光。' },
  { q: '热成像里的人分布均匀吗？', pair: 'a', mod: 'ir', why: '人体在热像里最醒目，适合判断人在哪里、怎么分布。' },
  { q: '人们戴口罩了吗？', pair: 'a', mod: 'rgb', why: '口罩是细小的外观细节，而红外图缺少细粒度外观，答案（大多戴着）来自 RGB 描述。' },
  { q: '热成像里能看到人吗？', pair: 'b', mod: 'ir', why: '有没有人、在哪里，是红外最可靠的信息。' },
  { q: '这是室内还是室外？', pair: 'b', mod: 'ir', why: '场景类型这种粗粒度布局，红外描述就能给出。' },
  { q: '画面里有蓝色车辆吗？', pair: 'b', mod: 'rgb', why: '颜色问题只能看 RGB；答案是没有蓝色车，但右侧有红色共享滑板车。' },
  { q: '车是什么颜色？', pair: null, mod: 'rgb', why: '论文举的 RGB 问题例子：针对颜色等外观。' },
  { q: '能看到几个人？', pair: null, mod: 'ir', why: '论文举的红外问题例子：针对数量和大致布局。' },
];

export function S11ModalityQa(_: WidgetProps) {
  const [answers, setAnswers] = useState<(Mod | null)[]>(QS.map(() => null));
  const [cur, setCur] = useState(0);
  const [dark, setDark] = useState(false);
  const q = QS[cur];
  const done = answers.filter(a => a !== null).length;
  const right = answers.filter((a, i) => a === QS[i].mod).length;
  const put = (m: Mod) => {
    const next = answers.slice(); next[cur] = m; setAnswers(next);
  };
  const advance = () => { const n = answers.findIndex((a, i) => a === null && i !== cur); if (n >= 0) setCur(n); };
  const mine = answers[cur];
  const fb = mine === null
    ? '这道题的关键证据来自哪种图像？选一类。'
    : mine === q.mod ? `对。${q.why}` : `应归为${q.mod === 'rgb' ? ' RGB ' : '红外'}问题。${q.why}`;
  const box = (m: Mod) => QS.map((x, i) => ({ ...x, i })).filter(x => answers[x.i] === m);
  const lostCount = QS.filter(x => x.mod === 'rgb').length;
  const allDone = answers.every(a => a !== null);
  const reset = () => { setAnswers(QS.map(() => null)); setCur(0); };
  return <div className="dv-page dv-s8">
    <div className="dv-s8-pairs">
      {(['a', 'b'] as const).map(p => <div key={p} className={`dv-s8-pair ${q.pair === p ? 'is-on' : ''}`}>
        <img src={`./images/fig3${p}-rgb.jpg`} alt={p === 'a' ? '夜间街头人群，可见光' : '爱丁堡街景，可见光'} width={268} height={p === 'a' ? 214 : 201} style={{ filter: dark ? 'brightness(0.1)' : undefined }} />
        <img src={`./images/fig3${p}-ir.jpg`} alt={p === 'a' ? '同一场景的红外热像' : '同一街景的红外热像'} width={268} height={p === 'a' ? 214 : 201} />
      </div>)}
      <label className="dv-row dv-s8-dark"><input type="checkbox" checked={dark} onChange={e => setDark(e.target.checked)} /><span className="dv-text">把 RGB 调到最暗</span></label>
    </div>
    <div className="dv-s8-main">
      <div className="dv-s8-card">
        <span className="dv-text dv-muted">第 {cur + 1} / 8 题{q.pair ? `（图 3${q.pair === 'a' ? '左' : '右'}）` : '（第 4.1 节示例）'}</span>
        <p className="dv-h">{q.q}</p>
      </div>
      <div className="dv-s8-boxes">
        {(['rgb', 'ir'] as Mod[]).map(m => <button key={m} className={`dv-s8-box is-${m} ${mine === m ? 'is-on' : ''}`} onClick={() => put(m)} aria-pressed={mine === m}>
          <b className="dv-text">{m === 'rgb' ? '看 RGB' : '看红外'}</b>
          <span className="dv-s8-items">{box(m).map(x => <i key={x.i} className={`${answers[x.i] === x.mod ? '' : 'is-wrong'} ${dark && m === 'rgb' ? 'is-lost' : ''}`}>{x.i + 1}</i>)}</span>
        </button>)}
      </div>
      <div className="dv-row">
        <p className={`dv-text dv-feedback ${mine === null ? '' : mine === q.mod ? 'is-good' : 'is-bad'}`} aria-live="polite">{fb}</p>
        <button className="dv-btn" onClick={allDone ? reset : advance}>{allDone ? '重来' : '下一题'}</button>
      </div>
      <p className="dv-text">{done === 8
        ? `分完了：答对 ${right}/8。${dark ? `RGB 调暗后，靠 RGB 的 ${lostCount} 道题失去关键证据，靠红外的题不受影响。` : 'DV-204K 里这两类题各占一半。'}`
        : 'DV-204K：约 2.5 万对图（HDRT 9.5K + LLVIP 15K），约 20.4 万条问答，平均每张 8.1 条，RGB 与红外问题各占一半。'}</p>
    </div>
  </div>;
}
