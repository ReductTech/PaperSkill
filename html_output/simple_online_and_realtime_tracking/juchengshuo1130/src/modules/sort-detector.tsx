import React, { useState } from 'react';
import type { WidgetProps } from './registry';

const detectors = [
  { name: 'ACF', sort: 15.1, mdp: 24.0, note: '传统行人检测器（聚合通道特征）。' },
  { name: 'Faster R-CNN (ZF)', sort: 24.0, mdp: 22.6, note: '换成 CNN 检测器（较浅的 ZF 骨干）。' },
  { name: 'Faster R-CNN (VGG16)', sort: 34.0, mdp: 33.5, note: '更深的 VGG16 骨干，检测召回与精度都更高。' },
];
const MAX = 40;

export function SortDetector() {
  const [sel, setSel] = useState(0);
  const d = detectors[sel];
  const bar = (label: string, value: number, color: string) => (
    <div className="sx-bar-row">
      <span className="sx-bar-label">{label}</span>
      <div className="sx-bar-track">
        <div className="sx-bar-fill" style={{ width: `${(value / MAX) * 100}%`, background: color }} />
      </div>
      <b className="sx-bar-value">{value.toFixed(1)}</b>
    </div>
  );
  const feedback =
    sel === 2
      ? { cls: 'is-good', text: '同一个跟踪器、同一套参数，只换检测器：SORT 的 MOTA 从 15.1 升到 34.0（+18.9）。这是论文的第一条实证结论——跟踪精度先被检测质量封顶。' }
      : sel === 1
        ? { cls: 'is-blue', text: '换上 CNN 检测器后 SORT 明显提升；但 MDP 反而从 24.0 略降到 22.6——增益不是自动的，取决于检测质量与跟踪器的配合。' }
        : { cls: 'is-blue', text: '先看基线：用传统 ACF 检测器时，SORT 的 MOTA 只有 15.1，甚至低于 MDP 的 24.0。点另外两个检测器对比。' };
  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <p className="sx-heading-sm">验证集上的 MOTA（%）· 跟踪器与参数不变，只换检测器</p>
        {bar('SORT（本文）', d.sort, '#228d5c')}
        {bar('MDP（已有在线跟踪器）', d.mdp, '#68778f')}
        <div className="sx-delta">
          SORT 的变化：15.1 → 24.0 → <b>34.0</b>，最好与最差相差 <b>+18.9</b> 个百分点
        </div>
        <p className={`sx-feedback ${feedback.cls}`} aria-live="polite">{feedback.text}</p>
        <table className="sx-table">
          <thead><tr><th>检测器</th><th>SORT 的 MOTA</th><th>MDP 的 MOTA</th></tr></thead>
          <tbody>
            {detectors.map((x, i) => (
              <tr key={x.name} className={i === sel ? 'is-on' : ''}><td>{x.name}</td><td>{x.sort.toFixed(1)}</td><td>{x.mdp.toFixed(1)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className="sx-side">
        <svg viewBox="0 0 420 190" className="sx-vignette" role="img" aria-label="公园长椅旁的成绩板">
          <rect x="0" y="0" width="420" height="190" fill="#f5f8f0" />
          <rect x="0" y="140" width="420" height="50" fill="#b8c9a7" />
          <rect x="90" y="18" width="240" height="104" rx="8" fill="#21324a" />
          <text x="210" y="60" textAnchor="middle" fontSize="24" fontWeight="700" fill="#fff">成绩板</text>
          <text x="210" y="96" textAnchor="middle" fontSize="21" fill="#d7deea">相机（检测器）说了算</text>
          <path d="M60 158 H360 M84 158 v22 M336 158 v22" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
        </svg>
        <p className="sx-heading-sm">选择检测器</p>
        <div className="sx-col sx-gap">
          {detectors.map((x, i) => (
            <button key={x.name} type="button" className={`sx-btn sx-btn-block ${i === sel ? 'is-on' : ''}`} onClick={() => setSel(i)} aria-pressed={i === sel}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="sx-text">{d.note}</p>
        <p className="sx-text">直觉：跟踪器只是在检测框之间连线；框本身漏检、误检，连线再聪明也补不回来。</p>
      </aside>
    </div>
  );
}

export default SortDetector;
