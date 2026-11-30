import React, { useState } from 'react';
import { Figure } from '../components/Figure';
import type { WidgetProps } from './registry';

const rows = [
  { name: 'TC_ODAL', mota: 15.1, kind: '在线' },
  { name: 'RMOT', mota: 18.6, kind: '在线' },
  { name: 'MDP', mota: 30.3, kind: '在线' },
  { name: 'TDAM', mota: 33.0, kind: '在线' },
  { name: 'SORT（本文）', mota: 33.4, kind: '在线', hero: true },
  { name: 'NOMT', mota: 33.7, kind: '批处理 · 用到未来帧' },
];
const MAX = 40;

export function SortResults() {
  const [started, setStarted] = useState(false);
  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <Figure
          src="./images/fig1.png"
          alt="论文图 1：各跟踪器的精度（MOTA）与速度（Hz）散点，SORT 位于右上"
          caption="论文图 1：精度–速度散点。越靠右上越好；SORT（右上菱形）在保持高精度的同时远高于实时线。"
        />
      </div>
      <aside className="sx-side sx-side-wide">
        <p className="sx-heading-sm">MOT 基准测试集 · MOTA（%）</p>
        <div className="sx-bars">
          {rows.map(r => (
            <div className="sx-bar-row" key={r.name}>
              <span className="sx-bar-label">{r.name}<small>{r.kind}</small></span>
              <div className="sx-bar-track">
                <div className={`sx-bar-fill ${started ? 'is-run' : ''}`}
                  style={{ width: started ? `${(r.mota / MAX) * 100}%` : '0%', background: r.hero ? '#228d5c' : r.kind === '在线' ? '#68778f' : '#7c3aed' }} />
              </div>
              <b className="sx-bar-value">{r.mota.toFixed(1)}</b>
            </div>
          ))}
        </div>
        <button type="button" className="sx-btn sx-btn-big" onClick={() => setStarted(!started)}>
          {started ? '收起' : '开始比较'}
        </button>
        <div className="sx-bignum">260 <small>Hz · 关联速度</small></div>
        <p className="sx-text">跟踪环节在单核 Intel i7 2.5 GHz 上运行（不含检测器耗时），比其他先进跟踪器快 20 倍以上。</p>
        <p className="sx-feedback is-good">判断：在线方法中 MOTA 最高（33.4）；与用到未来帧的批处理方法 NOMT（33.7）几乎持平，而 SORT 只用了过去与当前帧。它的 ML（丢失目标比例）30.9% 还是表中最低。</p>
      </aside>
    </div>
  );
}

export default SortResults;
