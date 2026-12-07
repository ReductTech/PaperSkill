import React, { useState } from 'react';
import type { WidgetProps } from './registry';

type Path = 'esrgan' | 'pisa' | 'fidesr';

const ROWS: { key: Path; label: string; span: [number, number]; title: string; flow: string; shape: string; feedback: string }[] = [
  {
    key: 'esrgan',
    label: '(a) ESRGAN',
    span: [0.1, 0.36],
    title: '像素域：残差直接相加',
    flow: 'x_L → Conv → RRDB → ⊕ → Upsample → x_SR',
    shape: '像素 3×128×128 → 3×512×512',
    feedback: '在像素域里残差与结构直接相加：没有潜空间条件化，也没有扩散先验。',
  },
  {
    key: 'pisa',
    label: '(b) PiSA-SR',
    span: [0.4, 0.66],
    title: '潜空间：一次全局残差',
    flow: 'z_L → Diffusion Network → r → z_L − r → z_SR',
    shape: '潜变量 4×64×64；r 与 z_L 同形状',
    feedback: 'U-Net 只输出一个残差 r，直接相减——这正是本文要改的地方。',
  },
  {
    key: 'fidesr',
    label: '(c) FiDeSR',
    span: [0.67, 0.92],
    title: '潜空间：再补一道 Δr',
    flow: '[z_L, r] → 1×1 Conv → RRDB 密集块 → 1×1 Conv → Δr → r′ = r + Δr → z_r = z_L − r′',
    shape: '输入 8×64×64（z_L 与 r 拼接）→ 中间通道 → 回到 4×64×64',
    feedback: 'r 当作强初值，LRRB 学一个稠密修正 Δr；形状与 r 对齐，所以能逐元素相加。',
  },
];

export function Ch3Arch(_props: WidgetProps) {
  const [sel, setSel] = useState<Path>('fidesr');
  const cur = ROWS.find(r => r.key === sel)!;

  return (
    <div className="fd-split" style={{ gridTemplateColumns: 'minmax(0,1.12fr) minmax(0,1fr)' }}>
      <div className="fd-stage" style={{ padding: 12 }}>
        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#fbfaf4' }}>
          <img src="./images/figure-4.png" alt="论文 Figure 4：ESRGAN、PiSA-SR 与 FiDeSR 三条管线的对比" style={{ display: 'block', width: '100%' }} />
          <div style={{
            position: 'absolute', left: '3%', width: '94%',
            top: `${cur.span[0] * 100}%`, height: `${(cur.span[1] - cur.span[0]) * 100}%`,
            border: '4px solid #f07e47', borderRadius: 10, transition: 'top 200ms ease, height 200ms ease',
          }} />
        </div>
        <div className="fd-hint" style={{ position: 'static', marginTop: 8, background: 'transparent', padding: 0 }}>
          原文 Figure 4：三条管线只差中间那一段。
        </div>
      </div>

      <aside className="fd-side">
        <div className="fd-overline">LRRB 插在哪儿</div>
        <div className="fd-tags">
          {ROWS.map(r => (
            <button key={r.key} className={`fd-tag ${sel === r.key ? 'is-active' : ''}`} onClick={() => setSel(r.key)} aria-pressed={sel === r.key}>{r.label}</button>
          ))}
        </div>
        <div className="fd-readout" style={{ borderBottom: 'none' }}><b>{cur.title}</b></div>
        <p className="fd-note" style={{ color: '#3c5063' }}>{cur.flow}</p>
        <div className="fd-readout"><span style={{ whiteSpace: 'nowrap' }}>形状</span><b style={{ fontSize: 'var(--ppt-body-text)', textAlign: 'right' }}>{cur.shape}</b></div>
        <div className="fd-readout"><span>HF 噪声预测误差（平均 MSE）</span><b>{sel === 'fidesr' ? '0.1032' : '0.1049'}</b></div>
        <p className={`fd-feedback ${sel === 'fidesr' ? 'is-success' : 'is-mid'}`}>{cur.feedback}</p>
        <p className="fd-note">误差取自 Table 3；4×64×64 按 SD2.1 推算，RRDB 块数未报告。</p>
      </aside>
    </div>
  );
}
