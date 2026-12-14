import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import {
  FabricIcon,
  FabricSwatch,
  fmt,
  MetricPill,
  SectionNote,
  softmax,
  TinyTab,
} from './dcaScenesShared';

type SceneProps = { moduleId?: string };

const compressionStages = [
  {
    name: '输入图像',
    short: 'x',
    title: '编码器提取紧凑潜变量',
    body: '编码器把图像 x 映射成潜变量 y。这里的“学习式”意味着变换本身由神经网络训练得到，而不是手写 JPEG 的 DCT。',
    formula: 'y = gₐ(x)',
  },
  {
    name: '量化',
    short: 'ŷ',
    title: '连续潜变量必须先变成离散符号',
    body: '熵编码只能处理离散符号。论文把量化中心与预测均值 μ 对齐，再得到 ŷ，同时用残差预测补偿量化损失。',
    formula: 'ŷ = ⌈y − μ⌋ + μ',
  },
  {
    name: '超先验',
    short: 'Fz',
    title: '侧信息提供每张图像自己的空间线索',
    body: '辅助潜变量 z 经过量化、编码，再由超先验解码器生成 Fz，为主潜变量的分布参数提供条件。',
    formula: 'Fz = hₛ(ẑ)',
  },
  {
    name: '熵模型',
    short: 'p',
    title: '估计每个量化符号的概率',
    body: '熵模型根据 Fz、已解码切片和 DCAE 字典特征估计高斯参数 μ、σ。概率越贴近真实符号，编码越长或越短由这里决定。',
    formula: 'p(ŷ | ẑ) = N(μ, σ²) * U(−½, ½)',
  },
  {
    name: '熵编码',
    short: 'bits',
    title: '高概率符号写得更短',
    body: '算术/区间编码把量化符号转成码流。某个符号的理想信息量近似为 −log₂ p，模型做得好，平均码率就低。',
    formula: 'bits(s) ≈ −log₂ p(s)',
  },
  {
    name: '解码',
    short: 'x̂',
    title: '解码器从离散潜变量重建图像',
    body: '码流恢复 ŷ 后，解码器 gₛ 生成重建图像。压缩系统最终同时关心码率、失真和推理延迟。',
    formula: 'x̂ = gₛ(ŷ)',
  },
];

export function CompressionRoadmapScene(_: SceneProps) {
  const [stage, setStage] = useState(0);
  const current = compressionStages[stage];

  return (
    <div className="dca-page dca-roadmap-page">
      <section className="dca-roadmap-visual">
        <div className="dca-roadmap-head">
          <div><FabricIcon /><b>学习式图像压缩的五件事</b></div>
          <span>{stage + 1} / {compressionStages.length}</span>
        </div>
        <div className="dca-roadmap-flow">
          {compressionStages.map((item, index) => (
            <button
              type="button"
              key={item.name}
              className={`${index === stage ? 'is-active' : ''} ${index < stage ? 'is-done' : ''}`}
              onClick={() => setStage(index)}
            >
              <span>{item.short}</span>
              <b>{item.name}</b>
              <small>{index < stage ? '已走完' : index === stage ? '当前' : '下一步'}</small>
            </button>
          ))}
        </div>
        <div className="dca-roadmap-object">
          <div className={`dca-roadmap-image stage-${stage}`}>
            <span className="dca-roadmap-cloth" />
            <span className="dca-roadmap-grid" />
            <span className="dca-roadmap-bits">0101<br />1011</span>
          </div>
          <div className="dca-roadmap-arrow">→</div>
          <div className="dca-roadmap-principle">
            <span>当前步骤</span>
            <b>{current.title}</b>
            <div>{current.formula}</div>
          </div>
        </div>
      </section>

      <aside className="dca-roadmap-detail">
        <h3>{current.name}：{current.title}</h3>
        <p>{current.body}</p>
        <div className="dca-roadmap-actions">
          <button type="button" disabled={stage === 0} onClick={() => setStage((value) => Math.max(0, value - 1))}>上一步</button>
          <button type="button" disabled={stage === compressionStages.length - 1} onClick={() => setStage((value) => Math.min(compressionStages.length - 1, value + 1))}>下一步</button>
        </div>
        <div className="dca-roadmap-question">
          <b>这篇论文改哪一步？</b>
          <span>主要改“熵模型”这一步：在不额外传输字典的前提下，估计更准确的 p(ŷ)。</span>
        </div>
        <SectionNote>潜变量、量化和熵编码都是真实 LIC 流程；页面没有显示每张图的真实张量尺寸。</SectionNote>
      </aside>
    </div>
  );
}

export function DictionaryPriorMapScene(_: SceneProps) {
  const [internal, setInternal] = useState(true);
  const [dictionary, setDictionary] = useState(false);
  const sources = Number(internal) + Number(dictionary);

  return (
    <div className="dca-page dca-prior-map-page">
      <section className="dca-prior-stage">
        <div className="dca-prior-head">
          <div><FabricIcon tone={dictionary ? 'green' : 'red'} /><b>当前缺失布纹可以从哪里得到线索？</b></div>
          <span>信息通路</span>
        </div>
        <div className="dca-prior-cloth">
          <FabricSwatch variant={3} />
          <span className="dca-prior-gap" style={{ opacity: sources > 1 ? 0.15 : 0.75 }}>?</span>
          {internal && <span className="dca-prior-internal">Fz + y&lt;i</span>}
          {dictionary && <span className="dca-prior-dictionary">D → F_dict</span>}
        </div>
        <div className="dca-prior-source-grid">
          <button type="button" className={internal ? 'is-green' : 'is-muted'} onClick={() => setInternal((value) => !value)}>
            <b>当前图像内部</b>
            <span>超先验 Fz、已解码切片 y&lt;i</span>
            <small>{internal ? '已接入' : '已关闭'}</small>
          </button>
          <button type="button" className={dictionary ? 'is-green' : 'is-red'} onClick={() => setDictionary((value) => !value)}>
            <b>训练集外部先验</b>
            <span>共享可学习字典 D</span>
            <small>{dictionary ? '已接入' : '未接入'}</small>
          </button>
        </div>
      </section>

      <aside className="dca-prior-explanation">
        <h3>论文新增的是外部信息通路</h3>
        <p>Fz 与 y&lt;i 都来自当前这张图片；字典则是训练后冻结在模型参数里的典型纹理。它不是把训练图片一起传输，而是把训练分布压缩成可查询条目。</p>
        <div className={`dca-prior-status is-${sources > 1 ? 'green' : sources === 1 ? 'orange' : 'red'}`}>
          <span>当前可用信息源</span>
          <b>{sources} / 2</b>
          <small>{sources > 1 ? '当前上下文与训练集先验互补' : sources === 1 ? '只有一种信息源，覆盖仍可能不足' : '无法稳定估计当前纹理'}</small>
        </div>
        <div className="dca-prior-relations">
          <div><b>图像内</b><span>本图空间相关、邻接通道</span></div>
          <div><b>训练集先验</b><span>典型织纹、重复结构、局部模式</span></div>
          <div><b>共享方式</b><span>编码器与解码器都持有一份 D，不额外传码率</span></div>
        </div>
        <SectionNote>“0/1/2 个信息源”是概念开关，不是论文报告的定量指标。</SectionNote>
      </aside>
    </div>
  );
}

const tutorialQueries = [
  { name: '细密斜纹', q: [0.88, 0.25], variant: 1 },
  { name: '宽格纹', q: [0.35, 0.9], variant: 3 },
  { name: '交界接缝', q: [0.72, 0.68], variant: 5 },
];

const tutorialKeys = [
  [0.9, 0.2],
  [0.25, 0.92],
  [0.75, 0.7],
  [0.45, 0.48],
];

const tutorialSteps = [
  { title: '生成 Q/K/V', copy: '局部多尺度特征生成查询 Q；字典 D 生成键 K 和值 V。' },
  { title: '计算相似度', copy: '查询与每个字典键做点积，得到当前纹理对各条目的匹配分数。' },
  { title: 'Softmax 归一化', copy: '沿字典条目 N 做 Softmax，把分数变成总和为 1 的权重。' },
  { title: '加权字典值', copy: '用权重对 V 加权求和，得到 F_dict。' },
  { title: '进入熵模型', copy: 'F_dict 与 Fz、y<i 一起估计 μ、σ，并进入残差预测。' },
];

export function FormulaWalkthroughScene(_: SceneProps) {
  const [queryIndex, setQueryIndex] = useState(0);
  const [step, setStep] = useState(0);
  const query = tutorialQueries[queryIndex];
  const scores = tutorialKeys.map((key) => query.q[0] * key[0] + query.q[1] * key[1]);
  const weights = softmax(scores);
  const best = weights.indexOf(Math.max(...weights));

  return (
    <div className="dca-page dca-formula-page">
      <section className="dca-formula-stage">
        <div className="dca-formula-toolbar">
          <div className="dca-formula-tabs">
            {tutorialQueries.map((item, index) => (
              <TinyTab key={item.name} active={index === queryIndex} onClick={() => { setQueryIndex(index); setStep(0); }}>{item.name}</TinyTab>
            ))}
          </div>
          <span>步骤 {step + 1} / {tutorialSteps.length}</span>
        </div>
        <div className="dca-formula-query">
          <FabricSwatch variant={query.variant} />
          <div>
            <span>当前查询纹理</span>
            <b>{query.name}</b>
            <small>Q = [{query.q[0].toFixed(2)}, {query.q[1].toFixed(2)}]</small>
          </div>
        </div>
        <div className="dca-formula-lines">
          <div className={step === 0 ? 'is-active' : step > 0 ? 'is-done' : ''}>
            <span>1</span>
            <code>
              <SymbolHint meaning="Q：由当前纹理特征生成的查询向量。">Q</SymbolHint>
              {' = X_ms W^Q, '}
              <SymbolHint meaning="K/V：由可学习字典分别生成的键和值。">K, V</SymbolHint>
              {' = D W^K, D'}
            </code>
          </div>
          <div className={step === 1 ? 'is-active' : step > 1 ? 'is-done' : ''}>
            <span>2</span>
            <code>
              <SymbolHint meaning="s：查询向量与每个字典键的点积相似度。">s = Q Kᵀ</SymbolHint>
              {' = ['}{scores.map((score) => score.toFixed(2)).join(', ')}{']'}
            </code>
          </div>
          <div className={step === 2 ? 'is-active' : step > 2 ? 'is-done' : ''}>
            <span>3</span>
            <code>
              <SymbolHint meaning="A：字典条目的 Softmax 权重。">A = SoftMax(s / τ)</SymbolHint>
              {' = ['}{weights.map((weight) => `${fmt(weight * 100, 0)}%`).join(', ')}{']'}
            </code>
          </div>
          <div className={step === 3 ? 'is-active' : step > 3 ? 'is-done' : ''}>
            <span>4</span>
            <code>
              <SymbolHint meaning="F_dict：当前纹理对各字典条目值进行加权后的特征。">F_dict = A V</SymbolHint>
              {' → 最相近条目 '}{best + 1}
            </code>
          </div>
          <div className={step === 4 ? 'is-active' : step > 4 ? 'is-done' : ''}>
            <span>5</span>
            <code>
              <SymbolHint meaning="μ、σ：当前切片高斯分布的均值和标准差。">μ, σ</SymbolHint>
              {' = f_E(Fz, y<i, F_dict); '}
              <SymbolHint meaning="r_i：量化残差预测。">r_i</SymbolHint>
              {' = f_LRP(...)'}
            </code>
          </div>
        </div>
      </section>

      <aside className="dca-formula-explain">
        <h3>{tutorialSteps[step].title}</h3>
        <p>{tutorialSteps[step].copy}</p>
        <div className="dca-weight-mini-list">
          {weights.map((weight, index) => (
            <div key={index} className={index === best ? 'is-best' : ''}>
              <span>条目 {index + 1}</span>
              <i><b style={{ width: `${Math.max(3, weight * 100)}%` }} /></i>
              <strong>{fmt(weight * 100, 0)}%</strong>
            </div>
          ))}
        </div>
        <div className="dca-formula-nav">
          <button type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>上一步</button>
          <button type="button" disabled={step === tutorialSteps.length - 1} onClick={() => setStep((value) => Math.min(tutorialSteps.length - 1, value + 1))}>下一步</button>
        </div>
        <MetricPill label="当前最相近条目" value={`字典 ${best + 1}`} tone="green" />
        <SectionNote>数值来自四条目教学示例；论文完整模型使用 128×640 字典，真实 Q/K 维度更高。</SectionNote>
      </aside>
    </div>
  );
}
