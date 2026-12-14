import React, { useState } from 'react';
import {
  clamp,
  FabricIcon,
  FabricSwatch,
  fmt,
  MetricPill,
  SectionNote,
  TinyTab,
} from './dcaScenesShared';

type SceneProps = { moduleId?: string };

const ablations = [
  { name: 'baseline', bd: -4.2, latency: 143, note: '没有 DCA，也没有 MSFA' },
  { name: '+ DCA', bd: -7.28, latency: 153, note: '字典跨注意力加入熵模型' },
  { name: '+ MSFA', bd: -8.5, latency: 160, note: '多尺度聚合进一步改善查询' },
];

export function ModuleAblationScene(_: SceneProps) {
  const [selected, setSelected] = useState(2);
  const current = ablations[selected];
  const max = 8.5;

  return (
    <div className="dca-page dca-ablation-page">
      <section className="dca-ablation-chart">
        <div className="dca-chart-title">
          <div><FabricIcon tone="green" /><b>Kodak · 小模型消融</b></div>
          <span>BD-rate 越低越好</span>
        </div>
        <div className="dca-ablation-rows">
          {ablations.map((item, index) => (
            <button type="button" key={item.name} className={selected === index ? 'is-selected' : ''} onClick={() => setSelected(index)}>
              <span>{item.name}</span>
              <i><b style={{ width: `${(Math.abs(item.bd) / max) * 100}%` }} /></i>
              <strong>{fmt(item.bd, 2)}%</strong>
            </button>
          ))}
        </div>
        <div className="dca-latency-track">
          {ablations.map((item, index) => (
            <div key={item.name} className={selected === index ? 'is-selected' : ''}>
              <span>{item.latency} ms</span>
              <i style={{ height: `${item.latency - 120}px` }} />
              <b>{item.name}</b>
            </div>
          ))}
        </div>
      </section>

      <aside className="dca-ablation-readout">
        <h3>{current.name}</h3>
        <p>{current.note}</p>
        <MetricPill label="BD-rate" value={`${fmt(current.bd, 2)}%`} tone={selected === 2 ? 'green' : 'blue'} />
        <MetricPill label="Kodak 延迟" value={`${current.latency} ms`} tone={selected === 0 ? 'neutral' : 'orange'} />
        {selected > 0 && (
          <div className="dca-gain-box">
            <span>相对前一步</span>
            <b>{fmt(ablations[selected].bd - ablations[selected - 1].bd, 2)} 个百分点</b>
            <small>BD-rate 变得更低</small>
          </div>
        )}
        <div className={`dca-feedback ${selected === 2 ? 'is-green' : 'is-blue'}`} aria-live="polite">
          {selected === 0
            ? '基线主要依赖已有的内部上下文。'
            : selected === 1
              ? 'DCA 证明共享字典查询本身能够改善码率，代价是约 10 ms 延迟。'
              : 'MSFA 进一步改善查询质量；两项增益不能混为一谈。'}
        </div>
        <SectionNote>表 2 使用 T=(0,0,4) 的小模型，数值不能当成完整模型性能。</SectionNote>
      </aside>
    </div>
  );
}

const dictionarySizes = [
  { n: 0, bd: -4.2, latency: 143 },
  { n: 64, bd: -6.84, latency: 153 },
  { n: 128, bd: -7.28, latency: 153 },
  { n: 192, bd: -7.26, latency: 154 },
  { n: 256, bd: -6.92, latency: 154 },
];

export function DictionarySizeTokenScene(_: SceneProps) {
  const [index, setIndex] = useState(2);
  const [mode, setMode] = useState<'dictionary' | 'token'>('dictionary');
  const item = dictionarySizes[index];
  const points = dictionarySizes.map((entry, pointIndex) => ({
    ...entry,
    x: 55 + pointIndex * 98,
    y: 275 - ((entry.bd + 4.0) / 4.7) * 205,
  }));
  const path = points.map((point, pointIndex) => `${pointIndex ? 'L' : 'M'}${point.x} ${point.y}`).join(' ');

  return (
    <div className="dca-page dca-dictionary-size-page">
      <section className="dca-size-chart-panel">
        <div className="dca-mode-switch">
          <TinyTab active={mode === 'dictionary'} onClick={() => setMode('dictionary')}>共享字典</TinyTab>
          <TinyTab active={mode === 'token'} onClick={() => setMode('token')}>全局 token</TinyTab>
        </div>
        {mode === 'dictionary' ? (
          <>
            <svg viewBox="0 0 520 320" className="dca-size-chart" role="img" aria-label="字典条目数量消融">
              <path d="M50 280 H485 M50 60 V280" fill="none" stroke="#d7deea" strokeWidth="2" />
              <path d={path} fill="none" stroke="#27446e" strokeWidth="5" strokeLinecap="round" />
              {points.map((point, pointIndex) => (
                <g key={point.n} onClick={() => setIndex(pointIndex)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setIndex(pointIndex); }}>
                  <circle cx={point.x} cy={point.y} r={index === pointIndex ? 15 : 9} fill={pointIndex === 2 ? '#228d5c' : index === pointIndex ? '#f07e47' : '#27446e'} stroke="#fff" strokeWidth="4" />
                  <text x={point.x} y="312" textAnchor="middle" fontSize="18" fill="#52627a">{point.n || '无'}</text>
                  <text x={point.x} y={point.y - 22} textAnchor="middle" fontSize="16" fill="#52627a">{fmt(point.bd, 1)}%</text>
                </g>
              ))}
            </svg>
            <div className="dca-dictionary-fan">
              {dictionarySizes.slice(1).map((entry) => (
                <button type="button" key={entry.n} className={entry.n === item.n ? 'is-selected' : ''} onClick={() => setIndex(dictionarySizes.indexOf(entry))}>
                  <span>{entry.n}</span>
                  <small>条目</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="dca-token-comparison">
            <div className="dca-token-bank">
              {Array.from({ length: 8 }, (_, tokenIndex) => <FabricSwatch key={tokenIndex} variant={(tokenIndex % 6) + 1} />)}
              <span>每张图产生 8 个全局 token</span>
            </div>
            <div className="dca-token-bars">
              <div><span>DCA · 128 条目</span><i><b style={{ width: '100%' }} /></i><strong>-7.28%</strong><small>153 ms</small></div>
              <div><span>Global token · 8 个</span><i><b style={{ width: '90.5%' }} /></i><strong>-6.59%</strong><small>152 ms</small></div>
            </div>
          </div>
        )}
      </section>

      <aside className="dca-size-readout">
        <h3>{mode === 'dictionary' ? '共享字典容量' : '全局 token 对照'}</h3>
        {mode === 'dictionary' ? (
          <>
            <MetricPill label="条目数 N" value={item.n ? String(item.n) : '无字典'} tone={item.n === 128 ? 'green' : 'blue'} />
            <MetricPill label="BD-rate" value={`${fmt(item.bd, 2)}%`} tone={item.n === 128 ? 'green' : 'blue'} />
            <MetricPill label="延迟" value={`${item.latency} ms`} tone="orange" />
            <p>64 条目已明显优于基线，128 达到最好；192 和 256 没有继续改善。</p>
          </>
        ) : (
          <>
            <MetricPill label="DCA" value="-7.28% / 153 ms" tone="green" />
            <MetricPill label="Global token" value="-6.59% / 152 ms" tone="blue" />
            <p>全局 token 更少且需要按图传输；共享字典容量大，但作为模型参数不需要额外码率。</p>
          </>
        )}
        <div className="dca-feedback is-green" aria-live="polite">
          {mode === 'dictionary'
            ? item.n === 128
              ? '当前就是论文消融中的最好点，增加容量不会自动换来更低 BD-rate。'
              : '该配置说明容量收益存在边界，128 附近的消融曲线最值得关注。'
            : '在几乎相同的延迟下，论文报告 DCA 的 BD-rate 更低。'}
        </div>
        <SectionNote>消融使用小模型与 Kodak；global token 采用同一 baseline 适配，不是主表完整模型。</SectionNote>
      </aside>
    </div>
  );
}

const speedModels = [
  { name: 'Ours', latency: 193, enc: '93', dec: '100', params: '119.2M', bd: -17, color: '#228d5c' },
  { name: 'MLIC++', latency: 772, enc: '362', dec: '410', params: '116.5M', bd: -15.1, color: '#27446e' },
  { name: 'CCA', latency: 223, enc: '122', dec: '101', params: '64.9M', bd: -13.7, color: '#7c3aed' },
  { name: 'TCM', latency: 293, enc: '142', dec: '151', params: '75.9M', bd: -11.8, color: '#f07e47' },
  { name: 'WeConvene', latency: 545, enc: '275', dec: '271', params: '105.5M', bd: -8.5, color: '#c43f52' },
  { name: 'ELIC', latency: 210, enc: '91', dec: '119', params: '41.9M', bd: -7.1, color: '#76906a' },
  { name: 'WACNN', latency: 193, enc: '80', dec: '113', params: '75.0M', bd: -4.8, color: '#9a6a42' },
  { name: 'STF', latency: 233, enc: '102', dec: '131', params: '99.8M', bd: -4.3, color: '#68778f' },
];

export function RateSpeedScene(_: SceneProps) {
  const [selected, setSelected] = useState(0);
  const current = speedModels[selected];
  const x = (latency: number) => 58 + (latency / 820) * 770;
  const y = (bd: number) => 292 - ((bd + 18) / 18) * 220;

  return (
    <div className="dca-page dca-rate-speed-page">
      <section className="dca-scatter-panel">
        <div className="dca-chart-title">
          <div><FabricIcon /><b>Kodak 码率—速度对比</b></div>
          <span>左上方更好</span>
        </div>
        <svg viewBox="0 0 900 360" className="dca-scatter" role="img" aria-label="不同方法在 Kodak 上的延迟和 BD-rate 散点图">
          <path d="M58 310 H850 M58 42 V310" fill="none" stroke="#d7deea" strokeWidth="2" />
          {[0, 200, 400, 600, 800].map((tick) => (
            <g key={tick}>
              <line x1={x(tick)} x2={x(tick)} y1="42" y2="310" stroke="#edf1f5" />
              <text x={x(tick)} y="342" textAnchor="middle" fontSize="17" fill="#68778f">{tick}</text>
            </g>
          ))}
          {[-18, -15, -12, -9, -6, -3, 0].map((tick) => (
            <g key={tick}>
              <line x1="58" x2="850" y1={y(tick)} y2={y(tick)} stroke="#edf1f5" />
              <text x="8" y={y(tick) + 6} fontSize="16" fill="#68778f">{tick}</text>
            </g>
          ))}
          <text x="450" y="356" textAnchor="middle" fontSize="18" fill="#42536b">总延迟 (ms)</text>
          <text x="18" y="28" fontSize="18" fill="#42536b">BD-rate (%)</text>
          {speedModels.map((model, index) => (
            <g
              key={model.name}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelected(index); }}
            >
              <circle cx={x(model.latency)} cy={y(model.bd)} r={selected === index ? 16 : 10} fill={model.color} stroke="#fff" strokeWidth="4" />
              <text x={x(model.latency) + 13} y={y(model.bd) - 12} fontSize={selected === index ? 20 : 16} fontWeight={selected === index ? 800 : 600} fill="#21324a">{model.name}</text>
            </g>
          ))}
        </svg>
      </section>

      <aside className="dca-speed-readout">
        <h3>{current.name}</h3>
        <MetricPill label="BD-rate / VVC" value={`${fmt(current.bd, 1)}%`} tone={current.name === 'Ours' ? 'green' : 'blue'} />
        <MetricPill label="Kodak 总延迟" value={`${current.latency} ms`} tone={current.latency > 500 ? 'red' : 'orange'} />
        <p>
          {current.name === 'Ours'
            ? '论文报告更强的 BD-rate 和明显低于 MLIC++ 的延迟。'
            : current.name === 'MLIC++'
              ? '码率强，但 772 ms 延迟约为 DCAE 的四倍。'
              : '选择其他散点继续比较；坐标保持论文表中的同一协议。'}
        </p>
        <div className="dca-facts-strip">
          <span>{current.params} 参数</span>
          <span>Enc {current.enc} ms</span>
          <span>Dec {current.dec} ms</span>
        </div>
        <p className="dca-metric-definition">
          BD-rate 以 VVC VTM-12.1 为 0% 锚点：负值表示在相近质量下平均码率更低，数值越小越好。
        </p>
        <SectionNote>延迟和 GFLOPs 按 Kodak 条件计算；更换硬件后数值不能直接照搬。</SectionNote>
      </aside>
    </div>
  );
}

const transferData = [
  { base: 'ELIC', before: -2.62, after: -6.37, combined: -9.66 },
  { base: 'TCM', before: -7.8, after: -10.21 },
  { base: 'FTIC', before: -6.52, after: -9.71 },
];

export function PlugAndPlayScene(_: SceneProps) {
  const [selected, setSelected] = useState(0);
  const item = transferData[selected];
  const gain = item.after - item.before;

  return (
    <div className="dca-page dca-transfer-page">
      <section className="dca-transfer-stage">
        <div className="dca-backbone-tabs">
          {transferData.map((entry, index) => (
            <button type="button" key={entry.base} className={selected === index ? 'is-selected' : ''} onClick={() => setSelected(index)}>{entry.base}</button>
          ))}
        </div>
        <div className="dca-transfer-flow">
          <div className="dca-autoencoder">
            <FabricSwatch variant={selected + 1} label={`${item.base} 自编码器`} />
            <span>保留骨干</span>
          </div>
          <div className="dca-transfer-arrow">→</div>
          <div className="dca-entropy-swap">
            <span>熵模型替换</span>
            <b>DCAE</b>
            <small>共享字典 + 跨注意力</small>
          </div>
        </div>
        <div className="dca-transfer-bars">
          <div>
            <span>原熵模型</span>
            <i><b style={{ width: `${Math.abs(item.before) * 8}%` }} /></i>
            <strong>{fmt(item.before, 2)}%</strong>
          </div>
          <div className="is-after">
            <span>替换为 DCAE</span>
            <i><b style={{ width: `${Math.abs(item.after) * 8}%` }} /></i>
            <strong>{fmt(item.after, 2)}%</strong>
          </div>
          {item.combined !== undefined && (
            <div className="is-combined">
              <span>ELIC + ours</span>
              <i><b style={{ width: `${Math.abs(item.combined) * 8}%` }} /></i>
              <strong>{fmt(item.combined, 2)}%</strong>
            </div>
          )}
        </div>
      </section>

      <aside className="dca-transfer-readout">
        <h3>{item.base} 的替换实验</h3>
        <div className="dca-gain-large">−{fmt(Math.abs(gain), 2)}<small> 个百分点</small></div>
        <p>BD-rate 从 {fmt(item.before, 2)}% 改善到 {fmt(item.after, 2)}%，说明 DCAE 可以作为其他骨干的熵模型替换件。</p>
        <div className="dca-feedback is-green" aria-live="polite">
          但这组补充实验采用不同重训设置，不能和表 1 的完整模型数值直接横向比较。
        </div>
        <SectionNote>补充材料第 11 页表 6；BD-rate 越低越好。</SectionNote>
      </aside>
    </div>
  );
}

const attentionRegions = [
  { name: '斜纹布边', variant: 1, scores: [0.9, 0.22, 0.16, 0.42] },
  { name: '宽格纹', variant: 3, scores: [0.18, 0.88, 0.2, 0.24] },
  { name: '接缝', variant: 5, scores: [0.2, 0.28, 0.91, 0.5] },
  { name: '交叉织纹', variant: 6, scores: [0.45, 0.2, 0.48, 0.89] },
];

export function AttentionMapScene(_: SceneProps) {
  const [entryIndex, setEntryIndex] = useState(1);
  const [regionIndex, setRegionIndex] = useState(0);
  const selectedRegion = attentionRegions[regionIndex];
  const score = selectedRegion.scores[entryIndex];

  return (
    <div className="dca-page dca-attention-map-page">
      <section className="dca-attention-visual">
        <div className="dca-attention-toolbar">
          <div><FabricIcon /><b>同一字典条目的注意力图</b></div>
          <span>示意</span>
        </div>
        <div className="dca-attention-entry-tabs">
          {[0, 1, 2, 3].map((index) => (
            <button type="button" key={index} className={entryIndex === index ? 'is-selected' : ''} onClick={() => setEntryIndex(index)}>条目 {index + 1}</button>
          ))}
        </div>
        <div className="dca-fabric-map-grid">
          {attentionRegions.map((region, index) => (
            <button type="button" key={region.name} className={regionIndex === index ? 'is-selected' : ''} onClick={() => setRegionIndex(index)}>
              <FabricSwatch variant={region.variant} />
              <div className="dca-map-overlay" aria-hidden="true">
                {Array.from({ length: 16 }, (_, cell) => {
                  const row = Math.floor(cell / 4);
                  const col = cell % 4;
                  const center = 1 - (Math.abs(row - 1.5) + Math.abs(col - 1.5)) / 3;
                  const alpha = clamp(region.scores[entryIndex] * center, 0.06, 0.9);
                  return <i key={cell} style={{ opacity: alpha }} />;
                })}
              </div>
              <span>{region.name}</span>
              <b>{fmt(region.scores[entryIndex] * 100, 0)}</b>
            </button>
          ))}
        </div>
        <div className={`dca-feedback ${score > 0.75 ? 'is-green' : score > 0.4 ? 'is-blue' : 'is-orange'}`} aria-live="polite">
          {score > 0.75
            ? `条目 ${entryIndex + 1} 与“${selectedRegion.name}”的局部纹理更一致。`
            : score > 0.4
              ? `条目 ${entryIndex + 1} 只部分呼应“${selectedRegion.name}”。`
              : `条目 ${entryIndex + 1} 与当前区域的结构对应较弱。`}
        </div>
      </section>

      <aside className="dca-attention-interpretation">
        <h3>相关性是线索，不是因果证明</h3>
        <p>论文图 8 观察到：相似局部结构倾向于使用同一个字典条目。它能支持“模式复用”的解释，但不能替代模块消融。</p>
        <div className="dca-evidence-stack">
          <div className="is-green"><b>定性支持</b><span>热区与布纹位置一致</span></div>
          <div className="is-blue"><b>定量支持</b><span>DCA 消融改善 BD-rate</span></div>
          <div className="is-red"><b>仍未证明</b><span>单个条目对所有纹理存在唯一因果作用</span></div>
        </div>
        <SectionNote>界面热图是合成示意，不复制或伪造论文像素级注意力数值。</SectionNote>
      </aside>
    </div>
  );
}

export function DomainBoundaryScene(_: SceneProps) {
  const [shift, setShift] = useState(20);
  const relevance = clamp(96 - shift * 0.78, 12, 96);
  const risk = shift < 35 ? '低' : shift < 70 ? '中' : '高';
  const tone = shift < 35 ? 'green' : shift < 70 ? 'orange' : 'red';

  return (
    <div className="dca-page dca-domain-page">
      <section className="dca-domain-stage">
        <div className="dca-domain-head">
          <div><FabricIcon tone={shift < 35 ? 'green' : shift < 70 ? 'blue' : 'red'} /><b>布样库与当前纹理的分布距离</b></div>
          <span>诊断示意</span>
        </div>
        <div className="dca-domain-scale">
          <span>自然图像接近训练分布</span>
          <i><b style={{ left: `${clamp(shift, 4, 96)}%` }} /></i>
          <span>强域偏移</span>
        </div>
        <div className="dca-domain-panels">
          <div>
            <FabricSwatch variant={2} label="训练分布中的纹理" />
            <span>典型布样</span>
          </div>
          <div className="dca-domain-arrow">→</div>
          <div>
            <FabricSwatch variant={shift < 55 ? 4 : 6} label={shift < 55 ? '相近纹理' : '陌生纹理'} />
            <span>{shift < 35 ? '查询仍稳定' : shift < 70 ? '匹配开始模糊' : '共享先验可能失效'}</span>
          </div>
        </div>
        <label className="dca-slider">
          <span>域偏移程度 <b>{shift}%</b></span>
          <input type="range" min="0" max="100" step="1" value={shift} onChange={(event) => setShift(Number(event.target.value))} />
        </label>
      </section>

      <aside className="dca-domain-checklist">
        <h3>字典先验的相关性：{fmt(relevance, 0)}% <small>示意</small></h3>
        <MetricPill label="部署风险" value={risk} tone={tone} />
        <div className={`dca-domain-warning is-${tone}`}>
          {shift < 35
            ? '论文的自然图像证据与当前场景较接近，但仍应在目标验证集重新测 BD-rate。'
            : shift < 70
              ? '纹理统计发生变化，建议先做少量目标域标注和留出域实验。'
              : '不能把 OpenImages 上学到的字典直接视为通用先验；必须重新验证甚至微调。'}
        </div>
        <div className="dca-check-list">
          <label><input type="checkbox" checked readOnly /> 目标域 BD-rate 与延迟</label>
          <label><input type="checkbox" checked={shift < 70} readOnly /> 字典匹配稳定性</label>
          <label><input type="checkbox" checked={shift < 35} readOnly /> 同硬件端到端测试</label>
          <label><input type="checkbox" checked={shift < 20} readOnly /> 跨传感器/跨采集条件</label>
        </div>
        <SectionNote>相关性和风险条是设计诊断，不是论文实测指标；论文未报告这些未知域实验。</SectionNote>
      </aside>
    </div>
  );
}

const useCases = [
  { name: '服务器压缩', base: 88, memoryPenalty: 0.08, latencyPenalty: 0.16 },
  { name: '边缘上传', base: 68, memoryPenalty: 0.2, latencyPenalty: 0.24 },
  { name: '手机解码', base: 46, memoryPenalty: 0.34, latencyPenalty: 0.28 },
];

export function DeploymentDecisionScene(_: SceneProps) {
  const [useCase, setUseCase] = useState(0);
  const [qualityPriority, setQualityPriority] = useState(66);
  const current = useCases[useCase];
  const fit = clamp(
    current.base + (qualityPriority - 50) * 0.22 - current.memoryPenalty * 28 - current.latencyPenalty * 18,
    8,
    96,
  );
  const recommendation = fit > 72 ? '优先验证' : fit > 50 ? '有条件尝试' : '暂不建议直接部署';

  return (
    <div className="dca-page dca-deployment-page">
      <section className="dca-deployment-stage">
        <div className="dca-deployment-tabs">
          {useCases.map((item, index) => (
            <button type="button" key={item.name} className={useCase === index ? 'is-selected' : ''} onClick={() => setUseCase(index)}>
              {item.name}
            </button>
          ))}
        </div>
        <div className="dca-deployment-scene">
          <div className={`dca-device is-${useCase}`}>
            <span>{useCase === 0 ? 'SERVER' : useCase === 1 ? 'EDGE' : 'PHONE'}</span>
            <i />
          </div>
          <div className="dca-deployment-data">
            <MetricPill label="参数量" value="119.2M" tone="orange" />
            <MetricPill label="Kodak 延迟" value="193 ms" tone="blue" />
            <MetricPill label="BD-rate" value="−17.0 / −21.1 / −19.7%" tone="green" />
          </div>
          <div className="dca-deployment-risks">
            <span>仍需确认</span>
            <b>{useCase === 0 ? '吞吐与显存' : useCase === 1 ? '上传端算力与功耗' : '端侧内存、热量与电池'}</b>
            <b>未知域目标集</b>
          </div>
        </div>
        <label className="dca-slider">
          <span>码率/质量优先级 <b>{qualityPriority}%</b></span>
          <input type="range" min="0" max="100" step="1" value={qualityPriority} onChange={(event) => setQualityPriority(Number(event.target.value))} />
        </label>
      </section>

      <aside className="dca-decision-readout">
        <h3>{current.name}</h3>
        <div className={`dca-fit-gauge ${fit > 72 ? 'is-green' : fit > 50 ? 'is-orange' : 'is-red'}`}>
          <span>部署适配启发式</span>
          <b>{fmt(fit, 0)} / 100</b>
          <i><b style={{ width: `${fit}%` }} /></i>
        </div>
        <div className={`dca-decision-answer is-${fit > 72 ? 'green' : fit > 50 ? 'orange' : 'red'}`}>{recommendation}</div>
        <p>
          {useCase === 0
            ? '公开结果显示 DCAE 更适合可以承担 119.2M 参数与 GPU 推理、同时追求低码率的服务端场景。'
            : useCase === 1
              ? '边缘上传需要先证明端侧编码速度、功耗和内存，而不是只看 BD-rate。'
              : '论文没有给出手机端延迟或内存实验，不能因为 193 ms 的 GPU 结果就直接下结论。'}
        </p>
        <SectionNote>分数由明示的部署启发式计算，不是论文指标；真实决策必须使用目标设备、目标域和端到端吞吐测试。</SectionNote>
      </aside>
    </div>
  );
}
