import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, T3, TA, TB, TC, TD, series, wins } from './dv-kit';

const w3 = wins(T3)[T3.length - 1];
const wD = wins(TD.map(x => x.s))[3];
const wA = wins(TA.map(x => x.s))[2];
const wB = wins([TB.without, TB.with])[1];
const bars = [
  { n: '纯 RGB', v: series(TC.rgb, 'blur')[4], c: C.rgb },
  { n: '纯红外', v: TC.ir, c: C.ir },
  { n: 'DualVision', v: series(TC.dv, 'blur')[4], c: C.green },
];
const LINKS = [
  { k: '现象', say: '主流 MLLM 遇暗光/雾/模糊大幅掉分', ev: 'Qwen2.5-VL 原图 90.2%，浓雾最高级骤降至 61.2%；LLaMA-4 Scout 原图 85.8% 跌至 54.0%。', src: '表 3，第 8 页' },
  { k: '物理互补', say: '红外捕捉热辐射，与 RGB 细节互补', ev: '长波红外不受黑暗与浓雾散射影响，但缺乏颜色与文字语义（作者同时说明“红外完全无退化”属理想化前提）。', src: '§1、§4.3' },
  { k: '模态消融', say: '单模态均明显弱于双模态融合', ev: '', src: '表 C，第 12 页' },
  { k: '融合机制', say: '三层局部交叉注意力（r=1,2,3），保持 N 个 token', ev: 'RGB 作 Query，对齐的红外邻域作 Key/Value；配合 p_d=0.25 退化感知训练与 DV-204K 平衡问答。', src: '§3–4' },
  { k: '组件消融', say: '逐一替换原设计，多数条件均下滑', ev: `融合方式对比赢 ${wD}/13；多尺度邻域赢 ${wA}/13（含 1 并列）；去掉退化增强后 ${wB}/13 全部变差。`, src: '表 A/B/D，第 12 页' },
  { k: '主实验', say: `DV-500 共 13 种条件中拿下 ${w3} 项第一`, ev: '原图与轻度暗光上 Qwen 系列略高，其余 11 列全部由 DualVision 夺冠，且仅用 N 个视觉 token。', src: '表 3，第 8 页' },
];

const QUIZ = [
  {
    q: 'Q1：相比直接把 RGB 和红外图拼接成 2N 个 token，DualVision 为什么能省约 75% 的注意力二次项开销？',
    opts: ['因为把红外图缩小到 1/4 分辨率', '因为局部交叉注意力将红外信息融合进 N 个 RGB token，送入 LLM 的序列长度保持 N（N² vs 4N²）', '因为推理时丢掉了红外分支'],
    ans: 1,
    exp: '正确！Transformer 自注意力复杂度为 O(N²)，将序列从 2N 压回 N 即可把二次项开销降为 1/4（省约 75%）。',
  },
  {
    q: 'Q2：训练阶段为什么要以 25% 概率主动把 RGB 图像变暗、加雾或变模糊？',
    opts: ['为了扩大数据集张数', '防止模型在清晰图上偷懒只依赖 RGB，逼出真正跨模态抗退化能力', '为了加速收敛'],
    ans: 1,
    exp: '正确！表 B 表明去掉退化感知训练后 13 种条件全线掉分，最重模糊直降 6.47 个百分点。',
  },
];

export function S14Chain(_: WidgetProps) {
  const [mode, setMode] = useState<'chain' | 'quiz'>('chain');
  const [k, setK] = useState(0);
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const l = LINKS[k];
  const curQ = QUIZ[qi];

  return <div className="dv-page dv-s14c">
    <div className="dv-s14c-list" role="group" aria-label="论证环节">
      <div className="dv-row" style={{ marginBottom: 8 }}>
        <button className={`dv-chip ${mode === 'chain' ? 'is-on' : ''}`} onClick={() => setMode('chain')}>六环证据链</button>
        <button className={`dv-chip ${mode === 'quiz' ? 'is-on' : ''}`} onClick={() => { setMode('quiz'); setPick(null); }}>随堂自测</button>
      </div>
      {mode === 'chain' ? LINKS.map((x, i) => <button key={x.k} className={`dv-card ${k === i ? 'is-on' : ''}`} aria-pressed={k === i} onClick={() => setK(i)}>
        <span><b>{i + 1}. {x.k}</b>：{x.say}</span>
      </button>) : QUIZ.map((q, i) => <button key={q.q} className={`dv-card ${qi === i ? 'is-on' : ''}`} onClick={() => { setQi(i); setPick(null); }}>
        <span><b>第 {i + 1} 题</b>：{q.q.slice(3, 22)}…</span>
      </button>)}
    </div>
    <div className="dv-s14c-main">
      {mode === 'chain' ? <>
        <p className="dv-text dv-muted">{l.k} · {l.src}</p>
        {k === 2 ? <>
          <p className="dv-text dv-muted">最高强度模糊下的 DV-500 准确率（%）</p>
          <div className="dv-hbars">{bars.map(b => <div key={b.n} className="dv-hbar"><span className="dv-text">{b.n}</span><span className="dv-hbar-track"><span style={{ width: `${b.v}%`, background: b.c }} /></span><b className="dv-text">{b.v.toFixed(1)}</b></div>)}</div>
          <p className="dv-text">注：纯 RGB 基线未在 DV-204K 上微调，因此差距同时包含了模态互补与微调收益。</p>
        </> : <p className="dv-h">{l.ev}</p>}
      </> : <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p className="dv-h">{curQ.q}</p>
        {curQ.opts.map((opt, idx) => {
          const right = pick !== null && idx === curQ.ans;
          const wrong = pick !== null && idx === pick && idx !== curQ.ans;
          return <button key={opt} className="dv-card" style={{
            textAlign: 'left',
            borderColor: right ? C.green : wrong ? C.red : undefined,
            background: right ? 'rgba(34,141,92,.1)' : wrong ? 'rgba(196,63,82,.08)' : undefined,
            color: right ? C.green : wrong ? C.red : undefined,
          }} onClick={() => setPick(idx)}>{String.fromCharCode(65 + idx)}. {opt}</button>;
        })}
        {pick !== null && <p className="dv-text" style={{ color: pick === curQ.ans ? C.green : C.red, fontWeight: 700 }} aria-live="polite">
          {pick === curQ.ans ? curQ.exp : `再想想：${curQ.exp}`}
        </p>}
      </div>}
    </div>
  </div>;
}
