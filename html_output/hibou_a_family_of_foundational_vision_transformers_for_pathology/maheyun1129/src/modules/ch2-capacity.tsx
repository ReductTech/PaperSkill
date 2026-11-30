import React, { useState } from 'react';
import { Figure } from '../components/Figure';
import { FieldDesk, GUIDE, GuideBook } from './field-guide-kit';

type Variant = 'B' | 'L';
const variants = {
  B: {
    name: 'Hibou-B',
    patches: '5.12 亿',
    iterations: '50 万',
    gpu: '8 × A100-80G',
    patchRatio: .512,
    iterationRatio: .5 / 1.175,
  },
  L: {
    name: 'Hibou-L',
    patches: '12 亿',
    iterations: '117.5 万',
    gpu: '32 × A100-40G',
    patchRatio: 1,
    iterationRatio: 1,
  },
} as const;

export function Ch2Capacity() {
  const [variant, setVariant] = useState<Variant>('L');
  const data = variants[variant];
  return (
    <div className="hibou-capacity-layout">
      <section className="hibou-capacity-figure">
        <Figure src="./images/figure-2.png" alt="论文图 2：306400 个病例经切片与图像块预算进入 Hibou-L 和 Hibou-B" />
      </section>
      <section className="hibou-capacity-desk">
        <svg viewBox="0 0 1472 622" aria-hidden="true">
          <FieldDesk />
          <GuideBook x={80} y={260} w={330} h={200} label="Hibou-B" selected={variant === 'B'} color="#7f986f" />
          <GuideBook x={470} y={260} w={330} h={200} label="Hibou-L" selected={variant === 'L'} color="#587366" />
          <path d={`M430 360 H${variant === 'B' ? 470 : 800}`} stroke={GUIDE.orange} strokeWidth="7" strokeLinecap="round" />
          <circle cx={variant === 'B' ? 440 : 790} cy="360" r="13" fill={GUIDE.orange} />
          <text x="86" y="592" fontSize="28" fontWeight="760" fill={GUIDE.ink}>唯一样本训练中仅采样一次</text>
        </svg>
        <div className="hibou-capacity-buttons" role="group" aria-label="选择 Hibou 模型">
          {(['B', 'L'] as Variant[]).map(item => (
            <button key={item} className={variant === item ? 'is-selected' : ''} aria-pressed={variant === item} onClick={() => setVariant(item)}>
              {variants[item].name}
            </button>
          ))}
        </div>
      </section>
      <aside className="hibou-capacity-readout">
        <strong>{data.name}</strong>
        <div className="hibou-capacity-stat">
          <span>训练 patch</span><b>{data.patches}</b>
          <i><em style={{ width: `${data.patchRatio * 100}%` }} /></i>
        </div>
        <div className="hibou-capacity-stat">
          <span>迭代次数</span><b>{data.iterations}</b>
          <i><em style={{ width: `${data.iterationRatio * 100}%` }} /></i>
        </div>
        <div className="hibou-two-facts">
          <div><span>硬件</span><b>{data.gpu}</b></div>
          <div><span>总 batch</span><b>1024</b></div>
        </div>
        <div className="hibou-feedback is-current" aria-live="polite">
          {variant === 'B' ? '较小预算：5.12 亿个唯一样本，训练 50 万次迭代。' : '较大预算：12 亿个唯一样本，训练 117.5 万次迭代。'}
        </div>
      </aside>
    </div>
  );
}
