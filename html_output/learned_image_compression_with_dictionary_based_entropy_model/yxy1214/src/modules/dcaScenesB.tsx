import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import {
  clamp,
  FabricIcon,
  FabricSwatch,
  fmt,
  MetricPill,
  SectionNote,
  softmax,
  TinyTab,
} from './dcaScenesShared';

type SceneProps = { moduleId?: string };

const entries = [
  { x: 0.16, y: 0.22, name: '细密斜纹', variant: 1 },
  { x: 0.39, y: 0.15, name: '浅色格纹', variant: 2 },
  { x: 0.73, y: 0.2, name: '宽格纹', variant: 3 },
  { x: 0.85, y: 0.48, name: '粗斜纹', variant: 4 },
  { x: 0.68, y: 0.78, name: '接缝纹理', variant: 5 },
  { x: 0.38, y: 0.82, name: '交叉织纹', variant: 6 },
  { x: 0.15, y: 0.63, name: '条纹', variant: 2 },
  { x: 0.52, y: 0.48, name: '混合织纹', variant: 3 },
];

export function DictionaryAttentionScene(_: SceneProps) {
  const [query, setQuery] = useState({ x: 0.46, y: 0.52 });
  const [temperature, setTemperature] = useState(0.9);
  const [dragging, setDragging] = useState(false);
  const scores = entries.map((entry) => {
    const dx = query.x - entry.x;
    const dy = query.y - entry.y;
    return -(dx * dx + dy * dy) / (0.012 * temperature);
  });
  const weights = softmax(scores);
  const bestIndex = weights.indexOf(Math.max(...weights));
  const best = entries[bestIndex];
  const entropy = -weights.reduce((sum, weight) => sum + weight * Math.log2(Math.max(weight, 1e-8)), 0);

  const setFromPointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setQuery({
      x: clamp((event.clientX - rect.left) / rect.width, 0.04, 0.96),
      y: clamp((event.clientY - rect.top) / rect.height, 0.04, 0.96),
    });
  };

  return (
    <div className="dca-page dca-attention-page">
      <section className="dca-attention-plane-panel">
        <div className="dca-plane-head">
          <div><FabricIcon /><b>查询纹理与八个示意字典条目</b></div>
          <span>拖动橙色查询点</span>
        </div>
        <svg
          className="dca-attention-plane"
          viewBox="0 0 560 390"
          role="application"
          aria-label="可拖动的二维纹理查询示意图"
          onPointerDown={(event) => {
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
            setFromPointer(event);
          }}
          onPointerMove={(event) => {
            if (dragging) setFromPointer(event);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          <rect x="20" y="20" width="520" height="340" rx="22" fill="#fbfcfa" stroke="#d7deea" strokeWidth="3" />
          {[0.25, 0.5, 0.75].map((line) => (
            <g key={line}>
              <line x1={20 + line * 520} x2={20 + line * 520} y1="20" y2="360" stroke="#edf1f5" />
              <line x1="20" x2="540" y1={20 + line * 340} y2={20 + line * 340} stroke="#edf1f5" />
            </g>
          ))}
          {entries.map((entry, index) => {
            const px = 20 + entry.x * 520;
            const py = 20 + entry.y * 340;
            const alpha = 0.2 + weights[index] * 0.8;
            return (
              <g key={entry.name}>
                <circle cx={px} cy={py} r={24 + weights[index] * 32} fill="#7c3aed" opacity={weights[index] * 0.25} />
                <rect x={px - 22} y={py - 22} width="44" height="44" rx="9" fill={`rgba(39,68,110,${alpha})`} stroke="#fff" strokeWidth="3" />
                <text x={px} y={py + 7} textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700">{index}</text>
              </g>
            );
          })}
          <circle cx={20 + query.x * 520} cy={20 + query.y * 340} r="19" fill="#f07e47" stroke="#fff" strokeWidth="5" />
          <path
            d={`M${20 + query.x * 520} ${20 + query.y * 340} L${20 + best.x * 520} ${20 + best.y * 340}`}
            stroke="#f07e47"
            strokeWidth="4"
            strokeDasharray="10 8"
          />
        </svg>
        <div className="dca-attention-result">
          <FabricSwatch variant={best.variant} />
          <div><span>加权输出最接近</span><b>条目 {bestIndex} · {best.name}</b></div>
        </div>
      </section>

      <section className="dca-weight-panel">
        <h3>Softmax 把相似度变成权重</h3>
        <div className="dca-formula-box">
          <SymbolHint meaning="Q：由多尺度局部纹理生成的查询向量。">Q</SymbolHint>
          <SymbolHint meaning="K：由字典条目变换得到的键向量。">K</SymbolHint>
          <sup>T</sup>
          <span> / </span>
          <SymbolHint meaning="τ：可学习的尺度参数，越小注意力越集中。">τ</SymbolHint>
          <span> → </span>
          <SymbolHint meaning="A：在 N 个字典条目上归一化后的注意力权重。">A</SymbolHint>
        </div>
        <div className="dca-weight-list">
          {weights.map((weight, index) => (
            <div key={index} className={index === bestIndex ? 'is-best' : ''}>
              <span>{index}</span>
              <i><b style={{ width: `${Math.max(3, weight * 100)}%` }} /></i>
              <strong>{fmt(weight * 100, 1)}%</strong>
            </div>
          ))}
        </div>
        <label className="dca-slider">
          <span>温度 τ <b>{fmt(temperature, 2)}</b></span>
          <input type="range" min="0.35" max="2.4" step="0.05" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} />
        </label>
        <div className={`dca-feedback ${entropy < 1.8 ? 'is-green' : entropy > 2.7 ? 'is-orange' : 'is-blue'}`} aria-live="polite">
          {entropy < 1.8
            ? '低温让少数条目占据权重，匹配更集中。'
            : entropy > 2.7
              ? '高温把纹理摊给多个条目，输出更混合。'
              : '中等温度在集中匹配与保留备选之间折中。'}
        </div>
        <SectionNote>二维平面、八个条目和纹理外观都是示意；真实 D 为 128 个条目、每项 640 维。</SectionNote>
      </section>
    </div>
  );
}

export function SliceAutoregressionScene(_: SceneProps) {
  const [sliceCount, setSliceCount] = useState(8);
  const [current, setCurrent] = useState(2);
  const sliceVariants = [1, 2, 4, 3, 5, 2, 6, 3];

  return (
    <div className="dca-page dca-slice-page">
      <section className="dca-slice-stage">
        <div className="dca-slice-head">
          <div><FabricIcon tone="green" /><b>沿通道维度逐片解码</b></div>
          <span>{current + 1} / {sliceCount}</span>
        </div>
        <div className="dca-slice-strip">
          {Array.from({ length: sliceCount }, (_, index) => {
            const state = index < current ? 'decoded' : index === current ? 'current' : 'future';
            return (
              <div key={index} className={`dca-slice is-${state}`} aria-label={`切片 ${index} ${state}`}>
                <FabricSwatch variant={sliceVariants[index]} />
                <span>{state === 'decoded' ? '已解码' : state === 'current' ? '当前' : '未知'}</span>
              </div>
            );
          })}
        </div>
        <div className="dca-slice-context">
          <div className="is-green"><b>y&lt;i</b><span>{current} 个已解码切片</span></div>
          <span className="dca-plus">+</span>
          <div className="is-blue"><b>F_z</b><span>超先验特征</span></div>
          <span className="dca-plus">+</span>
          <div className="is-orange"><b>D</b><span>查询共享字典</span></div>
        </div>
        <div className="dca-slice-actions">
          <TinyTab active={sliceCount === 4} onClick={() => { setSliceCount(4); setCurrent(0); }}>4 片</TinyTab>
          <TinyTab active={sliceCount === 8} onClick={() => { setSliceCount(8); setCurrent(0); }}>8 片</TinyTab>
          <button type="button" onClick={() => setCurrent((value) => Math.min(sliceCount - 1, value + 1))}>下一片</button>
          <button type="button" onClick={() => setCurrent(0)}>重来</button>
        </div>
      </section>

      <aside className="dca-slice-principle">
        <h3>当前函数只知道过去</h3>
        <div className="dca-slice-equation">
          <span>X<sub>i</sub> = [</span>
          <SymbolHint meaning="F_z：超先验解码后得到的空间特征。">F<sub>z</sub></SymbolHint>
          <span>, </span>
          <SymbolHint meaning="y_<i：当前切片之前已经解码的通道切片。">y<sub>&lt;i</sub></SymbolHint>
          <span>]</span>
        </div>
        <div className="dca-flow-mini">
          <span>MSFA</span><b>→</b><span>DCA(D)</span><b>→</b><span>f_E / f_LRP</span>
        </div>
        <div className={`dca-feedback ${current === sliceCount - 1 ? 'is-green' : 'is-blue'}`} aria-live="polite">
          {current === sliceCount - 1
            ? '最后一片解码完成；前面的切片和字典共同缩小了它的分布范围。'
            : `第 ${current + 1} 片只能利用前 ${current} 片和字典先验，后续切片仍不可见。`}
        </div>
        <SectionNote>切片数量用于演示顺序依赖；论文没有在正文中把 4/8 片作为这一消融的比较项。</SectionNote>
      </aside>
    </div>
  );
}

export function PipelineLabScene(_: SceneProps) {
  const [dict, setDict] = useState(true);
  const [msfa, setMsfa] = useState(true);
  const [slice, setSlice] = useState(1);
  const certainty = clamp(0.32 + slice * 0.09 + (dict ? 0.24 : 0) + (msfa ? 0.12 : 0), 0, 1);
  const residual = clamp(0.62 - (dict ? 0.18 : 0) - (msfa ? 0.08 : 0), 0.15, 0.8);

  return (
    <div className="dca-page dca-pipeline-page">
      <section className="dca-pipeline-board">
        <div className="dca-pipeline-inputs">
          <div className="is-blue"><span>超先验</span><b>F_z</b></div>
          <div className="is-green"><span>已解码切片</span><b>y&lt;i</b></div>
          <button type="button" className={dict ? 'is-green' : 'is-red'} onClick={() => setDict((value) => !value)}>
            <span>共享字典</span><b>{dict ? 'F_dict 已连接' : 'F_dict 未连接'}</b>
          </button>
        </div>
        <div className="dca-pipeline-mid">
          <button type="button" className={msfa ? 'is-active' : ''} onClick={() => setMsfa((value) => !value)}>
            MSFA {msfa ? '开' : '关'}
          </button>
          <div className="dca-pipeline-arrow">↓</div>
          <div className="dca-pipeline-core">
            <b>Dictionary-based Slice Network</b>
            <div><span>f_E → μ, σ</span><span>f_LRP → r_i</span></div>
          </div>
        </div>
        <div className="dca-pipeline-outputs">
          <div>
            <span>分布范围</span>
            <i><b style={{ width: `${25 + certainty * 70}%` }} /></i>
            <strong>{fmt(certainty * 100, 0)}% 示意置信</strong>
          </div>
          <div>
            <span>残差校正</span>
            <i><b style={{ width: `${residual * 100}%` }} /></i>
            <strong>{fmt(residual, 2)} 示意量</strong>
          </div>
        </div>
      </section>

      <aside className="dca-pipeline-controls">
        <label className="dca-slider">
          <span>当前切片 <b>{slice + 1} / 4</b></span>
          <input type="range" min="0" max="3" step="1" value={slice} onChange={(event) => setSlice(Number(event.target.value))} />
        </label>
        <div className="dca-equation-stack">
          <div>
            <SymbolHint meaning="μ_i、σ_i：当前切片的均值和标准差。">μ<sub>i</sub>, σ<sub>i</sub></SymbolHint>
            <span> = f_E(</span>F<sub>z</sub><span>, </span>y<sub>&lt;i</sub>{dict && <><span>, </span><SymbolHint meaning="F_dict_i：字典跨注意力给当前切片的特征。">F<sub>dict</sub></SymbolHint></>}<span>)</span>
          </div>
          <div>
            <SymbolHint meaning="r_i：当前切片量化前后的残差。">r<sub>i</sub></SymbolHint>
            <span> = f_LRP(..., </span>ŷ<sub>i</sub><span>)</span>
          </div>
        </div>
        <div className={`dca-feedback ${dict && msfa ? 'is-green' : dict ? 'is-blue' : 'is-red'}`} aria-live="polite">
          {dict && msfa
            ? '多尺度查询把字典特征送入分布估计和残差预测，两条路径同时受益。'
            : dict
              ? '字典已接入；关闭 MSFA 后，查询只依赖较弱的多尺度描述。'
              : '没有 F_dict，当前切片回到只用超先验与已解码切片的基线路径。'}
        </div>
        <SectionNote>置信度和残差量是机制示意；真实 μ/σ/r_i 由训练网络逐元素输出。</SectionNote>
      </aside>
    </div>
  );
}

const architectureConfigs = {
  full: {
    label: '完整模型',
    channels: [96, 144, 256],
    layers: [1, 2, 12],
    heads: [8, 16, 32],
    latent: 320,
    hyper: 192,
  },
  small: {
    label: '消融小模型',
    channels: [96, 144, 256],
    layers: [0, 0, 4],
    heads: [8, 16, 32],
    latent: 320,
    hyper: 192,
  },
};

export function ArchitectureWorkbenchScene(_: SceneProps) {
  const [mode, setMode] = useState<'full' | 'small'>('full');
  const [stage, setStage] = useState(2);
  const config = architectureConfigs[mode];

  return (
    <div className="dca-page dca-architecture-page">
      <section className="dca-arch-stage">
        <div className="dca-arch-toolbar">
          <TinyTab active={mode === 'full'} onClick={() => setMode('full')}>完整模型</TinyTab>
          <TinyTab active={mode === 'small'} onClick={() => setMode('small')}>消融小模型</TinyTab>
        </div>
        <div className="dca-network-ladder" aria-label="编码器和解码器阶段配置">
          {config.channels.map((channel, index) => {
            const active = stage === index;
            return (
              <button type="button" key={channel} className={`dca-stage-block ${active ? 'is-active' : ''}`} onClick={() => setStage(index)}>
                <span>阶段 {index + 1}</span>
                <i style={{ width: `${channel / 2.9}px`, height: `${110 - index * 12}px` }} />
                <b>{channel} ch</b>
                <small>{config.layers[index]} 个 Transformer</small>
              </button>
            );
          })}
          <div className="dca-stage-bottleneck">
            <span>latent</span><b>{config.latent}</b><small>z: {config.hyper}</small>
          </div>
        </div>
        <div className="dca-resolution-axis"><span>高分辨率 / 更贵</span><span>低分辨率 / 更重计算</span></div>
      </section>

      <aside className="dca-arch-inspector">
        <h3>阶段 {stage + 1} 的结构</h3>
        <div className="dca-arch-numbers">
          <MetricPill label="特征通道 C" value={`${config.channels[stage]}`} tone="blue" />
          <MetricPill label="Transformer 层 T" value={`${config.layers[stage]}`} tone={config.layers[stage] > 0 ? 'green' : 'neutral'} />
          <MetricPill label="注意力头" value={`${config.heads[stage]}`} tone="orange" />
        </div>
        <p>编码器和解码器在六个阶段使用 {`{8,16,32,32,16,8}`} 个注意力头，窗口为 8×8；超先验使用 1 个 Transformer 层与 4×4 窗口。</p>
        <div className="dca-arch-note">
          <b>{mode === 'full' ? 'T = (1, 2, 12)' : 'T = (0, 0, 4)'}</b>
          <span>越靠后的阶段通道更多、分辨率更低，重计算被移向瓶颈附近。</span>
        </div>
        <div className="dca-feedback is-blue" aria-live="polite">
          这是结构阅读，不是对未报告通道配置的额外消融。论文的主表延迟仍受网络、硬件和推理实现共同影响。
        </div>
      </aside>
    </div>
  );
}
