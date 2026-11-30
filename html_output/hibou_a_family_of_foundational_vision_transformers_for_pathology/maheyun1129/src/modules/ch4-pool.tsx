import React, { useMemo, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { FieldDesk, GUIDE, SpecimenCard, WaxPin } from './field-guide-kit';

const features = [
  [0.92, 0.18, -0.12, 0.10],
  [0.78, 0.52, 0.08, -0.18],
  [0.14, 0.21, 0.92, 0.12],
  [-0.28, 0.08, 0.79, 0.23],
  [0.24, -0.61, 0.12, 0.84],
  [-0.10, 0.76, -0.16, 0.71],
];
const tau = .8;

function softmax(values: number[]) {
  const exponents = values.map(value => Math.exp(value / tau));
  const total = exponents.reduce((sum, value) => sum + value, 0);
  return exponents.map(value => value / total);
}

export function Ch4Pool() {
  const [focus, setFocus] = useState(1);
  const scores = features.map(feature => feature.reduce((sum, value, index) => sum + value * features[focus][index], 0));
  const weights = softmax(scores);
  const pooled = [0, 1, 2, 3].map(index => features.reduce((sum, feature, card) => sum + feature[index] * weights[card], 0));
  const directionA = pooled[0] + pooled[1] + pooled[3] * .3;
  const directionB = pooled[2] - pooled[1] * .15 + pooled[3] * .2;
  const subtype = directionA >= directionB ? 'A' : 'B';
  const maxWeight = Math.max(...weights);
  const feedback = maxWeight < .35
    ? '证据分散：整张 slide 的信息被共同汇总。'
    : '焦点 patch 被放大，但其他 patch 仍保留非零权重。';
  const cards = features.map((_, index) => ({
    id: index,
    x: 66 + (index % 3) * 292,
    y: 88 + Math.floor(index / 3) * 205,
  }));
  return (
    <div className="hibou-pool-layout">
      <div className="hibou-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`选择第 ${focus + 1} 个 patch 后，注意力权重和池化特征更新`}>
          <FieldDesk />
          <text x="62" y="60" fontSize="28" fontWeight="760" fill={GUIDE.ink}>一张 WSI 的 patch 图鉴页</text>
          {cards.map(card => (
            <g
              key={card.id}
              role="button"
              tabIndex={0}
              aria-label={`重点观察第 ${card.id + 1} 个 patch`}
              onClick={() => setFocus(card.id)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setFocus(card.id);
                }
              }}
              className="hibou-svg-button"
            >
              <SpecimenCard
                x={card.x}
                y={card.y}
                w={202}
                h={154}
                variant={card.id % 3}
                label={`patch ${card.id + 1}`}
                selected={focus === card.id}
                faded={focus !== card.id && weights[card.id] < .09}
              />
              <rect x={card.x + 178} y={card.y + 143 - weights[card.id] * 120} width="18" height={weights[card.id] * 120} rx="4" fill={GUIDE.blue} opacity=".8" />
              {focus === card.id ? <WaxPin x={card.x + 18} y={card.y + 17} /> : null}
            </g>
          ))}
          <rect x="940" y="82" width="490" height="454" rx="16" fill="#fbf8ef" stroke="#d5cdbd" />
          <text x="1185" y="130" textAnchor="middle" fontSize="34" fontWeight="780" fill={GUIDE.ink}>池化后的 slide 特征</text>
          {pooled.map((value, index) => (
            <g key={index}>
              <rect x={1000 + index * 98} y="216" width="58" height="146" rx="10" fill="#e9ece5" />
              <rect
                x={1000 + index * 98}
                y={362 - Math.max(0, value + .4) / 1.3 * 146}
                width="58"
                height={Math.max(0, value + .4) / 1.3 * 146}
                rx="10"
                fill={index === focus % 4 ? GUIDE.orange : GUIDE.blue}
                opacity=".82"
              />
              <text x={1029 + index * 98} y="397" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>z{index + 1}</text>
            </g>
          ))}
          <path d={`M1100 476 H${subtype === 'A' ? 1040 : 1300}`} stroke={GUIDE.green} strokeWidth="7" strokeLinecap="round" markerEnd="url(#pool-arrow)" />
          <defs><marker id="pool-arrow" markerWidth="10" markerHeight="10" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill={GUIDE.green} /></marker></defs>
          <text x="1185" y="520" textAnchor="middle" fontSize="44" fontWeight="820" fill={GUIDE.green}>判断方向 {subtype}</text>
        </svg>
      </div>
      <aside className="hibou-pool-console">
        <div className="hibou-attention-summary">
          <span>最大注意力权重</span>
          <strong>{maxWeight.toFixed(2)}</strong>
        </div>
        <div className="hibou-teaching-formula is-stacked">
          <div>
            <SymbolHint meaning="α_k：第 k 个 patch 在 softmax 后的注意力权重。">α<sub>k</sub></SymbolHint>
            {' = softmax('}
            <SymbolHint meaning="s_k：第 k 个 patch 与当前查询的相似分数。">s<sub>k</sub></SymbolHint>
            {' / '}
            <SymbolHint meaning="τ：教学示例中的 softmax 温度，固定为 0.8。">τ</SymbolHint>
            {')'}
          </div>
          <div>
            <SymbolHint meaning="z：汇总后的 slide 特征。">z</SymbolHint>
            {' = Σ '}
            <SymbolHint meaning="α_k：第 k 个 patch 的注意力权重。">α<sub>k</sub></SymbolHint>
            <SymbolHint meaning="f_k：第 k 个 patch 的冻结特征向量。">f<sub>k</sub></SymbolHint>
          </div>
        </div>
        <div className="hibou-feedback is-success" aria-live="polite">{feedback}</div>
        <p>冻结 patch 特征；只训练池化与分类头。</p>
        <small>教学形式化；论文未印出公式或注意力值。</small>
      </aside>
    </div>
  );
}
