import React, { useState } from 'react';
import './paper-widgets.css';

type ModelKey = 'msh' | 'gma' | 'elic' | 'stf' | 'tcm' | 'mlic' | 'ours';

const models: Record<ModelKey, { name: string; total: number; entropy: number }> = {
  msh: { name: 'M-S Hyp.', total: 17.6, entropy: 8.2 },
  gma: { name: 'GMA', total: 26.6, entropy: 9.0 },
  elic: { name: 'ELIC', total: 33.8, entropy: 16.7 },
  stf: { name: 'STF', total: 99.9, entropy: 81.4 },
  tcm: { name: 'TCM', total: 45.2, entropy: 35.2 },
  mlic: { name: 'MLIC++', total: 116.7, entropy: 98.4 },
  ours: { name: '本文模型', total: 35.5, entropy: 4.9 },
};

type BranchMode = 'sequential' | 'parallel';

const branchData: Record<BranchMode, Record<'off' | 'on', { old: number; next: number; avg: number }>> = {
  sequential: {
    off: { old: 4.42, next: -12.8, avg: -4.19 },
    on: { old: 3.18, next: -15.8, avg: -6.31 },
  },
  parallel: {
    off: { old: 1.87, next: -13.2, avg: -5.67 },
    on: { old: 0.87, next: -16.6, avg: -7.87 },
  },
};

function ArchitectureNode({ x, y, label, accent = '#27446e' }: { x: number; y: number; label: string; accent?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="150" height="70" rx="14" fill="#fffdf8" stroke={accent} strokeWidth="4" />
      <text x="75" y="44" textAnchor="middle" fill="#21324a" fontSize="26" fontWeight="800">{label}</text>
    </g>
  );
}

export function EntropyBudgetLab() {
  const [modelKey, setModelKey] = useState<ModelKey>('mlic');
  const model = models[modelKey];
  const share = Math.round(model.entropy / model.total * 100);
  const learnable = model.total - model.entropy;
  return (
    <div className="roll-page budget-layout">
      <div className="budget-visual">
        <svg viewBox="0 0 730 470" role="img" aria-label={`${model.name} 总参数 ${model.total}M，熵模型 ${model.entropy}M，占 ${share}%`}>
          <rect width="730" height="470" rx="22" fill="#f5f8f0" />
          <g transform="translate(58 38)">
            <text x="0" y="30" fill="#21324a" fontSize="28" fontWeight="800">参数预算</text>
            <rect x="0" y="56" width="590" height="84" rx="16" fill="#e9eee9" stroke="#d7deea" strokeWidth="3" />
            <rect x="0" y="56" width={590 * share / 100} height="84" rx="16" fill={share > 50 ? '#c43f52' : '#228d5c'} />
            <text x={Math.max(24, 590 * share / 100 - 94)} y="108" fill="#fffdf8" fontSize="26" fontWeight="900">熵模型 {share}%</text>
            <rect x={590 * share / 100 + 6} y="56" width={Math.max(0, 584 * (100 - share) / 100)} height="84" rx="16" fill="#27446e" opacity=".85" />
            <text x={Math.min(500, Math.max(240, 590 * share / 100 + 24))} y="108" fill="#fffdf8" fontSize="26" fontWeight="800">可训练 {100 - share}%</text>
          </g>
          <g transform="translate(86 180)">
            <rect width="560" height="196" rx="20" fill="#7b5a43" stroke="#4d3a2d" strokeWidth="5" />
            <rect x="32" y="28" width={model.entropy / model.total * 480} height="62" rx="10" fill={share > 50 ? '#c43f52' : '#228d5c'} opacity=".82" />
            <rect x="32" y="108" width={learnable / model.total * 480} height="62" rx="10" fill="#27446e" opacity=".82" />
            <text x="34" y="146" fill="#fffdf8" fontSize="26" fontWeight="800">编码器 + 解码器可调容量</text>
          </g>
          <text x="365" y="430" textAnchor="middle" fill="#68778f" fontSize="26">单位：百万参数（Table 1）</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="model-picker">
          {(Object.keys(models) as ModelKey[]).map(key => (
            <button key={key} className={key === modelKey ? 'is-active' : ''} onClick={() => setModelKey(key)}>{models[key].name}</button>
          ))}
        </div>
        <div className="budget-numbers">
          <div><span>总参数</span><b>{model.total.toFixed(1)}M</b></div>
          <div><span>熵模型</span><b>{model.entropy.toFixed(1)}M</b></div>
          <div><span>可训练</span><b>{learnable.toFixed(1)}M</b></div>
        </div>
        <div className={`roll-feedback ${modelKey === 'ours' ? 'is-success' : share > 70 ? 'is-failure' : 'is-warning'}`}>
          {modelKey === 'ours' ? '本文模型只冻结约 4.9M 参数，留下更多编码器与解码器容量。' : `${model.name} 的熵模型占 ${share}%，冻结后留给持续学习的参数更少。`}
        </div>
        <p className="roll-note">参数占比不等于延迟；Table 8 的耗时还要单独看。</p>
      </aside>
    </div>
  );
}

export function BranchArchitectureLab() {
  const [branch, setBranch] = useState<BranchMode>('parallel');
  const [kr, setKr] = useState(true);
  const data = branchData[branch][kr ? 'on' : 'off'];
  return (
    <div className="roll-page branch-layout">
      <div className="branch-diagram">
        <svg viewBox="0 0 1040 520" role="img" aria-label={`${branch === 'parallel' ? '平行' : '顺序'}熵模型和${kr ? '启用' : '关闭'}知识回放的架构`}>
          <rect width="1040" height="520" rx="22" fill="#f5f8f0" />
          <path d="M84 246 V112 H210 M210 112 V376 M210 376 H332" fill="none" stroke="#b8c9a7" strokeWidth="10" strokeLinecap="round" />
          <ArchitectureNode x={58} y={206} label="图像 x" />
          <ArchitectureNode x={210} y={76} label="编码器 fenc" />
          <ArchitectureNode x={326} y={76} label="h1 32×32" />
          <ArchitectureNode x={326} y={190} label="h2 16×16" />
          <ArchitectureNode x={326} y={304} label="h3 8×8" />
          <ArchitectureNode x={326} y={418} label="h4 4×4" />
          {[111, 225, 339, 453].map((y, index) => (
            <g key={y}>
              <path d={`M476 ${y} H566`} stroke="#d7deea" strokeWidth="6" />
              <circle cx="522" cy={y} r="8" fill="#27446e" />
              <text x="522" y={y - 14} textAnchor="middle" fill="#68778f" fontSize="24">e{index + 1}</text>
            </g>
          ))}
          <g opacity={branch === 'parallel' ? 1 : .62}>
            <path d="M566 111 H714 V186" fill="none" stroke="#7c3aed" strokeWidth="9" strokeLinecap="round" />
            <ArchitectureNode x={714} y={186} label="熵模型 pZ" accent="#7c3aed" />
            <text x="800" y="282" textAnchor="middle" fill="#7c3aed" fontSize="26" fontWeight="800">预测概率</text>
          </g>
          <g>
            <path d={branch === 'parallel' ? 'M566 453 H644 V330 H712' : 'M566 453 H672 V330 H714'} fill="none" stroke="#228d5c" strokeWidth="9" strokeLinecap="round" />
            <ArchitectureNode x={714} y={296} label="解码器 fdec" accent="#228d5c" />
            <path d="M864 330 H932" stroke="#228d5c" strokeWidth="9" />
            <text x="948" y="338" fill="#21324a" fontSize="28" fontWeight="800">x̂</text>
          </g>
          {branch === 'sequential' && <path d="M792 256 V296" stroke="#7c3aed" strokeWidth="7" strokeDasharray="10 8" />}
          {kr && (
            <g>
              <rect x="596" y="405" width="262" height="66" rx="13" fill="#e7f3ec" stroke="#228d5c" strokeWidth="4" />
              <text x="727" y="446" textAnchor="middle" fill="#228d5c" fontSize="26" fontWeight="800">旧编码器潜变量回放</text>
              <path d="M727 405 V366" stroke="#228d5c" strokeWidth="7" strokeDasharray="9 7" />
            </g>
          )}
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="roll-segmented">
          <button className={branch === 'sequential' ? 'is-active' : ''} onClick={() => setBranch('sequential')}>顺序支路</button>
          <button className={branch === 'parallel' ? 'is-active' : ''} onClick={() => setBranch('parallel')}>平行支路</button>
        </div>
        <button className={`kr-toggle ${kr ? 'is-on' : ''}`} onClick={() => setKr(!kr)}>
          <span>知识回放</span><b>{kr ? '启用' : '关闭'}</b>
        </button>
        <div className="branch-metrics">
          <div><span>旧码流</span><b>{data.old.toFixed(2)}%</b></div>
          <div><span>新数据</span><b>{data.next.toFixed(1)}%</b></div>
          <div><span>平均</span><b>{data.avg.toFixed(2)}%</b></div>
        </div>
        <div className={`roll-feedback ${kr && branch === 'parallel' ? 'is-success' : 'is-warning'}`}>
          {!kr ? '平行支路本身还不够，缺少旧纸卷回放。' : branch === 'parallel' ? '平行支路配合 KR 在旧码流和新数据上都更好。' : '顺序支路也能配合 KR，但实测结果不如平行版本。'}
        </div>
        <p className="roll-note">分支图简化为四个层级；数值来自同参数量的 Table 9。</p>
      </aside>
    </div>
  );
}
