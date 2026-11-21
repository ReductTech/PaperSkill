import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, Chart, PrunedThumb, Ticket, type Lab } from './gap-kit';
import { TABLE1, TABLE2, TABLE5, TABLE6, TABLE8 } from './gap-data';

// The paper's own argument, step by step: §4.1 → §4.2 → §4.2.1 → §4.2.2 → §4.3 → §5.
// Every number below is copied from the cited table; nothing here is computed by a toy model.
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
    sec: '1', name: '反常现象',
    claim: '剪掉一半 token，定位题大跌，问答题几乎不变。',
    points: ['LLaVA-v1.5-7B，CLS-视觉保留 50%：RefCOCO val 56.14 → 15.34，GQA 61.93 → 60.43。',
      `MiniGPTv2 只剪 1%：RefCOCO val ${TABLE1.refFull} → ${TABLE1.refPruned}，GQA ${TABLE1.gqaFull} → ${TABLE1.gqaPruned}。`],
    visual: () => <Bars max={70} label="RefCOCO val 与 GQA 在保留 50% 前后的准确率" bars={[
      { label: 'RefCOCO val 不剪枝', v: LLAVA.full[0], color: '#8e9ab0' }, { label: 'RefCOCO val 剪 50%', v: LLAVA.pruned[0], color: C.red },
      { label: 'GQA 不剪枝', v: TABLE8[0].gqa[0], color: '#8e9ab0' }, { label: 'GQA 剪 50%', v: TABLE8[0].gqa[1], color: C.blue }]} />,
  },
  {
    sec: '2', name: '怀疑编号',
    claim: '定位题要知道“在哪”，而语言模型主要靠位置编号判断位置。',
    points: ['怀疑一：剪枝让 token 和编号对不上，这才是掉分主因。', '怀疑二：图块特征本身几乎不带位置信息，模型只能靠编号。', '作者在 LLaVA 上分别做实验检验。'],
    visual: () => <div className="gap-sum-ids">
      <p className="gap-text gap-muted">剪枝前，编号按输入顺序分配</p>
      <div className="gap-idrow">{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => <Ticket key={n} tone={n >= 2 && n <= 6 ? 'blue' : 'muted'}>{n}</Ticket>)}</div>
      <p className="gap-text gap-muted">文字 0–1，视觉 2–6，文字 7–8</p>
    </div>,
  },
  {
    sec: '3', name: '只乱编号',
    claim: '一个 token 都不删，只把编号打乱，定位题就大跌。',
    points: ['顺序错位：token 按得分高低排队，编号却还是 1、2、3……', '平移错位：删掉的位置被后面的 token 补上，编号整体前移。', '两种错位都让 RefCOCO val 显著下降，GQA 几乎不受影响。'],
    visual: () => <figure className="gap-sum-fig">
      <div className="gap-legend is-fig"><span className="gap-text"><i style={{ background: '#4a4a4a' }} />不剪枝</span><span className="gap-text"><i style={{ background: '#4b5f80' }} />+ 顺序错位</span><span className="gap-text"><i style={{ background: '#56aee0' }} />+ 平移错位</span></div>
      <img src="./images/figure-2b-crop.png" alt="只制造错位时 RefCOCO val 显著下降，GQA 几乎不变" width={440} height={289} />
    </figure>,
  },
  {
    sec: '4', name: '图块不记位置',
    claim: '视觉编码器越往深层，特征里越读不出位置；语言模型只能靠编号。',
    points: ['线性探针 top-1 准确率：第 1 层 98.37%，第 12 层 61.92%，第 17 层 7.30%，第 23 层 2.61%。', '第 23 层正是送进语言模型的那一层。'],
    visual: () => <Bars max={100} label="各层位置探针准确率" bars={TABLE2.map(d => ({ label: `第 ${d.layer} 层`, v: d.acc, color: d.layer === 23 ? C.red : C.blue }))} />,
  },
  {
    sec: '5', name: 'GAP 修复',
    claim: '被剪的 token 照样丢掉，留下的 token 沿用剪枝前的编号，生成时也一样。',
    points: ['不需要训练，不增加显存与计算。', `PruMerge+ 首词元延迟 ${TABLE6[1].ttft} → ${TABLE6[2].ttft} ms，显存 ${TABLE6[1].mem.toFixed(2)} → ${TABLE6[2].mem.toFixed(2)} GB。`],
    visual: () => <div className="gap-sum-ids">
      <p className="gap-text gap-muted">剪掉两个视觉 token 后</p>
      <div className="gap-idrow"><span className="gap-text gap-red">标准剪枝</span>{[0, 1, 2, 3, 4, 5, 6].map(n => <Ticket key={n} tone={n >= 3 ? 'red' : 'muted'}>{n}</Ticket>)}</div>
      <div className="gap-idrow"><span className="gap-text gap-green">GAP</span>{[0, 1, 2, 4, 6, 7, 8].map(n => <Ticket key={n} tone={n >= 3 ? 'green' : 'muted'}>{n}</Ticket>)}</div>
    </div>,
  },
  {
    sec: '6', name: '多方验证',
    claim: '五个模型、四种剪枝方法、多种保留比例下，GAP 都找回了大部分定位性能；问答几乎不变。',
    points: ['剪枝后只剩原性能的 3.7%–63.3%，加 GAP 回到 54.4%–92.5%。', '换四种剪枝方法、换保留比例，加 GAP 都更好。', 'GQA、VizWiz、OKVQA 等问答题变化在约 1 分以内。'],
    visual: () => <Bars max={100} w={620} rowH={40} label="五个模型剪枝后与加 GAP 后的相对性能（%）" bars={TABLE5.flatMap(r => [
      { label: `${r.name.replace('Llama3-LLaVA-NeXT-8B', 'LLaVA-NeXT-8B')}`, v: r.avg[1], color: C.red },
      { label: '+ GAP', v: r.avg[2], color: C.green }]).filter((_, i) => i < 10)} />,
  },
];

export function S14Summary(_: WidgetProps) {
  const [k, setK] = useState(0);
  const st = STEPS[k];
  return <div className="gap-page gap-s14">
    <ol className="gap-chain" aria-label="论文的论证链">
      {STEPS.map((s, i) => <li key={s.sec}>
        <button className={`gap-chain-step ${i === k ? 'is-on' : i < k ? 'is-done' : ''}`} aria-pressed={i === k} onClick={() => setK(i)}>
          <b>{s.sec}</b><span>{s.name}</span>
        </button>
      </li>)}
    </ol>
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
    <p className="gap-feedback is-good">定位性能骤降的主因是剪枝后位置编号错位，保留原编号就能找回大部分性能。作者在结论里仍把它称为假设，还没有理论证明。</p>
  </div>;
}
