import React, { useState } from 'react';
import { Figure } from '../components/Figure';
import type { WidgetProps } from './registry';

function Stamp({ note }: { note: string }) {
  return (
    <div className="tf-stamp">
      <svg viewBox="0 0 120 72" aria-hidden="true">
        <rect x="4" y="4" width="70" height="64" rx="6" fill="#dce8f0" stroke="#9fb6c6" strokeWidth="3" />
        <rect x="78" y="4" width="34" height="64" rx="6" fill="#f3ecdf" stroke="#cbb99a" strokeWidth="3" />
        <g transform="translate(56 54)">
          <path d="M-4 -18 L-11 -4 M5 -18 L12 -4" stroke="#27446e" strokeWidth="5" strokeLinecap="round" />
          <path d="M0 -38 L0 -18" stroke="#27446e" strokeWidth="6" strokeLinecap="round" />
          <circle cy="-45" r="6" fill="#e7b27f" stroke="#27446e" strokeWidth="2" />
        </g>
        <ellipse cx="94" cy="52" rx="7" ry="4" fill="#228d5c" opacity="0.7" />
        <ellipse cx="94" cy="20" rx="7" ry="4" fill="#228d5c" opacity="0.4" />
      </svg>
      <span>{note}</span>
    </div>
  );
}


type Base = 'dmd' | 'sid' | 'vsd' | 'scm' | 'meanflow' | 'orig';

const baselines: { id: Base; name: string; nfe: string; gen: number; dpg: number; wise: number; note: string }[] = [
  { id: 'dmd', name: 'DMD⋆', nfe: '1-NFE', gen: 0.81, dpg: 84.31, wise: 0.47, note: 'GenEval 接近，但 WISE 0.47 低于 TwinFlow 的 0.51；⋆ 表示论文标记的多样性退化。' },
  { id: 'sid', name: 'SiD⋆', nfe: '1-NFE', gen: 0.77, dpg: 87.05, wise: 0.42, note: 'DPG 更高，但 GenEval 0.77 与 WISE 0.42 都更低。' },
  { id: 'vsd', name: 'VSD', nfe: '1-NFE', gen: 0.67, dpg: 84.44, wise: 0.22, note: 'WISE 只有 0.22，多样性损失最明显。' },
  { id: 'scm', name: 'sCM', nfe: '8-NFE', gen: 0.60, dpg: 85.54, wise: 0.45, note: '要 8 次前向才到 0.60，且仍低于 1-NFE 的 TwinFlow。' },
  { id: 'meanflow', name: 'MeanFlow', nfe: '8-NFE', gen: 0.49, dpg: 83.81, wise: 0.37, note: '8-NFE 仍只有 0.49；JVP 用有限差分近似。' },
  { id: 'orig', name: 'Qwen-Image 原模型', nfe: '50×2', gen: 0.87, dpg: 88.32, wise: 0.62, note: '原模型仍是最高的质量上界：TwinFlow 1-NFE 的 DPG 86.52 与它差 1.8 分。' },
];

const ours = { gen: 0.85, dpg: 85.44, wise: 0.51 };

export function Ch4Scale(_props: WidgetProps) {
  const [base, setBase] = useState<Base>('dmd');
  const b = baselines.find((x) => x.id === base)!;
  const tone = b.id === 'orig' ? 'is-mid' : 'is-success';

  return (
    <div className="ppt-layout tf-scale">
      <figure className="tf-scale-figure">
        <Figure src="./images/figure-2b.png" alt="论文 Figure 2(b)：Qwen-Image-20B 与 SANA-1.6B 的训练显存对比" />
        <figcaption>
          论文 Figure 2(b)：1024×1024。DMD2 与 SANA-Sprint 在 20B 上 &gt;80GB 并 OOM；TwinFlow 78GB（bs=24），
          1.6B 上 60GB（bs=32）。批大小不同，不能把 78GB 与 60GB 当作同条件对比。
        </figcaption>
        <Stamp note="20B 的排练室：一间就够" />
      </figure>
      <div className="tf-scale-main">
        <div className="tf-scale-list" role="group" aria-label="选择对比基线">
          {baselines.map((x) => (
            <button key={x.id} className={x.id === base ? 'is-active' : ''} onClick={() => setBase(x.id)} aria-pressed={x.id === base}>
              <strong>{x.name}</strong><span>{x.nfe}</span>
            </button>
          ))}
        </div>
        <div className="tf-scale-bars">
          <div className="tf-scale-group">
            <span className="tf-scale-legend"><i className="is-ours" />TwinFlow 1-NFE</span>
            <div className="tf-scale-bar"><span style={{ width: `${ours.gen * 100}%` }} /><b>{ours.gen.toFixed(2)}</b></div>
            <span className="tf-scale-legend tf-scale-legend-2">WISE</span>
            <div className="tf-scale-bar is-wise"><span style={{ width: `${ours.wise * 100}%` }} /><b>{ours.wise.toFixed(2)}</b></div>
          </div>
          <div className="tf-scale-group is-other">
            <span className="tf-scale-legend"><i />{b.name} · {b.nfe}</span>
            <div className="tf-scale-bar"><span style={{ width: `${b.gen * 100}%` }} /><b>{b.gen.toFixed(2)}</b></div>
            <span className="tf-scale-legend tf-scale-legend-2">WISE　DPG {b.dpg.toFixed(1)}</span>
            <div className="tf-scale-bar is-wise"><span style={{ width: `${b.wise * 100}%` }} /><b>{b.wise.toFixed(2)}</b></div>
          </div>
        </div>
        <p className={`tf-feedback ${tone}`}>{b.note}</p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">同条件提醒</div>
          <small>Table 3：基线为避免 OOM 把 fake score 换成 LoRA(r=64)，sCM/MeanFlow 的 JVP 为有限差分近似；VSD/DMD/SiD 的 raw 三副本配置直接 OOM。</small>
        </div>
      </div>
    </div>
  );
}
