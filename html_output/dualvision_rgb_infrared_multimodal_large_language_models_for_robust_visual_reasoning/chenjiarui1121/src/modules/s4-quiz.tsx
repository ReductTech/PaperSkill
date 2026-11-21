import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, CameraBack, DegradedPhoto, LEVELS, TC, TYPES, TYPE_ZH, paramText, series, type DegType } from './dv-kit';

// Reader-first opening. The four questions are written by this tutorial about the Fig. 1 photos
// (p.1); they are NOT DV-500 items. Degradation uses the Supp. C.2 parameters (教学重放).

type Ans = '是' | '否' | '看不清';
const QS: { q: string; ans: '是' | '否'; ir: boolean; why: string }[] = [
  { q: '广场上有人吗？', ans: '是', ir: true, why: '人体发热，热像里一眼就能看到' },
  { q: '雕像底座上坐着两个人吗？', ans: '是', ir: true, why: '两个坐着的人在热像里轮廓清楚' },
  { q: '右下角的伞是白色的吗？', ans: '是', ir: false, why: '颜色只有可见光能拍到' },
  { q: '天空是蓝色的吗？', ans: '否', ir: false, why: '阴天、灰白色；热像里天空只是一片黑，看不出颜色' },
];
const OPTS: Ans[] = ['是', '否', '看不清'];

export function S4Quiz(_: WidgetProps) {
  const [t, setT] = useState<DegType>('dark');
  const [l, setL] = useState(3);
  const [phase, setPhase] = useState<'rgb' | 'ir' | 'done'>('rgb');
  const [rgbA, setRgbA] = useState<(Ans | null)[]>(QS.map(() => null));
  const [irA, setIrA] = useState<(Ans | null)[]>(QS.map(() => null));
  const cur = phase === 'rgb' ? rgbA : irA;
  const setCur = phase === 'rgb' ? setRgbA : setIrA;
  const allIn = cur.every(a => a !== null);
  const score = (a: (Ans | null)[]) => a.filter((x, i) => x === QS[i].ans).length;
  const reset = () => { setRgbA(QS.map(() => null)); setIrA(QS.map(() => null)); setPhase('rgb'); };
  const fb = phase === 'rgb'
    ? '先只看可见光照片作答。拿不准就选“看不清”，不要猜。'
    : phase === 'ir'
      ? '红外相机打开了。照片没变亮，但多了一张热像。再答一遍。'
      : `你：只看 RGB ${score(rgbA)}/4，加红外 ${score(irA)}/4。模型在 DV-500 同一条件（${TYPE_ZH[t]}·${LEVELS[l]}）下：只用 RGB ${series(TC.rgb, t)[l].toFixed(1)}%，RGB + 红外 ${series(TC.dv, t)[l].toFixed(2)}%。`;
  return <div className="dv-page dv-s0q">
    <div className="dv-s0q-left">
      <div className="dv-row dv-s0q-cams">
        <CameraBack kind="rgb" label="可见光相机（RGB）">
          <DegradedPhoto src="./images/fig1-rgb.jpg" t={t} l={l} w={420} h={315} alt="教堂广场的可见光照片，按所选退化处理" />
        </CameraBack>
        <CameraBack kind="ir" label="热像相机（红外）">
          {phase === 'rgb'
            ? <div className="dv-s0q-off" style={{ width: 420, height: 315 }}><span>还没打开</span></div>
            : <img src="./images/fig1-ir.jpg" alt="同一场景的红外热成像" width={420} height={315} />}
        </CameraBack>
      </div>
      <div className="dv-row" role="group" aria-label="退化类型">
        <span className="dv-text">退化</span>
        {TYPES.map(x => <button key={x.id} className={`dv-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.zh}</button>)}
        <span className="dv-text dv-muted dv-s1-param">{paramText(t, l)}</span>
      </div>
      <label className="dv-row dv-s1-slider">
        <span className="dv-text">强度</span>
        <input type="range" min={0} max={4} step={1} value={l} onChange={e => setL(Number(e.target.value))} aria-valuetext={LEVELS[l]} />
        <b className="dv-text dv-s1-level">{LEVELS[l]}</b>
      </label>
    </div>
    <div className="dv-s0q-right">
      {QS.map((x, i) => <div key={x.q} className="dv-s0q-q">
        <span className="dv-text">{i + 1}. {x.q}</span>
        {phase === 'done'
          ? <span className="dv-text dv-s0q-res">
            <b>答案：{x.ans}</b>
            <i className={rgbA[i] === x.ans ? 'is-ok' : 'is-no'}>RGB {rgbA[i] === x.ans ? '✓' : '✗'}</i>
            <i className={irA[i] === x.ans ? 'is-ok' : 'is-no'}>加红外 {irA[i] === x.ans ? '✓' : '✗'}</i>
            <em className="dv-muted">{x.ir ? '红外可补' : '仅 RGB'}</em>
          </span>
          : <span className="dv-row dv-s0q-opts" role="group" aria-label={`第 ${i + 1} 题`}>
            {OPTS.map(o => <button key={o} className={`dv-chip ${cur[i] === o ? 'is-on' : ''}`} aria-pressed={cur[i] === o}
              onClick={() => { const n = cur.slice(); n[i] = o; setCur(n); }}>{o}</button>)}
          </span>}
      </div>)}
      <div className="dv-row">
        {phase === 'rgb' && <button className="dv-btn dv-btn-main" disabled={!allIn} onClick={() => setPhase('ir')}>打开红外相机</button>}
        {phase === 'ir' && <button className="dv-btn dv-btn-main" disabled={!allIn} onClick={() => setPhase('done')}>揭晓答案</button>}
        {phase === 'done' && <button className="dv-btn" onClick={reset}>换个强度再来</button>}
      </div>
      <p className={`dv-text dv-feedback ${phase === 'done' ? 'is-good' : ''}`} aria-live="polite">{fb}</p>
    </div>
  </div>;
}
