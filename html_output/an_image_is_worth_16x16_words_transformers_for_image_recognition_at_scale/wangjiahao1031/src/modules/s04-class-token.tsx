import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

import { FoldNote } from './ui-fold';
/**
 * 章节 2：class token 单独成一页 —— 它是什么、站在序列哪里、凭什么能把整图信息收进来。
 * 注意力权重只画趋势（浅层集中、深层铺开），真实权重由训练决定，页面明确标注"示意"。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';

const N = 8; // 示意用的 patch 个数

/** 示意权重：浅层挤在少数几块上，深层铺满整排；只表达趋势，不是真实读数。 */
function weightAt(layer: number, i: number): number {
  const spread = 0.85 + layer * 0.55;
  const center = 3.1;
  const d = Math.abs(i - center) / spread;
  return Math.exp(-d * d);
}

export function S04ClassToken() {
  const [layer, setLayer] = useState(6);

  const raw = Array.from({ length: N }).map((_, i) => weightAt(layer, i));
  const sum = raw.reduce((a, b) => a + b, 0);
  const w = raw.map((v) => v / sum);
  const peak = Math.max(...w);

  const phase =
    layer <= 3
      ? '浅层：权重还挤在少数几块上'
      : layer <= 8
      ? '中层：开始向整排铺开'
      : '深层：几乎覆盖全图';

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 24, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      {/* 左：序列与信息汇聚 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <div style={{ fontSize: 27, fontWeight: 700, color: INK }}>主持人手里没有照片，只负责听完整个会场</div>
          <div style={{ fontSize: 19, color: MUTED }}>箭头粗细 = 注意力（示意）</div>
        </div>

        <svg viewBox="0 0 820 296" style={{ width: '100%', maxWidth: 820, height: 296, display: 'block' }}
          role="img" aria-label={`第 ${layer} 层时 class token 对各 patch 的注意力示意`}>
          <rect x="0" y="0" width="820" height="296" fill="#fbfcfe" rx="12" />

          {/* class token */}
          <rect x="342" y="10" width="136" height="78" rx="10" fill="#fff2e8" stroke={ORANGE} strokeWidth="3.5" />
          <text x="410" y="44" fontSize="20" fill="#92400e" textAnchor="middle" fontWeight="700">class</text>
          <text x="410" y="70" fontSize="18" fill="#92400e" textAnchor="middle">z₀</text>
          <text x="492" y="38" fontSize="18" fill={MUTED}>一位主持人，D 维</text>
          <text x="492" y="64" fontSize="18" fill={MUTED}>手里没有自己的照片</text>

          {/* 汇聚箭头 */}
          {w.map((v, i) => {
            const x = 26 + i * 96 + 43;
            return (
              <line key={i} x1={x} y1={180} x2={410} y2={92}
                stroke={GREEN} strokeWidth={1.2 + (v / peak) * 7}
                opacity={0.16 + (v / peak) * 0.7} strokeLinecap="round" />
            );
          })}

          {/* patch 行 */}
          {Array.from({ length: N }).map((_, i) => {
            const x = 26 + i * 96;
            const strong = w[i] / peak > 0.55;
            return (
              <g key={i}>
                <rect x={x} y={180} width={86} height={80} rx="7"
                  fill={strong ? '#e7f5ee' : '#eef2f8'} stroke={strong ? GREEN : LINE} strokeWidth={strong ? 2.5 : 1.4} />
                <text x={x + 43} y={216} fontSize="18" fill={MUTED} textAnchor="middle">p{i + 1}</text>
                <text x={x + 43} y={242} fontSize="17" fill={strong ? GREEN : MUTED} textAnchor="middle">
                  {(w[i] * 100).toFixed(0)}%
                </text>
              </g>
            );
          })}

          <text x="22" y="288" fontSize="18" fill={MUTED}>
            每层都做同一件事：第 0 位的新状态 = 全部位置 V 的加权和，权重由内容算出来，不是固定 1/N
          </text>
        </svg>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 21, color: MUTED, whiteSpace: 'nowrap' }}>层数 ℓ = {layer}</span>
          <input type="range" min={1} max={12} step={1} value={layer}
            onChange={(e) => setLayer(Number(e.target.value))}
            aria-label="编码器层数"
            style={{ flex: 1, maxWidth: 360, accentColor: BLUE }} />
          <span style={{ fontSize: 20, color: layer >= 9 ? GREEN : INK }}>{phase}</span>
        </div>

        <div style={{ marginTop: 'auto', fontSize: 19, color: MUTED, lineHeight: 1.4 }}>
          「注意力距离随深度增加」有原文依据（§4.5）；逐块百分比是示意的，论文未给 class token 的逐层注意力读数。
        </div>
      </div>

      {/* 右：三张说明卡 */}
      <div style={{ flex: '0 0 520px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ border: `2px solid ${LINE}`, borderRadius: 12, padding: '10px 16px', background: '#fff' }}>
          <div style={{ fontSize: 23, fontWeight: 700, color: ORANGE }}>身份：一位没有照片的主持人</div>
          <div style={{ fontSize: 20, color: INK, lineHeight: 1.42, marginTop: 2 }}>
            x<sub>class</sub> ∈ ℝ<sup>D</sup> 是训练出来的向量，初始值不带任何图像内容 —— 不是哪张小张里的像素，也不是类别标签的编码。
          </div>
        </div>

        <div style={{ border: `2px solid ${LINE}`, borderRadius: 12, padding: '10px 16px', background: '#fff' }}>
          <div style={{ fontSize: 23, fontWeight: 700, color: BLUE }}>位置：坐第 0 把椅子，在投影之后</div>
          <div style={{ fontSize: 20, color: INK, lineHeight: 1.42, marginTop: 2 }}>
            先有 196 个 patch 乘 <SymbolHint meaning="E：patch 的线性投影矩阵。">E</SymbolHint> 得到 embedding，再把它
            <span style={{ fontWeight: 700 }}> prepend </span>到最前面。它不经过 E，本身就是 D 维。
          </div>
        </div>

        <div style={{ border: `2px solid ${LINE}`, borderRadius: 12, padding: '10px 16px', background: '#fff' }}>
          <div style={{ fontSize: 23, fontWeight: 700, color: GREEN }}>读出：散会时只交他这一份笔记</div>
          <div style={{ fontSize: 20, color: INK, lineHeight: 1.42, marginTop: 2 }}>
            y = LN(z<sub>L</sub><sup>0</sup>)，接分类头 ——{' '}
            <span style={{ fontWeight: 700, color: ORANGE }}>预训练：1 隐层 MLP + tanh</span>
            <span style={{ color: MUTED }}> → </span>
            <span style={{ fontWeight: 700, color: GREEN }}>微调：整段换成单个线性层</span>。
            其余 196 个 patch 的输出不直接进分类器。
          </div>
        </div>

        <div style={{ border: `2px dashed ${LINE}`, borderRadius: 12, padding: '9px 16px', background: '#fbfcfe' }}>
          <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.42 }}>
            与 ResNet 的全局平均池化是同一个位置的对手：GAP 把 196 个向量直接平均，class token 是
            <span style={{ color: INK }}>学出来的加权和</span>。
          </div>
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        items={[
          "附录 D.3：最初用 patch embedding + 全局平均池化（GAP）+ 线性分类器，效果很差；但作者查明原因既不是多了一个 token，也不是 GAP 本身，而是学习率不匹配（Figure 9：CLS 用 8e-4、GAP 用 3e-4）。",
          "class token 不是视觉任务的必需品：论文用它是为了「尽量贴近原始 Transformer」，它继承自 BERT 的 [class]。",
          "它的价值在于「一个固定的汇总槽位」，而不是某种视觉先验；换成 GAP 调好学习率也能接近。",
        ]}
      />
    </div>
  );
}
