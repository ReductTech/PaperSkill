import React, { useState } from 'react';
import { Figure } from '../components/Figure';
import { PRINT, PrintDesk, PrintProof } from './stencil-print-kit';

type Subset = '25' | '10';

export function CiData() {
  const [subset, setSubset] = useState<Subset>('25');
  const [folds, setFolds] = useState(4);
  const labelled = subset === '25' ? 716 : 286;
  const synthetic = subset === '25' ? labelled * folds : null;
  const syntheticCaption = subset === '25' ? `${folds} 个折叠 × ${labelled}` : `${folds} 个生成折叠`;
  const saturation = subset === '25' ? 4 : 8;
  const feedback = folds === 0
    ? '只使用真实标注，作为下限基线。'
    : folds < saturation
      ? '加入生成数据后，论文仍报告性能继续变化。'
      : '已达到该标注子集在论文中报告的饱和区间。';
  const state = folds === 0 ? 'is-warning' : folds < saturation ? 'is-current' : 'is-success';
  return (
    <div className="ci-data-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`${labelled} 张真实标注，${syntheticCaption}`}>
          <PrintDesk />
          <text x="60" y="68" fontSize="34" fontWeight="780" fill={PRINT.ink}>数据与生成折叠</text>
          <rect x={66} y={125} width={420} height={330} rx="16" fill="#fbf7ed" stroke="#d1c4ac" />
          <text x={276} y={171} textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.ink}>真实标注 patch</text>
          <text x={276} y={250} textAnchor="middle" fontSize="44" fontWeight="820" fill={PRINT.blue}>{labelled}</text>
          <text x={276} y={302} textAnchor="middle" fontSize="28" fill={PRINT.muted}>{subset}% 训练子集</text>
          <text x={276} y={370} textAnchor="middle" fontSize="28" fill={PRINT.muted}>真实掩码仍在</text>
          <path d="M510 290 H610" stroke={PRINT.wood} strokeWidth="6" strokeDasharray="10 8" />
          <rect x={630} y={125} width={420} height={330} rx="16" fill="#f8f3e7" stroke="#d1c4ac" />
          <text x={840} y={171} textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.ink}>生成图像</text>
          <text x={840} y={250} textAnchor="middle" fontSize="44" fontWeight="820" fill={PRINT.orange}>{synthetic ?? '消融'}</text>
          <text x={840} y={302} textAnchor="middle" fontSize="28" fill={PRINT.muted}>{syntheticCaption}</text>
          <text x={840} y={370} textAnchor="middle" fontSize="28" fill={PRINT.muted}>每张有对应掩码</text>
          <rect x={1090} y={125} width={310} height={330} rx="16" fill="#eef3f8" stroke="#b9c9d8" />
          <text x={1245} y={176} textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.blue}>下游任务</text>
          <text x={1245} y={241} textAnchor="middle" fontSize="28" fill={PRINT.ink}>EfficientNet U-Net</text>
          <text x={1245} y={296} textAnchor="middle" fontSize="28" fill={PRINT.ink}>上皮区域分割</text>
          <text x={1245} y={365} textAnchor="middle" fontSize="44" fontWeight="820" fill={PRINT.green}>Dice</text>
        </svg>
      </div>
      <aside className="ci-console">
        <div className="ci-mode-switch" role="group" aria-label="选择真实标注预算">
          <button className={subset === '25' ? 'is-selected' : ''} aria-pressed={subset === '25'} onClick={() => { setSubset('25'); setFolds(4); }}>25% · 716</button>
          <button className={subset === '10' ? 'is-selected' : ''} aria-pressed={subset === '10'} onClick={() => { setSubset('10'); setFolds(8); }}>10% · 286</button>
        </div>
        <label className="ci-control-block">
          <span>生成折叠 <b>{folds}</b></span>
          <input type="range" min="0" max="8" step="1" value={folds} onChange={e => setFolds(Number(e.target.value))} />
        </label>
        <div className={`ci-feedback ${state}`} aria-live="polite">{feedback}</div>
        <small>实验共 61 张 WSI、163 个视野；验证 1,203 patch 按 WSI 划分。</small>
      </aside>
    </div>
  );
}

type ResultKey = 'upper' | 'lower' | 'ours' | 'baseline';
const resultRows: Record<ResultKey, { label: string; mean: number; ci?: [number, number]; color: string }> = {
  upper: { label: '全量标注', mean: 80.59, ci: [77.35, 83.13], color: PRINT.blue },
  lower: { label: '25% 标注', mean: 75.42, ci: [71.44, 78.64], color: '#75858d' },
  ours: { label: '25% + 本文', mean: 79.88, ci: [76.54, 82.51], color: PRINT.green },
  baseline: { label: '25% + 基线', mean: 75.09, color: PRINT.red },
};

export function CiResults() {
  const [selected, setSelected] = useState<ResultKey>('ours');
  const row = resultRows[selected];
  const feedback: Record<ResultKey, string> = {
    upper: '全量标注仍是数值上界，但需要 100% 真实 patch。',
    lower: '仅用 25% 标注时，Dice 均值明显较低。',
    ours: '与 25% 下限相比 p=0.038；与全量上界相比 p=0.23，差异未显著。',
    baseline: '基线生成均值 75.09%；论文该条置信区间数值自相矛盾，教程不绘制。',
  };
  return (
    <div className="ci-results-layout">
      <div className="ci-results-figure"><Figure src="./images/figure-2.png" alt="论文图 2：真实和生成 IHC 示例及 Dice 结果" /></div>
      <div className="ci-results-chart">
        <h3>25% 真实标注的实验结果</h3>
        <div className="ci-result-scale" aria-hidden="true"><span>70</span><span>75</span><span>80</span><span>85</span></div>
        {(Object.entries(resultRows) as Array<[ResultKey, typeof resultRows[ResultKey]]>).map(([key, item]) => {
          const left = `${(item.mean - 70) / 15 * 100}%`;
          return (
            <button key={key} className={`ci-result-row ${selected === key ? 'is-selected' : ''}`} onClick={() => setSelected(key)}>
              <span>{item.label}</span>
              <div className="ci-result-track">
                {item.ci ? <i style={{ left: `${(item.ci[0] - 70) / 15 * 100}%`, width: `${(item.ci[1] - item.ci[0]) / 15 * 100}%`, borderColor: item.color }} /> : null}
                <b style={{ left, background: item.color }} />
                <strong style={{ left: `calc(${left} + 14px)`, color: item.color }}>{item.mean.toFixed(2)}</strong>
              </div>
            </button>
          );
        })}
        <div className="ci-results-note">Dice 越高越好 · 均值与论文正文一致 · 不使用图中未给出的数值插值</div>
      </div>
      <aside className="ci-results-console">
        <div className="ci-choice-label"><span>{row.label}</span><strong>{row.mean.toFixed(2)}%</strong></div>
        <div className={`ci-feedback ${selected === 'ours' ? 'is-success' : selected === 'baseline' ? 'is-warning' : 'is-current'}`} aria-live="polite">{feedback[selected]}</div>
        <p>25% 标注加每张四幅本文生成图像，Dice 接近全量上界；作者据此报告标注需求减少约 75%。</p>
      </aside>
    </div>
  );
}

export function CiAblation() {
  const [subset, setSubset] = useState<Subset>('25');
  const [folds, setFolds] = useState(4);
  const threshold = subset === '25' ? 4 : 8;
  const state = folds >= threshold ? 'is-success' : 'is-current';
  const feedback = folds >= threshold
    ? `论文报告 ${subset}% 子集在 ${threshold} 折后达到饱和区间。`
    : `继续增加生成折叠；论文在 ${subset}% 子集的饱和点是 ${threshold} 折。`;
  return (
    <div className="ci-ablation-layout">
      <div className="ci-ablation-figure">
        <Figure src="./images/figure-3.png" alt="论文图 3：10% 和 25% 标注子集下的生成折叠消融" />
      </div>
      <aside className="ci-console">
        <div className="ci-principle-box">
          <strong>{subset}% 标注子集</strong>
          <p>论文报告在 {threshold} 个生成折叠后，继续增加数据的收益趋缓。</p>
        </div>
        <div className="ci-mode-switch" role="group" aria-label="选择消融标注比例">
          <button className={subset === '25' ? 'is-selected' : ''} aria-pressed={subset === '25'} onClick={() => { setSubset('25'); setFolds(4); }}>25%</button>
          <button className={subset === '10' ? 'is-selected' : ''} aria-pressed={subset === '10'} onClick={() => { setSubset('10'); setFolds(8); }}>10%</button>
        </div>
        <label className="ci-control-block">
          <span>生成折叠 <b>{folds}</b></span>
          <input type="range" min="0" max="8" step="1" value={folds} onChange={e => setFolds(Number(e.target.value))} />
        </label>
        <div className={`ci-feedback ${state}`} aria-live="polite">{feedback}</div>
        <div className="ci-fold-ruler" aria-hidden="true">
          <div><i style={{ width: `${(folds / 8) * 100}%` }} /></div>
          <span style={{ left: `${Math.min(78, (threshold / 8) * 100)}%` }}>饱和 {threshold} 折</span>
        </div>
      </aside>
    </div>
  );
}

type Artifact = 'nuclei' | 'stroma' | 'atypia';

export function CiExpert() {
  const [artifact, setArtifact] = useState<Artifact>('nuclei');
  const data: Record<Artifact, { label: string; feedback: string; x: number; y: number }> = {
    nuclei: { label: '核拥挤', feedback: '部分生成图的核过于拥挤，呈现不真实的乳头样模式。', x: 5, y: 34 },
    stroma: { label: '缺少支撑间质', feedback: '类似乳头的结构缺失应有支撑间质。', x: 33, y: 39 },
    atypia: { label: '核大小/形状异常', feedback: '部分高密度核缺少细胞膜，并出现非典型核大小差异。', x: 70, y: 38 },
  };
  return (
    <div className="ci-expert-layout">
      <div className="ci-expert-figure">
        <Figure src="./images/figure-4.png" alt="论文图 4：病理专家比较真实与生成 IHC 图像" />
        <span className="ci-magnifier" style={{ left: `${data[artifact].x}%`, top: `${data[artifact].y}%` }} aria-hidden="true" />
      </div>
      <aside className="ci-console">
        <div className="ci-artifact-list" role="group" aria-label="选择形态异常">
          {(Object.entries(data) as Array<[Artifact, typeof data[Artifact]]>).map(([key, item]) => (
            <button key={key} className={artifact === key ? 'is-selected' : ''} aria-pressed={artifact === key} onClick={() => setArtifact(key)}>{item.label}</button>
          ))}
        </div>
        <div className="ci-feedback is-warning" aria-live="polite">{data[artifact].feedback}</div>
        <p>专家认为多数形态真实；这些是定性复查发现，不是另一项量化指标。</p>
      </aside>
    </div>
  );
}

export function CiBoundary() {
  const [hasMasks, setHasMasks] = useState(true);
  const [twoClasses, setTwoClasses] = useState(true);
  const [accurate, setAccurate] = useState(true);
  const supported = hasMasks && twoClasses && accurate;
  const issues = [
    !hasMasks ? '方法需要源与目标掩码，不能视为完全无监督。' : '',
    !twoClasses ? '论文只验证二类别，更多类别的表现未知。' : '',
    !accurate ? '掩码不准确时的表现尚未评估。' : '',
  ].filter(Boolean);
  return (
    <div className="ci-boundary-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label="方法适用条件检查">
          <PrintDesk />
          <text x="60" y="68" fontSize="34" fontWeight="780" fill={PRINT.ink}>生成管线使用门槛</text>
          <g className="ci-gate-card" transform="translate(70 130)">
            <rect width="360" height="340" rx="16" fill="#fbf7ed" stroke={hasMasks ? PRINT.green : PRINT.red} strokeWidth="4" />
            <text x="180" y="60" textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.ink}>有可靠掩码</text>
            <text x="180" y="135" textAnchor="middle" fontSize="44" fontWeight="820" fill={hasMasks ? PRINT.green : PRINT.red}>{hasMasks ? '是' : '否'}</text>
            <text x="180" y="210" textAnchor="middle" fontSize="28" fill={PRINT.muted}>源 / 目标结构</text>
          </g>
          <g className="ci-gate-card" transform="translate(500 130)">
            <rect width="360" height="340" rx="16" fill="#fbf7ed" stroke={twoClasses ? PRINT.green : PRINT.orange} strokeWidth="4" />
            <text x="180" y="60" textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.ink}>恰好二类</text>
            <text x="180" y="135" textAnchor="middle" fontSize="44" fontWeight="820" fill={twoClasses ? PRINT.green : PRINT.orange}>{twoClasses ? '是' : '否'}</text>
            <text x="180" y="210" textAnchor="middle" fontSize="28" fill={PRINT.muted}>前景 / 背景</text>
          </g>
          <g className="ci-gate-card" transform="translate(930 130)">
            <rect width="360" height="340" rx="16" fill="#fbf7ed" stroke={accurate ? PRINT.green : PRINT.red} strokeWidth="4" />
            <text x="180" y="60" textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.ink}>标注准确</text>
            <text x="180" y="135" textAnchor="middle" fontSize="44" fontWeight="820" fill={accurate ? PRINT.green : PRINT.red}>{accurate ? '是' : '否'}</text>
            <text x="180" y="210" textAnchor="middle" fontSize="28" fill={PRINT.muted}>掩码可信</text>
          </g>
          <rect x={446} y={500} width={580} height={72} rx="36" fill={supported ? '#e4efe9' : '#fae7e9'} stroke={supported ? PRINT.green : PRINT.red} strokeWidth="4" />
          <text x={736} y={547} textAnchor="middle" fontSize="34" fontWeight="780" fill={supported ? PRINT.green : PRINT.red}>{supported ? '论文证据支持这一使用条件' : '条件不满足，不能直接外推'}</text>
        </svg>
      </div>
      <aside className="ci-console">
        <div className="ci-check-list" role="group" aria-label="方法适用条件">
          <button className={hasMasks ? 'is-selected' : ''} aria-pressed={hasMasks} onClick={() => setHasMasks(v => !v)}>可靠源/目标掩码 <b>{hasMasks ? '有' : '无'}</b></button>
          <button className={twoClasses ? 'is-selected' : ''} aria-pressed={twoClasses} onClick={() => setTwoClasses(v => !v)}>二类别设置 <b>{twoClasses ? '满足' : '超出'}</b></button>
          <button className={accurate ? 'is-selected' : ''} aria-pressed={accurate} onClick={() => setAccurate(v => !v)}>标注准确 <b>{accurate ? '满足' : '存疑'}</b></button>
        </div>
        <div className={`ci-feedback ${supported ? 'is-success' : hasMasks ? 'is-warning' : 'is-error'}`} aria-live="polite">
          {supported ? '适合二类、掩码可靠的 IHC 上皮分割数据增广。' : issues.join(' ')}
        </div>
        <p>这不是临床部署许可，而是论文允许讨论的任务边界。</p>
      </aside>
    </div>
  );
}
