import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { Bars, C, Chips, Kitchen } from './ld-kit';
import { ABL_MAIN, ABL_MORE, CAPTIONS, LMM, LVIS, TRANSFER } from './ld-data';

const METRIC = ['全部类别 AP', '少见类别 APr', '一般类别 APc', '常见类别 APf'];

/* ---------------- p09: LVIS ---------------- */
export function P09Lvis(_: WidgetProps) {
  const [bb, setBb] = useState<'T' | 'B' | 'L'>('T');
  const d = LVIS[bb];
  const rows = METRIC.flatMap((m, i) => [
    { label: `${m}`, v: d.base[i], color: '#9aa5b8' },
    { label: 'LLMDet', v: d.ours[i], color: i === 1 ? C.greenHex : '#5f9f80', strong: i === 1 },
  ]);
  const dAp = (d.ours[0] - d.base[0]).toFixed(1), dR = (d.ours[1] - d.base[1]).toFixed(1);
  return <div className="ld-page" style={{ gridTemplateColumns: '780px minmax(0, 1fr)' }}>
    <Bars label="LVIS minival 上基线 MM-GDINO 与 LLMDet 的四项 AP" max={60} width={780} labelW={250} rowH={36} rows={rows} />
    <div className="ld-col">
      <Chips label="骨干网络" value={bb} onChange={setBb} options={[{ id: 'T', label: 'Swin-T（小）' }, { id: 'B', label: 'Swin-B（中）' }, { id: 'L', label: 'Swin-L（大）' }]} />
      <p className="ld-text">灰色是基线 MM-GDINO，绿色是加上“大模型老师”训练后的 LLMDet。测试时不给它看任何 LVIS 的训练图（零样本）。</p>
      <p className="ld-feedback is-good" aria-live="polite">Swin-{bb}：全部类别 AP 提高 <b>{dAp}</b>，少见类别 APr 提高 <b>{dR}</b>。
        {bb === 'L' ? ' 这一档基线本身偏低（作者认为是它的预训练数据不同），所以提升特别大。' : ''}</p>
      <p className="ld-text ld-muted">LLMDet 只用了约 112 万条训练数据，比表里很多方法少得多。</p>
    </div>
  </div>;
}

/* ---------------- p10: transfer ---------------- */
export function P10Transfer(_: WidgetProps) {
  const [id, setId] = useState('cocoo');
  const t = TRANSFER.find(x => x.id === id)!;
  const diff = +(t.ours - t.base).toFixed(1);
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">换几个没在训练里出现过的测试集，看提升还在不在（都用 Swin-T，都是零样本）：</p>
      <div className="ld-row ld-wrap" role="group" aria-label="测试集">
        {TRANSFER.map(x => <button key={x.id} className={`ld-chip ${id === x.id ? 'is-on' : ''}`} aria-pressed={id === x.id} onClick={() => setId(x.id)}>{x.name}</button>)}
      </div>
      <p className="ld-text ld-muted">COCO-O 是同样 80 类、但换成素描、卡通、绘画等风格的图；RefCOCO 系列是“按一句话找出那一个东西”的指代定位。</p>
    </div>
    <div className="ld-col">
      <p className="ld-h">{t.name}（{t.group}，{t.metric}）</p>
      <Bars label={`${t.name} 上的对比`} max={80} width={620} labelW={200} rowH={64}
        rows={[{ label: 'MM-GDINO', v: t.base, color: '#9aa5b8' }, { label: 'LLMDet', v: t.ours, color: diff >= 0 ? C.greenHex : C.redHex, strong: true }]} />
      <p className={`ld-feedback ${diff > 0 ? 'is-good' : 'is-info'}`} aria-live="polite">
        {diff > 0 ? `提高 ${diff}。` : diff === 0 ? '持平。' : `略低 ${-diff}。`}
        {t.id.startsWith('rcg') ? ' 在长句子更多的 RefCOCOg 上没有提升，不是每个测试集都变好。' : t.id === 'cocoo' ? ' 换了画风也照样更好，说明学到的不只是照片里的样子。' : ''}
      </p>
    </div>
  </div>;
}

/* ---------------- p11: main ablation ---------------- */
export function P11Ablation(_: WidgetProps) {
  const [g, setG] = useState(true);
  const [r, setR] = useState(false);
  const [i, setI] = useState(false);
  const row = ABL_MAIN.find(x => x.g === g && x.r === (g && r) && x.i === (g && i)) || ABL_MAIN[0];
  const base = ABL_MAIN[1].v;
  const msg = !g ? '什么都不加，就是原来的 MM-GDINO。'
    : r && i ? '整图描述和区域描述一起用，少见类别比只用新数据训练高出 3.9。'
      : r ? '只加区域描述：说的只是类别名，没有新信息，几乎不涨。'
        : i ? '只加整图描述：涨得很少，因为模型分不清描述里的词对应图上哪一块。'
          : '只用新数据做原来的检测训练，全部类别涨了，但少见类别反而略降。';
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">逐个打开三项设计，看 LVIS minival（Swin-T）上的变化：</p>
      <label className="ld-check ld-text"><input type="checkbox" checked={g} onChange={() => setG(!g)} />用 GroundingCap-1M 做检测训练</label>
      <label className="ld-check ld-text" style={{ opacity: g ? 1 : .4 }}><input type="checkbox" disabled={!g} checked={r && g} onChange={() => setR(!r)} />加上区域描述（为每个框说短语）</label>
      <label className="ld-check ld-text" style={{ opacity: g ? 1 : .4 }}><input type="checkbox" disabled={!g} checked={i && g} onChange={() => setI(!i)} />加上整图描述（写整段长描述）</label>
      <p className={`ld-feedback ${r && i && g ? 'is-good' : 'is-info'}`} aria-live="polite">{msg}</p>
    </div>
    <div className="ld-col">
      <Bars label="当前组合的四项 AP" max={55} width={640} labelW={230} rowH={62}
        rows={METRIC.map((m, k) => ({ label: m, v: row.v[k], color: k === 1 ? (row.v[1] > base[1] ? C.greenHex : C.orangeHex) : '#8e9ab0', strong: k === 1 }))} />
      <p className="ld-text ld-muted">少见类别（APr）最能看出差别：34.2 → 33.4 → 37.3。</p>
    </div>
  </div>;
}

/* ---------------- p12: caption quality ---------------- */
export function P12Quality(_: WidgetProps) {
  const [cap, setCap] = useState<(typeof CAPTIONS)[number]['id']>('ours');
  const [abl, setAbl] = useState<(typeof ABL_MORE)[number]['id']>('noclean');
  const c = CAPTIONS.find(x => x.id === cap)!;
  const a = ABL_MORE.find(x => x.id === abl)!;
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-h">换一种描述来源</p>
      <Chips label="描述来源" value={cap} onChange={setCap} options={CAPTIONS.map(x => ({ id: x.id, label: x.id === 'ours' ? '本文数据' : x.id === 'llava' ? '小模型写的' : '原有短描述' }))} />
      <table className="ld-table"><tbody>
        <tr><td>{c.name}</td><td className="num"></td></tr>
        <tr><td>平均长度</td><td className="num">{c.len} 词</td></tr>
        <tr><td>详细程度（GPT-4o 打分，0–5，越高越好）</td><td className="num">{c.det}</td></tr>
        <tr><td>编造程度（0–5，越低越好）</td><td className="num">{c.hal}</td></tr>
        <tr className="is-on"><td>少见类别 APr</td><td className="num">{c.apr}</td></tr>
      </tbody></table>
      <p className="ld-text ld-muted">小模型写的描述编得更多（1.34），少见类别反而比原有短描述还低。</p>
    </div>
    <div className="ld-col">
      <p className="ld-h">去掉一个环节</p>
      <div className="ld-row ld-wrap" role="group" aria-label="去掉的环节">
        {ABL_MORE.filter(x => x.id !== 'full').map(x => <button key={x.id} className={`ld-chip ${abl === x.id ? 'is-on' : ''}`} aria-pressed={abl === x.id} onClick={() => setAbl(x.id)}>{x.name}</button>)}
      </div>
      <Bars label="少见类别 APr 对比" max={45} width={620} labelW={200} rowH={60}
        rows={[{ label: '完整模型', v: ABL_MORE[0].apr, color: C.greenHex }, { label: '去掉这一环', v: a.apr, color: C.redHex, strong: true }]} />
    </div>
  </div>;
}

/* ---------------- p13: helps LMMs ---------------- */
export function P13Lmm(_: WidgetProps) {
  const [m, setM] = useState<'gqa' | 'pope' | 'mme'>('mme');
  const val = (x: typeof LMM[number]) => m === 'gqa' ? x.gqa : m === 'pope' ? x.pope[0] : x.mme[0];
  const max = m === 'mme' ? 1400 : 100;
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">反过来，把 LLMDet 当成多模态大模型的“第二双眼睛”：在原来的视觉编码器 SigLIP 旁边，再并联一个检测器，两路特征拼在一起交给语言模型（LLaVA-OneVision-0.5B）。</p>
      <Chips label="评测" value={m} onChange={setM} options={[{ id: 'mme', label: 'MME 感知' }, { id: 'pope', label: 'POPE（幻觉）' }, { id: 'gqa', label: 'GQA 问答' }]} />
      <p className="ld-feedback is-good" aria-live="polite">{m === 'mme' ? '加 LLMDet 后 MME 感知分最高：1297，比只用 SigLIP 高 59，比加普通检测器高 90。'
        : m === 'pope' ? '加检测器后，模型更少“看见”图里没有的东西；两种检测器差不多。' : '加检测器后 GQA 从 56.9 提到 61.2，两种检测器相同。'}</p>
    </div>
    <div className="ld-col">
      <Bars label="三种视觉编码器组合的分数" max={max} min={0} width={640} labelW={200} rowH={70}
        rows={LMM.map(x => ({ label: x.name, v: val(x), color: x.id === 'ours' ? C.greenHex : '#9aa5b8', strong: x.id === 'ours' }))} />
      <p className="ld-text ld-muted">这部分在论文附录 A，只测了 0.5B 的小模型和三个评测。</p>
    </div>
  </div>;
}

/* ---------------- p14: limits ---------------- */
export function P14Limits(_: WidgetProps) {
  return <div className="ld-page" style={{ gridTemplateColumns: '520px minmax(0, 1fr)' }}>
    <Kitchen width={520} dim label="厨房照片：区域短语只是“男子、母亲、碗”" boxes={[{ id: 'man', color: C.orangeHex, label: '男子' }, { id: 'mother', color: C.orangeHex, label: '母亲' }, { id: 'dishes', color: C.orangeHex, label: '碗' }]} />
    <div className="ld-col">
      <div className="ld-card is-old"><b className="ld-red">一、写整图描述时偏短</b><p className="ld-text">即使要求“写详细”，一起训练后的大语言模型也倾向写短。作者推测：区域描述的数据远多于整图描述（一张图有好几个框）。</p></div>
      <div className="ld-card is-old"><b className="ld-red">二、区域描述太简单</b><p className="ld-text">区域短语只是短文本里的名字，比如“男子”“碗”，没有颜色、部件。作者认为，给每个区域配上更详细的描述还能再提升。</p></div>
      <div className="ld-card"><b>三、使用前提</b><p className="ld-text">长描述由 Qwen2-VL-72B 生成，质量直接决定效果：换成小模型写的描述，少见类别 APr 掉了 5.1。</p></div>
    </div>
  </div>;
}

/* ---------------- p15: summary ---------------- */
const CHAIN = [
  { k: '问题', t: '开放词汇检测器认少见的东西不准：LVIS 少见类别 AP 只有 34.2。' },
  { k: '原因', t: '训练文本太短，只说“是什么”，缺少颜色、部件、位置等细节。' },
  { k: '数据', t: 'GroundingCap-1M：约 112 万张图，每张配一段约 115 词的事实性长描述。' },
  { k: '方法', t: '训练时在检测器后接大语言模型，同时写整图描述和区域短语；使用时去掉它。' },
  { k: '效果', t: 'Swin-T 上 AP 41.4 → 44.7，少见类别 34.2 → 37.3；还能反过来增强多模态大模型。' },
];
export function P15Summary(_: WidgetProps) {
  const [k, setK] = useState(0);
  return <div className="ld-page" style={{ gridTemplateColumns: '360px minmax(0, 1fr)' }}>
    <div className="ld-col" role="group" aria-label="论证的五步">
      {CHAIN.map((c, i) => <button key={c.k} className={`ld-btn ${i === k ? 'ld-btn-main' : ''}`} aria-pressed={i === k} onClick={() => setK(i)}>{i + 1}. {c.k}</button>)}
    </div>
    <div className="ld-col">
      <p className="ld-em" aria-live="polite">{CHAIN[k].t}</p>
      <p className="ld-feedback is-good">一句话：让检测器在训练时做“看图写话”，大语言模型当老师批改，检测器就会把更细的视觉细节学进特征里，认少见的东西更准。</p>
      <div className="ld-row">
        <button className="ld-btn" disabled={k === 0} onClick={() => setK(k - 1)}>上一步</button>
        <button className="ld-btn ld-btn-main" disabled={k === CHAIN.length - 1} onClick={() => setK(k + 1)}>下一步</button>
      </div>
    </div>
  </div>;
}
