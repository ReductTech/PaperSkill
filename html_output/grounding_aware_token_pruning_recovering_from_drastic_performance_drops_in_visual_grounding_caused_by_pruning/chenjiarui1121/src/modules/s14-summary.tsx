import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, Chart, PrunedThumb, Ticket, type Lab } from './gap-kit';
import { TABLE1, TABLE2, TABLE5, TABLE6, TABLE8 } from './gap-data';

const LLAVA = TABLE5[0];

interface Bar { label: string; v: number; color: string }
function Bars({ bars, max, w = 600, label, rowH = 52 }: { bars: Bar[]; max: number; w?: number; label: string; rowH?: number }) {
  const LW = 250, h = bars.length * rowH;
  const x = (v: number) => LW + (v / max) * (w - LW - 90);
  return <Chart w={w} h={h} label={label} labels={bars.map((b, i) => [
    { x: LW - 14, y: i * rowH + rowH * 0.66, t: b.label, a: 'end' as const, c: C.ink },
    { x: x(b.v) + 10, y: i * rowH + rowH * 0.66, t: b.v, c: b.color, b: true },
  ]).flat() as Lab[]}>
    {bars.map((b, i) => <rect key={i} x={LW} y={i * rowH + rowH * 0.2} width={x(b.v) - LW} height={rowH * 0.6} rx="5" fill={b.color} />)}
  </Chart>;
}

const STEPS: { sec: string; name: string; claim: string; points: string[]; visual: () => React.ReactNode }[] = [
  {
    sec: '1', name: '反常悬案',
    claim: '剪掉一半 token，指代定位雪崩，常规问答却几乎无损。',
    points: ['LLaVA-v1.5-7B 保留 50%：RefCOCO val 56.14 → 15.34，GQA 61.93 → 60.43。',
      `MiniGPTv2 仅剪 1%：RefCOCO val ${TABLE1.refFull} → ${TABLE1.refPruned}，GQA ${TABLE1.gqaFull} → ${TABLE1.gqaPruned}。`],
    visual: () => <Bars max={70} label="RefCOCO val 与 GQA 在保留 50% 前后的准确率" bars={[
      { label: 'RefCOCO val 不剪枝', v: LLAVA.full[0], color: '#8e9ab0' }, { label: 'RefCOCO val 剪 50%', v: LLAVA.pruned[0], color: C.red },
      { label: 'GQA 不剪枝', v: TABLE8[0].gqa[0], color: '#8e9ab0' }, { label: 'GQA 剪 50%', v: TABLE8[0].gqa[1], color: C.blue }]} />,
  },
  {
    sec: '2', name: '锁定嫌疑',
    claim: '定位高度依赖空间坐标，而语言模型主要靠 position ID 判断图块在哪。',
    points: ['假设一：剪枝后重新连续编号引发错位，才是掉分主因。', '假设二：深层视觉特征几乎不携带空间位置，放大了编号错位的破坏力。'],
    visual: () => <div className="gap-sum-ids">
      <p className="gap-text gap-muted">剪枝前，位置编号按序列顺序连续分配</p>
      <div className="gap-idrow">{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => <Ticket key={n} tone={n >= 2 && n <= 6 ? 'blue' : 'muted'}>{n}</Ticket>)}</div>
      <p className="gap-text gap-muted">文本 0–1，视觉 2–6，文本 7–8</p>
    </div>,
  },
  {
    sec: '3', name: '控制变量',
    claim: '一个 token 都不删，只打乱 position ID，定位照样大跌。',
    points: ['顺序错位：按得分重排 token 却保留原连续编号。', '平移错位：空位前移导致后续编号整体偏移。', '两者均使 RefCOCO val 显著暴跌，而 GQA 几乎不受影响。'],
    visual: () => <figure className="gap-sum-fig">
      <div className="gap-legend is-fig"><span className="gap-text"><i style={{ background: '#4a4a4a' }} />不剪枝</span><span className="gap-text"><i style={{ background: '#4b5f80' }} />+ 顺序错位</span><span className="gap-text"><i style={{ background: '#56aee0' }} />+ 平移错位</span></div>
      <img src="./images/figure-2b-crop.png" alt="只制造错位时 RefCOCO val 显著下降，GQA 几乎不变" width={440} height={289} />
    </figure>,
  },
  {
    sec: '4', name: '探针溯源',
    claim: '越往深层，视觉特征越偏向语义、空间信息几近清零。',
    points: ['线性探针 top-1 准确率：第 1 层 98.37% → 第 12 层 61.92% → 第 17 层 7.30% → 第 23 层 2.61%。', '送进 LLM 的正是第 23 层特征，因此 LLM 只能依赖 position ID 认路。'],
    visual: () => <Bars max={100} label="各层位置探针准确率" bars={TABLE2.map(d => ({ label: `第 ${d.layer} 层`, v: d.acc, color: d.layer === 23 ? C.red : C.blue }))} />,
  },
  {
    sec: '5', name: 'GAP 破局',
    claim: '被剪 token 照常丢弃，留下的 token 沿用剪枝前的原始 position ID。',
    points: ['免训练、免改结构、KV cache 与序列长度完全不变。', `PruMerge+ 首词延迟 ${TABLE6[1].ttft} → ${TABLE6[2].ttft} ms（仅 +0.24 ms），显存同为 ${TABLE6[2].mem.toFixed(2)} GB。`],
    visual: () => <div className="gap-sum-ids">
      <p className="gap-text gap-muted">剪掉两个视觉 token 后</p>
      <div className="gap-idrow"><span className="gap-text gap-red">标准剪枝</span>{[0, 1, 2, 3, 4, 5, 6].map(n => <Ticket key={n} tone={n >= 3 ? 'red' : 'muted'}>{n}</Ticket>)}</div>
      <div className="gap-idrow"><span className="gap-text gap-green">GAP</span>{[0, 1, 2, 4, 6, 7, 8].map(n => <Ticket key={n} tone={n >= 3 ? 'green' : 'muted'}>{n}</Ticket>)}</div>
    </div>,
  },
  {
    sec: '6', name: '全面验证',
    claim: '5 款模型、4 种剪枝策略、全保留比例区间一致大幅恢复。',
    points: ['剪枝后残存 3.7%–63.3% → 加 GAP 恢复至 54.4%–92.5%（MiniGPTv2 +75.3 点）。', 'GQA / VizWiz / OKVQA 常规问答波动在约 1 分以内。'],
    visual: () => <Bars max={100} w={620} rowH={40} label="五个模型剪枝后与加 GAP 后的相对性能（%）" bars={TABLE5.flatMap(r => [
      { label: `${r.name.replace('Llama3-LLaVA-NeXT-8B', 'LLaVA-NeXT-8B')}`, v: r.avg[1], color: C.red },
      { label: '+ GAP', v: r.avg[2], color: C.green }]).filter((_, i) => i < 10)} />,
  },
];

const QUIZ = [
  {
    q: 'Q1：MiniGPTv2 只剪掉 1% 的视觉 token，为什么定位准确率会从 87.35 暴跌到 18.58？',
    opts: ['刚好把目标物体全部删光了', '只要删掉靠前的少量 token，后面所有 token 的 position ID 都会整体平移错位', '剪枝导致显存溢出'],
    ans: 1,
    exp: '正确！哪怕只删掉 1% 靠前的 token，重排连续编号也会引发大面积平移错位，直接击穿 RoPE 空间感知。',
  },
  {
    q: 'Q2：GAP 为什么几乎不增加推理耗时和显存？',
    opts: ['因为把被剪的 token 压缩成 1-bit 存起来了', '因为被剪 token 依然完全丢弃，GAP 只修改送入 RoPE 的位置索引数组，序列长度与 KV cache 不变', '因为 GAP 只在训练阶段使用'],
    ans: 1,
    exp: '正确！GAP 不恢复任何被丢弃的 token，单卡 4090 上首词延迟仅多 0.24 ms、显存同为 13.96 GB。',
  },
];

export function S14Summary(_: WidgetProps) {
  const [mode, setMode] = useState<'chain' | 'quiz'>('chain');
  const [k, setK] = useState(0);
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const st = STEPS[k];
  const curQ = QUIZ[qi];

  return <div className="gap-page gap-s14">
    <div className="gap-row" style={{ justifyContent: 'space-between' }}>
      {mode === 'chain' ? <ol className="gap-chain" aria-label="论文的论证链" style={{ flex: 1 }}>
        {STEPS.map((s, i) => <li key={s.sec}>
          <button className={`gap-chain-step ${i === k ? 'is-on' : i < k ? 'is-done' : ''}`} aria-pressed={i === k} onClick={() => setK(i)}>
            <b>{s.sec}</b><span>{s.name}</span>
          </button>
        </li>)}
      </ol> : <div className="gap-row">
        {QUIZ.map((q, i) => <button key={q.q} className={`gap-chip ${qi === i ? 'is-on' : ''}`} onClick={() => { setQi(i); setPick(null); }}>随堂自测 · 第 {i + 1} 题</button>)}
      </div>}
      <div className="gap-row">
        <button className={`gap-chip ${mode === 'chain' ? 'is-on' : ''}`} onClick={() => setMode('chain')}>六环证据链</button>
        <button className={`gap-chip ${mode === 'quiz' ? 'is-on' : ''}`} onClick={() => { setMode('quiz'); setPick(null); }}>随堂自测</button>
      </div>
    </div>

    {mode === 'chain' ? <>
      <div className="gap-s14-detail">
        <div className="gap-s14-text">
          <p className="gap-h">{st.claim}</p>
          <ul>{st.points.map(p => <li key={p} className="gap-text">{p}</li>)}</ul>
          <div className="gap-row">
            <button className="gap-btn" disabled={k === 0} onClick={() => setK(k - 1)}>上一环</button>
            <button className="gap-btn gap-btn-main" disabled={k === STEPS.length - 1} onClick={() => setK(k + 1)}>下一环</button>
            {k === 0 && <PrunedThumb size={96} />}
          </div>
        </div>
        <div className="gap-s14-visual">{st.visual()}</div>
      </div>
      <p className="gap-feedback is-good">结论：定位雪崩的主因是剪枝后 position ID 错位，保留原始编号即可零成本找回大部分性能（作者在 §6 仍严谨地称其为有实验支持的假设）。</p>
    </> : <div className="gap-s14-text" style={{ gap: 16 }}>
      <p className="gap-h">{curQ.q}</p>
      {curQ.opts.map((opt, idx) => {
        const right = pick !== null && idx === curQ.ans;
        const wrong = pick !== null && idx === pick && idx !== curQ.ans;
        return <button key={opt} className="gap-btn" style={{
          textAlign: 'left', height: 'auto', padding: '12px 18px', whiteSpace: 'normal',
          borderColor: right ? C.green : wrong ? C.red : undefined,
          background: right ? 'rgba(34,141,92,.1)' : wrong ? 'rgba(196,63,82,.08)' : undefined,
          color: right ? C.green : wrong ? C.red : undefined,
        }} onClick={() => setPick(idx)}>{String.fromCharCode(65 + idx)}. {opt}</button>;
      })}
      {pick !== null && <p className={`gap-feedback ${pick === curQ.ans ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {pick === curQ.ans ? curQ.exp : `再想想：${curQ.exp}`}
      </p>}
    </div>}
  </div>;
}
