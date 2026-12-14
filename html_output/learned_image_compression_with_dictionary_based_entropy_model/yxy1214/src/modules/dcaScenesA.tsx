import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { useCoverPlayback } from '../components/CoverPlayback';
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

export function DcaCoverScene({ moduleId }: SceneProps) {
  const { progress, playing } = useCoverPlayback();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = reduced && !playing ? 1 : clamp(progress, 0, 1);
  const planned = moduleId === 'newMethod';
  const filled = planned ? clamp((t - 0.18) / 0.62, 0, 1) : 0;

  return (
    <div className={`dca-cover-scene ${planned ? 'is-new' : 'is-old'}`}>
      <div className="dca-cover-table">
        <div className="dca-cover-cloth">
          <span className="dca-cover-hole" style={{ opacity: 1 - filled * 0.86 }}>
            {planned ? '? ' : '缺纹'}
          </span>
          <span className="dca-cover-repair" style={{ opacity: filled }} />
        </div>
        <div className="dca-cover-thread t1" />
        <div className="dca-cover-thread t2" />
        <div className="dca-cover-thread t3" />
      </div>

      {planned ? (
        <div className="dca-cover-library" aria-label="共享布样库提供纹理匹配">
          {[1, 2, 3, 4].map((variant, index) => (
            <div
              className={`dca-cover-swatch s${index}`}
              key={variant}
              style={{
                opacity: clamp(t * 2.2 - index * 0.22, 0, 1),
              }}
            >
              <FabricSwatch variant={variant} />
            </div>
          ))}
          <span className="dca-cover-match" style={{ opacity: clamp((t - 0.45) * 2.4, 0, 1) }}>
            条目 86 · 匹配
          </span>
        </div>
      ) : (
        <div className="dca-cover-gap" aria-label="只有邻接布纹，缺口仍未确定">
          <span>局部线索</span>
          <strong>?</strong>
          <small>外部先验未查询</small>
        </div>
      )}

      <div className={`dca-cover-result ${planned && t > 0.75 ? 'is-success' : ''}`}>
        {t < 0.2
          ? '开始修复'
          : planned
            ? filled > 0.75
              ? '相似布样补足纹理，当前切片更可预测'
              : '局部纹理正在匹配共享布样'
            : '邻接布纹只能解释边缘，缺口仍不确定'}
      </div>
    </div>
  );
}

const symbolNames = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];

export function RateLengthScene(_: SceneProps) {
  const [concentration, setConcentration] = useState(0.55);
  const [selected, setSelected] = useState(3);
  const raw = symbolNames.map((_, index) => {
    const distance = Math.abs(index - 3.5);
    return Math.exp(-distance * distance * (1.6 - concentration * 1.15));
  });
  const total = raw.reduce((sum, value) => sum + value, 0);
  const probabilities = raw.map((value) => value / total);
  const bits = -Math.log2(Math.max(probabilities[selected], 1e-6));
  const entropy = -probabilities.reduce(
    (sum, probability) => sum + probability * Math.log2(Math.max(probability, 1e-8)),
    0,
  );
  const tone = bits < 2.5 ? 'green' : bits > 4.3 ? 'red' : 'blue';

  return (
    <div className="dca-page dca-rate-page">
      <section className="dca-lead-panel">
        <div className="dca-kicker"><FabricIcon /> 潜变量分布</div>
        <h3>常见符号概率高，写入位数就少</h3>
        <p>
          熵模型给每个量化符号估计概率。实际码长约为
          <strong> −log₂ p </strong>，概率模型越接近真实分布，平均编码越短。
        </p>
        <div className="dca-emphasis-formula">
          <SymbolHint meaning="p(s)：当前量化潜变量符号在熵模型中的概率。">p(s)</SymbolHint>
          <span>↑</span>
          <SymbolHint meaning="编码该符号所需信息量；概率越高，位数越少。">−log₂ p(s)</SymbolHint>
          <span>↓</span>
        </div>
        <SectionNote>这是八符号教学示意，不是论文的实际潜变量通道数。</SectionNote>
      </section>

      <section className="dca-bars-panel">
        <div className="dca-bars-head">
          <span>选择一个符号</span>
          <b className={`is-${tone}`}>{fmt(bits, 2)} bit</b>
        </div>
        <div className="dca-prob-bars" role="group" aria-label="八符号概率分布">
          {probabilities.map((probability, index) => (
            <button
              type="button"
              key={symbolNames[index]}
              className={`dca-prob-bar ${selected === index ? 'is-selected' : ''}`}
              onClick={() => setSelected(index)}
              aria-label={`选择符号 ${index}，概率 ${fmt(probability * 100, 1)}%`}
            >
              <span style={{ height: `${Math.max(12, probability * 330)}px` }} />
              <b>{symbolNames[index]}</b>
              <small>{fmt(probability * 100, 0)}%</small>
            </button>
          ))}
        </div>
        <label className="dca-slider">
          <span>分布集中度 <b>{fmt(concentration * 100, 0)}%</b></span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={concentration}
            onChange={(event) => setConcentration(Number(event.target.value))}
          />
        </label>
      </section>

      <aside className="dca-readout-panel">
        <MetricPill label="当前符号码长" value={`${fmt(bits, 2)} bit`} tone={tone} />
        <MetricPill label="分布熵" value={`${fmt(entropy, 2)} bit`} tone="blue" />
        <div className={`dca-feedback is-${tone}`} aria-live="polite">
          {bits < 2.5
            ? '当前符号很常见，分布已把码长压低。'
            : bits > 4.3
              ? '当前符号落在低概率区，分布失配会付出更高码长。'
              : '概率与码长处于中间范围，继续移动符号或改变集中度。'}
        </div>
        <div className="dca-ratio-row">
          <span>失真</span>
          <b>D(x, x̂)</b>
          <span>码率</span>
          <b>R(ŷ)+R(ẑ)</b>
        </div>
      </aside>
    </div>
  );
}

export function ContextLimitScene(_: SceneProps) {
  const [context, setContext] = useState(2);
  const [dictionary, setDictionary] = useState(false);
  const coverage = 22 + context * 11 + (dictionary ? 28 : 0);

  return (
    <div className="dca-page dca-context-page">
      <section className="dca-context-scene">
        <div className="dca-context-head">
          <span>修补中的布片</span>
          <b>{coverage}% 纹理覆盖</b>
        </div>
        <div className="dca-context-cloth">
          <span className="dca-context-decoded" style={{ width: `${18 + context * 10}%` }} />
          <span className="dca-context-neighbor" />
          <span className="dca-context-gap" style={{ opacity: dictionary ? 0.24 : 0.82 }} />
          {dictionary && <span className="dca-context-match">共享布样</span>}
        </div>
        <div className="dca-context-sources">
          <div className="is-blue"><FabricIcon tone="blue" /><b>F_z</b><small>超先验</small></div>
          <div className="is-green"><FabricIcon tone="green" /><b>y&lt;i</b><small>已解码切片</small></div>
          <div className={dictionary ? 'is-green' : 'is-red'}><FabricIcon tone={dictionary ? 'green' : 'red'} /><b>F_dict</b><small>训练集字典</small></div>
        </div>
      </section>

      <aside className="dca-control-panel">
        <h3>内部线索与外部先验</h3>
        <p>超先验和邻接切片来自当前图像；字典则保存训练集中反复出现的纹理结构。</p>
        <label className="dca-slider">
          <span>已解码切片 <b>{context} / 4</b></span>
          <input type="range" min="1" max="4" step="1" value={context} onChange={(event) => setContext(Number(event.target.value))} />
        </label>
        <button type="button" className={`dca-action-button ${dictionary ? 'is-active' : ''}`} onClick={() => setDictionary((value) => !value)}>
          {dictionary ? '关闭共享布样库' : '打开共享布样库'}
        </button>
        <div className={`dca-feedback ${coverage > 70 ? 'is-green' : coverage > 50 ? 'is-blue' : 'is-red'}`} aria-live="polite">
          {dictionary
            ? '字典补上了当前切片之外的纹理来源；它不随这张图传输。'
            : context === 4
              ? '邻接上下文很多，但仍没有显式查询训练集纹理先验。'
              : '可用邻接切片有限，缺口会直接增加概率估计的不确定性。'}
        </div>
        <SectionNote>“覆盖百分比”是教学示意，不是论文报告的熵值或像素覆盖率。</SectionNote>
      </aside>
    </div>
  );
}

const regions = [
  { name: '细条纹', variant: 1 },
  { name: '粗格纹', variant: 3 },
  { name: '斜纹', variant: 5 },
  { name: '接缝', variant: 4 },
];

export function DcaOverviewScene(_: SceneProps) {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState(0);

  return (
    <div className="dca-page dca-overview-page">
      <section className="dca-overview-board">
        <div className="dca-overview-query">
          <FabricSwatch variant={regions[region].variant} label={regions[region].name} />
          <span className={open ? 'is-green' : 'is-red'}>{open ? '当前纹理可查询' : '仅有局部纹理'}</span>
        </div>
        <div className="dca-overview-flow">
          <div className="dca-flow-node is-blue"><b>MSFA</b><small>多尺度纹理</small></div>
          <span>→</span>
          <div className={`dca-flow-node ${open ? 'is-green' : 'is-muted'}`}><b>DCA</b><small>查询字典</small></div>
          <span>→</span>
          <div className={`dca-flow-node ${open ? 'is-green' : 'is-muted'}`}><b>F_dict</b><small>{open ? '非零特征' : '未启用'}</small></div>
        </div>
        <div className="dca-overview-outputs">
          <div><span>分布参数</span><b>{open ? 'μ / σ 更明确' : '只靠 F_z + y<i'}</b></div>
          <div><span>残差预测</span><b>{open ? '加入 F_dict' : '不加入外部先验'}</b></div>
        </div>
      </section>

      <aside className={`dca-drawer-panel ${open ? 'is-open' : ''}`}>
        <div className="dca-drawer-head">
          <div>
            <h3>共享布样库 D</h3>
            <p>[128, 640] · 编码器与解码器共用</p>
          </div>
          <button type="button" onClick={() => setOpen((value) => !value)}>{open ? '收起' : '打开'}</button>
        </div>
        <div className="dca-region-grid">
          {regions.map((item, index) => (
            <button type="button" key={item.name} className={index === region ? 'is-selected' : ''} onClick={() => setRegion(index)}>
              <FabricSwatch variant={item.variant} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <div className={`dca-feedback ${open ? 'is-green' : 'is-red'}`} aria-live="polite">
          {open ? '字典特征进入当前切片的 f_E 与 f_LRP。' : '字典仍关闭，熵模型没有显式训练集纹理先验。'}
        </div>
      </aside>
    </div>
  );
}

const msfaData = [
  { m: 0, bd: -7.28, latency: 153 },
  { m: 1, bd: -7.62, latency: 157 },
  { m: 2, bd: -8.04, latency: 158 },
  { m: 3, bd: -8.5, latency: 160 },
  { m: 4, bd: -8.36, latency: 162 },
];

export function MultiscaleTextureScene(_: SceneProps) {
  const [m, setM] = useState(3);
  const current = msfaData[m];
  const x = (index: number) => 54 + index * 96;
  const y = (value: number) => 288 - ((value + 7.1) / 1.65) * 210;
  const path = msfaData.map((item, index) => `${index ? 'L' : 'M'}${x(index)} ${y(item.bd)}`).join(' ');

  return (
    <div className="dca-page dca-multiscale-page">
      <section className="dca-magnifier-panel">
        <div className="dca-kicker"><FabricIcon /> 多尺度纹理</div>
        <h3>细纹与粗纹要一起看</h3>
        <div className="dca-magnifier-stage">
          <FabricSwatch variant={2 + Math.min(3, m)} />
          <span className="dca-ring r1" style={{ opacity: m ? 1 : 0.15 }} />
          <span className="dca-ring r2" style={{ opacity: m > 1 ? 1 : 0.1 }} />
          <span className="dca-ring r3" style={{ opacity: m > 2 ? 1 : 0.1 }} />
          <b>m = {m}</b>
        </div>
        <div className="dca-scale-labels"><span>细纹理</span><span>中接缝</span><span>大图案</span></div>
      </section>

      <section className="dca-chart-panel">
        <div className="dca-chart-head">
          <div><span>Kodak BD-rate</span><b>{fmt(current.bd, 2)}%</b></div>
          <div><span>延迟</span><b>{current.latency} ms</b></div>
        </div>
        <svg viewBox="0 0 500 320" className="dca-line-chart" role="img" aria-label="MSFA 层数与 BD-rate 消融曲线">
          <path d="M48 288 H470 M48 78 V288" fill="none" stroke="#d7deea" strokeWidth="2" />
          {[-7.2, -7.6, -8.0, -8.4].map((tick) => (
            <g key={tick}>
              <line x1="48" x2="470" y1={y(tick)} y2={y(tick)} stroke="#e8edf3" />
              <text x="10" y={y(tick) + 6} fontSize="18" fill="#68778f">{tick.toFixed(1)}</text>
            </g>
          ))}
          <path d={path} fill="none" stroke="#27446e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {msfaData.map((item, index) => (
            <g key={item.m} onClick={() => setM(index)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setM(index); }}>
              <circle cx={x(index)} cy={y(item.bd)} r={m === index ? 14 : 9} fill={m === index ? '#f07e47' : '#228d5c'} stroke="#fff" strokeWidth="4" />
              <text x={x(index)} y="316" textAnchor="middle" fontSize="18" fill="#42536b">{item.m}</text>
            </g>
          ))}
        </svg>
        <label className="dca-slider">
          <span>EConv 层数 m <b>{m}</b></span>
          <input type="range" min="0" max="4" step="1" value={m} onChange={(event) => setM(Number(event.target.value))} />
        </label>
        <div className={`dca-feedback ${m === 3 ? 'is-green' : m === 4 ? 'is-orange' : 'is-blue'}`} aria-live="polite">
          {m === 3
            ? 'm=3 在消融中 BD-rate 最好；继续扩大感受野没有带来收益。'
            : m === 4
              ? 'm=4 延迟更高，BD-rate 反而从 −8.50% 退到 −8.36%。'
              : '更多层扩大感受野，但收益还没达到该消融的最好位置。'}
        </div>
      </section>
      <aside className="dca-principle-rail">
        <strong>MSFA</strong>
        <p>不同深度的 EConv 特征拼接，再由空间注意力强调有用位置。</p>
        <span>消融来自较小模型，T=(0,0,4)</span>
      </aside>
    </div>
  );
}
