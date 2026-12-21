import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

const layers = [['CLS 输入', 768], ['全连接 1', 512], ['全连接 2', 256]] as const;

export function DhHead() {
  const [dropout, setDropout] = useState(.2);
  const [classes, setClasses] = useState(3);
  const [training, setTraining] = useState(true);
  const effective = training ? dropout : 0;
  return <div className="dh-page dh-head-page">
    <div className="dh-head-visual">
      <div className="dh-head-top">
        <div className="dh-mode-switch"><button className={training ? 'is-active' : ''} onClick={() => setTraining(true)}>训练：dropout 开启</button><button className={!training ? 'is-active' : ''} onClick={() => setTraining(false)}>推理：全部单元可用</button></div>
        <label className="dh-inline-slider"><span>dropout <b>{dropout.toFixed(2)}</b></span><input aria-label="dropout 比例" type="range" min="0" max="0.6" step="0.05" value={dropout} onChange={e => setDropout(Number(e.target.value))} /></label>
      </div>
      <div className="dh-layer-stack">
        {layers.map(([name, width], index) => <div className="dh-head-layer" key={name}>
          <div className="dh-layer-name"><span>{name}</span><b>{width}</b></div>
          <div className="dh-unit-bar"><i style={{ width: `${(1 - effective) * 100}%` }} /><em style={{ width: `${effective * 100}%` }} /></div>
          <small>{training && effective > 0 ? `${Math.round(width * effective)} 个单元按比例暂闭` : `${width} 个单元参与前向传播`}</small>
          {index < layers.length - 1 && <div className="dh-head-arrow">↓</div>}
        </div>)}
        <div className="dh-head-arrow">↓</div>
        <div className="dh-output-layer"><span>输出层</span><strong><SymbolHint meaning="C：当前任务的类别数；肺为 3、结肠为 2、ALL 为 4。">C = {classes}</SymbolHint></strong><div>{Array.from({ length: classes }, (_, i) => <i key={i} style={{ height: `${34 + ((i * 29) % 42)}px` }} />)}</div></div>
      </div>
    </div>
    <div className="dh-head-panel">
      <div className="dh-width-eq">768 <b>→</b> 512 <b>→</b> 256 <b>→</b> C</div>
      <p>每层全连接后依次做 <strong>批归一化 → ReLU → dropout</strong>。宽度逐级减半，保留任务信息并降低参数量。</p>
      <div className="dh-choice-row"><span>当前任务类别数</span>{[3, 2, 4].map(n => <button key={n} className={classes === n ? 'is-active' : ''} onClick={() => setClasses(n)}>{n === 3 ? '肺 · 3' : n === 2 ? '结肠 · 2' : 'ALL · 4'}</button>)}</div>
      <div className={`dh-feedback ${dropout === .2 && training ? 'is-ok' : training ? 'is-warn' : 'is-info'}`}>
        {!training ? '推理阶段不做随机丢弃：dropout 关闭，全部单元参与预测。' : dropout === .2 ? '论文选中 dropout = 0.2：训练时随机暂闭 20% 的单元来抑制共适应。' : `当前 dropout = ${dropout.toFixed(2)} 只是探索值；论文网格搜索后选中 0.2。`}
      </div>
      <div className="dh-caveat">原文冲突：图 2 图注写最终层为 sigmoid，正文写 softmax；这里只确认维度与中间层，不替作者消歧。</div>
    </div>
  </div>;
}
