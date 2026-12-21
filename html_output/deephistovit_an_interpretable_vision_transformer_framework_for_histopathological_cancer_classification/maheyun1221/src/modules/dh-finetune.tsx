import React, { useState } from 'react';

export function DhFinetune() {
  const [depth, setDepth] = useState(12);
  const unfrozen = depth;
  return <div className="dh-page dh-ft-page">
    <div className="dh-ft-scene">
      <div className="dh-ft-source"><div className="dh-ft-chip">ImageNet 预训练</div><strong>ViT-Base/16</strong><small>12 个编码块 · 固定宽度 768</small></div>
      <div className="dh-ft-stack" aria-label={`12个编码块中最后 ${unfrozen} 个可训练`}>
        {Array.from({ length: 12 }, (_, i) => {
          const trainable = i >= 12 - unfrozen;
          return <div key={i} className={`dh-ft-block ${trainable ? 'is-train' : 'is-frozen'}`}><span>B{i + 1}</span><small>{trainable ? '更新' : '冻结'}</small></div>;
        })}
      </div>
      <div className={`dh-ft-head ${depth > 0 ? 'is-train' : ''}`}><span>自定义分类头</span><small>新初始化 · 训练</small></div>
    </div>
    <div className="dh-ft-panel">
      <label className="dh-slider-label"><span>从末端解冻的编码块</span><b>{unfrozen}</b></label>
      <input aria-label="解冻编码块数量" type="range" min="0" max="12" step="1" value={depth} onChange={e => setDepth(Number(e.target.value))} />
      <div className="dh-depth-presets"><button onClick={() => setDepth(0)}>0 · 全冻结</button><button className={depth === 2 ? 'is-active' : ''} onClick={() => setDepth(2)}>2 · 论文配方</button><button onClick={() => setDepth(12)}>12 · 全微调</button></div>
      <div className="dh-grad-explainer">
        <div className={`dh-grad-line ${depth === 0 ? 'is-stopped' : ''}`}><i />梯度能到达的层数：{depth === 0 ? '仅分类头' : `最后 ${depth} 块 + 分类头`}</div>
      </div>
      <div className={`dh-feedback ${depth === 2 ? 'is-ok' : depth === 0 ? 'is-fail' : 'is-warn'}`}>
        {depth === 2 && '论文配方：保留前 10 块的通用视觉表示，只让最后 2 块适配病理纹理，再训练新分类头。'}
        {depth === 0 && '反事实：骨干完全不动，只有分类头学习；通用特征未必适配组织病理域。'}
        {depth > 2 && depth < 12 && `反事实：解冻 ${depth} 块会扩大可训练参数与域适配范围；论文未报告该设置的结果。`}
        {depth === 12 && '反事实：全量微调需要更新全部 12 块；可能改变预训练表示并增加训练成本，但不是本文报告的配方。'}
      </div>
      <p>“选择性微调”不是只训练分类头：最后两个编码块也参与更新。论文没有报告 0、2、12 块的消融对照。</p>
    </div>
  </div>;
}
