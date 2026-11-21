import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, T3, TA, TB, TC, TD, series, wins } from './dv-kit';

// The paper's argument, link by link. Every line carries its source; win counts are computed
// from Tables 3, A, B, D (ties count for every tied row, as in the paper's Wins columns).

const w3 = wins(T3)[T3.length - 1];
const wD = wins(TD.map(x => x.s))[3];
const wA = wins(TA.map(x => x.s))[2];
const wB = wins([TB.without, TB.with])[1];
const bars = [
  { n: '只用 RGB', v: series(TC.rgb, 'blur')[4], c: C.rgb },
  { n: '只用红外', v: TC.ir, c: C.ir },
  { n: 'RGB + 红外', v: series(TC.dv, 'blur')[4], c: C.green },
];
const LINKS = [
  { k: '现象', say: 'MLLM 在退化下明显掉分', ev: 'Qwen2.5-VL 原图 90.2，雾最高 61.2；LLaMA-4 Scout 原图 85.8，雾最高 54.0。', src: '第 8 页' },
  { k: '假设', say: '红外不受退化影响，可与 RGB 互补', ev: '长波红外测量热辐射，黑暗不改变它；红外缺少细粒度外观。作者也承认“完全不受影响”是理想化的说法。', src: '第 1–2、6 页' },
  { k: '支持实验', say: '单模态都不如两者结合', ev: '', src: '表 C，第 12 页' },
  { k: '方法', say: '局部交叉注意力，保持 N 个词元', ev: 'RGB 词元作查询，红外邻域作键和值，三个块 r = 1、2、3；配合退化感知训练（p_d = 0.25）和 DV-204K。', src: '第 3–6 页' },
  { k: '部件检验', say: '逐一替换，原设计多数条件最高', ev: `替换融合方式：${wD}/13 最高；替换注意力设计：多尺度 ${wA}/13 最高，含 1 个并列；去掉退化感知训练：${wB}/13 变差。`, src: '第 12 页' },
  { k: '效果', say: `13 列中 ${w3} 列最高`, ev: '原图和暗光低级上 Qwen 系列更高；其余列 DualVision 最高，且只用 N 个词元。', src: '表 3，第 8 页' },
];

export function S14Chain(_: WidgetProps) {
  const [k, setK] = useState(0);
  const l = LINKS[k];
  return <div className="dv-page dv-s14c">
    <div className="dv-s14c-list" role="group" aria-label="论证环节">
      {LINKS.map((x, i) => <button key={x.k} className={`dv-card ${k === i ? 'is-on' : ''}`} aria-pressed={k === i} onClick={() => setK(i)}>
        <span><b>{i + 1}. {x.k}</b>：{x.say}</span>
      </button>)}
    </div>
    <div className="dv-s14c-main">
      <p className="dv-text dv-muted">{l.k}的证据</p>
      {k === 2
        ? <>
          <p className="dv-text dv-muted">模糊最高强度，DV-500 准确率 %</p>
          <div className="dv-hbars">{bars.map(b => <div key={b.n} className="dv-hbar"><span className="dv-text">{b.n}</span><span className="dv-hbar-track"><span style={{ width: `${b.v}%`, background: b.c }} /></span><b className="dv-text">{b.v.toFixed(1)}</b></div>)}</div>
          <p className="dv-text">归纳：只用 RGB 这一行未微调，DualVision 经过微调和退化感知训练，差距不全来自模态。</p>
        </>
        : <p className="dv-h">{l.ev}</p>}
    </div>
  </div>;
}
