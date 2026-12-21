import React, { useMemo, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

const features = Array.from({ length: 25 }, (_, i) => [
  ((i * 7) % 11) / 10,
  ((i * 13) % 17) / 16,
  ((i * 5) % 19) / 18,
  ((i * 11) % 23) / 22,
]);
const positions = Array.from({ length: 25 }, (_, i) => ({ x: 44 + (i % 5) * 92, y: 50 + Math.floor(i / 5) * 92 }));

export function DhAttention() {
  const [query, setQuery] = useState(12);
  const calc = useMemo(() => {
    const q = features[query];
    const scores = features.map(k => (q[0] * k[0] + q[1] * k[1] + q[2] * k[2] + q[3] * k[3]) / 2);
    const max = Math.max(...scores);
    const exp = scores.map(v => Math.exp(v - max));
    const denom = exp.reduce((a, b) => a + b, 0);
    const weights = exp.map(v => v / denom);
    const output = [0, 1, 2].map(channel => weights.reduce((sum, weight, i) => sum + weight * features[i][channel], 0) / 3);
    return { scores, weights, output };
  }, [query]);
  const top = calc.weights.map((w, i) => ({ w, i })).sort((a, b) => b.w - a.w).slice(0, 5);
  const qp = positions[query];
  const color = `rgb(${calc.output.map(v => Math.round(80 + v * 150)).join(',')})`;
  const maxWeight = top[0].w;
  return <div className="dh-page dh-attn-page">
    <div className="dh-attn-scene">
      <svg viewBox="0 0 500 520" role="group" aria-label={`选择查询图块 ${query + 1}，计算它与 25 个键图块的注意力权重`}>
        {top.slice(1).map(({ i }) => <line key={i} x1={qp.x + 30} y1={qp.y + 30} x2={positions[i].x + 30} y2={positions[i].y + 30} stroke="#27446e" strokeWidth={2 + calc.weights[i] * 150} strokeLinecap="round" opacity=".45" />)}
        {positions.map((p, i) => {
          const c = features[i].slice(0, 3).map(v => Math.round(90 + v * 145));
          return <g key={i} role="button" tabIndex={0} aria-label={`查询图块 ${i + 1}，权重 ${(calc.weights[i] * 100).toFixed(1)}%`} className="dh-attn-tile"
            onClick={() => setQuery(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setQuery(i); } }}>
            <rect x={p.x} y={p.y} width="60" height="60" rx="11" fill={`rgb(${c.join(',')})`} stroke={i === query ? '#f07e47' : '#ffffff'} strokeWidth={i === query ? 7 : 3} />
            <circle cx={p.x + 24 + (i % 3) * 6} cy={p.y + 25} r="6" fill="#21324a" opacity=".45" />
            {i === query && <text x={p.x + 30} y={p.y + 39} textAnchor="middle" fontSize="20" fontWeight="900" fill="#21324a">Q</text>}
          </g>;
        })}
      </svg>
      <div className="dh-attn-hint">点击任意图块，把它设为查询 Q；线越粗，归一化注意力权重越大。</div>
    </div>
    <div className="dh-attn-panel">
      <div className="dh-formula-card">
        <strong><SymbolHint meaning="Q：查询矩阵，给出当前图块想寻找什么证据。">Q</SymbolHint><SymbolHint meaning="Kᵀ：键矩阵的转置，每个键表示一个可被匹配的图块。">Kᵀ</SymbolHint> / √<SymbolHint meaning="dₖ：键向量的维度；此演示为 4，所以缩放因子是 2。">dₖ</SymbolHint></strong>
        <span>Attention(Q,K,V) = Softmax(QKᵀ/√dₖ) <SymbolHint meaning="V：值矩阵；注意力权重最终用来平均这些值向量。">V</SymbolHint></span>
      </div>
      <div className="dh-weight-head"><span>与查询 #{query + 1} 最相似的 5 个键</span><b>集中度 {(maxWeight * 100).toFixed(1)}%</b></div>
      <div className="dh-weight-list">
        {top.map(({ i, w }) => <div className="dh-weight-row" key={i}>
          <span>图块 {i + 1}</span><div><i style={{ width: `${Math.max(3, w / maxWeight * 100)}%` }} /></div><b>{(w * 100).toFixed(1)}%</b>
        </div>)}
      </div>
      <div className="dh-output-row"><span>加权混合后的 V</span><i style={{ background: color }} /><b>{color}</b></div>
      <div className={`dh-feedback ${maxWeight > .42 ? 'is-info' : ''}`}>{maxWeight > .42 ? '少数图块拿走大部分权重：输出主要汇总这些证据。' : '权重分散在多个图块：输出汇总更广的全局上下文。'}</div>
      <div className="dh-synthetic">四维 Q/K/V 是合成教学数值，用于精确复现公式，并非论文实测注意力。</div>
    </div>
  </div>;
}
