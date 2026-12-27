import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

import { FoldNote } from './ui-fold';
/**
 * 章节 3：pre-LN 的编码器块，L 层堆叠；class token 的表征如何逐层吸收全图信息。
 * 右侧收敛模型是示意：真实各层注意力权重不同、并不均匀。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';
const START = '#9fb0c8';
const TARGET = '#3f7f5a';

type Part = 'ln' | 'msa' | 'mlp' | 'res' | null;

const DESC: Record<string, string> = {
  ln: 'LN：对每个 token 的 D 维向量归一化。ViT 放在子层之前（Pre-LN）；原始 Transformer 放在残差相加之后（Post-LN）。',
  msa: 'MSA：197 个 token 两两算注意力，A 是 197×197 的矩阵 —— 这就是「全局」的来源。',
  mlp: 'MLP：两层全连接（D→3072→D），GELU 激活，逐 token 独立计算。',
  res: '残差：把子层输出加回输入，形状必须都是 (N+1)×D。',
};

function mixHex(a: string, b: string, t: number): string {
  const p = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const [r1, g1, b1] = p(a);
  const [r2, g2, b2] = p(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t);
  const h = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${h(c(r1, r2))}${h(c(g1, g2))}${h(c(b1, b2))}`;
}

export function S06Encoder() {
  const [layers, setLayers] = useState(2);
  const [part, setPart] = useState<Part>(null);

  const blended = Array.from({ length: layers }).reduce<string>((acc) => mixHex(acc, TARGET, 0.25), START);
  const stay = Math.pow(0.75, layers);

  const stroke = (key: Part) => (part === key ? BLUE : LINE);
  const width = (key: Part) => (part === key ? 3.5 : 1.6);

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 40, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <svg viewBox="0 0 520 560" style={{ flex: '0 0 auto', width: 520, height: 560 }} role="img"
        aria-label="Transformer 编码器块结构">
        <defs>
          <marker id="arrow6" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill={MUTED} />
          </marker>
        </defs>
        <rect x="0" y="0" width="520" height="560" fill="#f5f8f0" rx="12" />

        <text x={290} y={30} fontSize="22" fill={MUTED} textAnchor="middle">× L 层，每层结构相同</text>

        {/* 旁注：Pre-LN —— 图上 LN 画在子层之前，与原版 Transformer 的 Post-LN 相反 */}
        <rect x={14} y={58} width={168} height={68} rx="9" fill="#ffffff" stroke={LINE} strokeDasharray="6 4" />
        <text x={26} y={84} fontSize="19" fill={BLUE} fontWeight="700">Pre-LN</text>
        <text x={26} y={108} fontSize="15" fill={MUTED}>LN 在子层之前</text>

        <rect x={170} y={470} width={240} height={44} rx="8" fill="#ffffff" stroke={stroke('ln')} strokeWidth={width('ln')}
          style={{ cursor: 'pointer' }} onClick={() => setPart('ln')} />
        <text x={290} y={500} fontSize="24" fill={INK} textAnchor="middle" style={{ cursor: 'pointer' }} onClick={() => setPart('ln')}>LayerNorm</text>

        <line x1={290} y1={470} x2={290} y2={456} stroke={MUTED} strokeWidth="2" markerEnd="url(#arrow6)" />

        <rect x={170} y={390} width={240} height={66} rx="8" fill="#e8f0fb" stroke={stroke('msa')} strokeWidth={width('msa')}
          style={{ cursor: 'pointer' }} onClick={() => setPart('msa')} />
        <text x={290} y={432} fontSize="26" fill={INK} textAnchor="middle" fontWeight="700" style={{ cursor: 'pointer' }} onClick={() => setPart('msa')}>多头自注意力</text>

        <line x1={290} y1={390} x2={290} y2={376} stroke={MUTED} strokeWidth="2" markerEnd="url(#arrow6)" />
        <circle cx={290} cy={360} r={16} fill="#ffffff" stroke={stroke('res')} strokeWidth={width('res')}
          style={{ cursor: 'pointer' }} onClick={() => setPart('res')} />
        <text x={290} y={366} fontSize="22" fill={INK} textAnchor="middle" style={{ cursor: 'pointer' }} onClick={() => setPart('res')}>+</text>

        <line x1={290} y1={344} x2={290} y2={334} stroke={MUTED} strokeWidth="2" />
        <rect x={170} y={290} width={240} height={44} rx="8" fill="#ffffff" stroke={stroke('ln')} strokeWidth={width('ln')}
          style={{ cursor: 'pointer' }} onClick={() => setPart('ln')} />
        <text x={290} y={320} fontSize="24" fill={INK} textAnchor="middle" style={{ cursor: 'pointer' }} onClick={() => setPart('ln')}>LayerNorm</text>

        <line x1={290} y1={334} x2={290} y2={290} stroke={MUTED} strokeWidth="2" markerEnd="url(#arrow6)" />

        <rect x={170} y={210} width={240} height={66} rx="8" fill="#e8f0fb" stroke={stroke('mlp')} strokeWidth={width('mlp')}
          style={{ cursor: 'pointer' }} onClick={() => setPart('mlp')} />
        <text x={290} y={252} fontSize="26" fill={INK} textAnchor="middle" fontWeight="700" style={{ cursor: 'pointer' }} onClick={() => setPart('mlp')}>MLP</text>

        <line x1={290} y1={210} x2={290} y2={196} stroke={MUTED} strokeWidth="2" markerEnd="url(#arrow6)" />
        <circle cx={290} cy={180} r={16} fill="#ffffff" stroke={stroke('res')} strokeWidth={width('res')}
          style={{ cursor: 'pointer' }} onClick={() => setPart('res')} />
        <text x={290} y={186} fontSize="22" fill={INK} textAnchor="middle" style={{ cursor: 'pointer' }} onClick={() => setPart('res')}>+</text>

        <line x1={290} y1={164} x2={290} y2={110} stroke={MUTED} strokeWidth="2" markerEnd="url(#arrow6)" />
        <text x={310} y={106} fontSize="24" fill={BLUE} fontWeight="700">zℓ</text>

        {/* 残差旁路 */}
        <path d="M150 492 L96 492 L96 360 L270 360" fill="none" stroke={stroke('res')} strokeWidth="2" strokeDasharray="7 5" />
        <path d="M150 232 L96 232 L96 180 L270 180" fill="none" stroke={stroke('res')} strokeWidth="2" strokeDasharray="7 5" />

        <text x={290} y={548} fontSize="22" fill={MUTED} textAnchor="middle">输入：197 个 token，每个 768 维</text>

        <rect x={16} y={16} width={120} height={34} rx="8" fill="#ffffff" stroke={LINE} />
        <text x={76} y={40} fontSize="20" fill={MUTED} textAnchor="middle">点组件</text>
      </svg>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
        <div style={{ fontSize: 34, color: INK, fontWeight: 700, lineHeight: 1.25 }}>
          主持人逐轮听完全场，最后交出自己的笔记：<span style={{ color: BLUE }}>y = LN(z<sub>L</sub><sup>0</sup>)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 84, height: 84, borderRadius: 10, background: START, border: `2px solid ${LINE}` }} />
            <div style={{ fontSize: 20, color: MUTED, marginTop: 6 }}>输入 z₀⁰</div>
          </div>
          <div style={{ fontSize: 30, color: MUTED }}>→</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 96, height: 96, borderRadius: 10, background: blended,
              border: `2px solid ${ORANGE}`, display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: '#fff', fontSize: 20, fontWeight: 700,
            }}>
              z<sub>L</sub><sup>0</sup>
            </div>
            <div style={{ fontSize: 20, color: MUTED, marginTop: 6 }}>第 {layers} 层后</div>
          </div>
          <div style={{ fontSize: 26, color: INK, lineHeight: 1.45 }}>
            颜色 = class token 目前混合到的整图信息（示意）
            <div style={{ fontSize: 21, color: MUTED, marginTop: 2 }}>分类器只读这一个向量</div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: MUTED, marginBottom: 6 }}>
            <span>已混合进 class token 的信息</span>
            <span style={{ color: INK, fontWeight: 700 }}>{Math.round((1 - stay) * 100)}%</span>
          </div>
          <div style={{ position: 'relative', height: 30, background: '#e6ebf3', borderRadius: 6 }}>
            <div style={{
              width: `${Math.min(100, (1 - stay) * 100)}%`, height: '100%',
              background: layers === 1 ? BLUE : GREEN, borderRadius: 6,
            }} />
            <div style={{
              position: 'absolute', left: `calc(${Math.min(100, (1 - stay) * 100)}% - 2px)`,
              top: 0, width: 4, height: 30, background: ORANGE, borderRadius: 2,
            }} />
          </div>
        </div>

        <div style={{ fontSize: 28, lineHeight: 1.4, color: layers === 1 ? BLUE : GREEN }}>
          {layers === 1
            ? '一层就把全图平均进来：曲线的第一段最陡'
            : layers >= 8
            ? '第 8 层以后几乎不变：加深只是在微调'
            : '越往后变化越小，但注意力权重每层都重新算'}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, color: INK }}>
          <span>层数</span>
          <input type="range" min={1} max={12} step={1} value={layers}
            onChange={(e) => setLayers(Number(e.target.value))}
            style={{ flex: 1, accentColor: BLUE }} aria-label="编码器层数" />
          <span style={{ width: 46, textAlign: 'right', fontWeight: 700 }}>{layers}</span>
        </div>

        <div style={{ fontSize: 26, color: INK, minHeight: 76, lineHeight: 1.45 }}>
          {part ? DESC[part] : (
            <span style={{ color: MUTED }}>
              点左侧的 LayerNorm / MSA / MLP / ⊕ 查看形状怎么流：全部保持
              {' '}<SymbolHint meaning="(N+1)×D：197 个 token，每个 768 维。">(N+1)×D</SymbolHint>
              {' '}不变。
            </span>
          )}
        </div>
        <div style={{ fontSize: 22, color: MUTED }}>
          收敛是示意模型：每层向整图平均色混合 25%。真实的各层注意力并不均匀。
        </div>
      </div>

      <FoldNote
        label="附录 · 论文 Figure 7"
        items={[
          "Pre-LN vs Post-LN：ViT §3.1 原文是「Layernorm is applied before every block」，即 Pre-LN；原始 Transformer 把 LN 放在残差相加之后（Post-LN）。差别在主干路径上有没有归一化 —— Pre-LN 的残差通路是直的，深层更好训、对 warmup 不敏感，这是 ViT 能直接堆 12/24 层的前提之一。论文本身没做 Pre/Post 对照，此条是结构层面的通用结论。",
          "class token 一层就拿到全局信息，但浅层仍有部分注意力头只做局部交互。",
        ]}
      >
          <div style={{ display: 'flex', gap: 18, alignItems: 'flex-end', margin: '10px 0 12px' }}>
            {[
              { src: './images/figure-7-left.png', h: 196, note: '左：第一条投影的 28 个主成分' },
              { src: './images/figure-7-mid.png', h: 196, note: '中：位置嵌入的余弦相似度' },
              { src: './images/figure-7-right.png', h: 196, note: '右：按层与头统计的注意力距离' },
            ].map((f) => (
              <div key={f.src} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <img src={f.src} alt={f.note} style={{ height: f.h, display: 'block' }} />
                <div style={{ fontSize: 18, color: '#68778f' }}>{f.note}</div>
              </div>
            ))}
          </div>

      </FoldNote>
    </div>
  );
}
