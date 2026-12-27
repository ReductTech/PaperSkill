import React, { useState } from 'react';
import { FoldNote } from './ui-fold';

/**
 * 第 5 章：算力与精度。按“只留关键对比”的要求，从 Table 6 的 18 个配置里
 * 只保留能说明结论的 3 个点：纯 ViT-B/16、R50+ViT-B/16、ResNet152x2。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const RED = '#c43f52';
const PURPLE = '#7c3aed';
const ORANGE = '#f07e47';

type Pt = { n: string; x: number; y: number; color: string; note: string };

const POINTS: Pt[] = [
  { n: 'ViT-B/16', x: 224, y: 84.15, color: BLUE, note: '纯 Transformer，图像直接切块' },
  { n: 'R50+ViT-B/16', x: 274, y: 85.58, color: PURPLE, note: '先过 ResNet50 再切块' },
  { n: 'ResNet152x2', x: 563, y: 84.97, color: RED, note: '纯卷积基线' },
];

const CONCLUSIONS = [
  { key: 'same', tag: '同精度比算力', big: '2.5×', text: 'ViT-B/16 到 84.15 只用 224 exaFLOPs；ResNet152x2 到 84.97 要 563 —— 多花一倍半算力换 0.82 分。' },
  { key: 'small', tag: '小预算比精度', big: '+1.43', text: '预算 250 上下时 hybrid 最高：R50+ViT-B/16 85.58 @274，比同量级纯 ViT-B/16 高 1.43 分。' },
];

const XMIN = Math.log10(150);
const XMAX = Math.log10(700);
const xOf = (v: number) => 130 + ((Math.log10(v) - XMIN) / (XMAX - XMIN)) * 560;
const yOf = (v: number) => 360 - ((v - 82) / 5) * 300;

export function S11ComputeCurve() {
  const [focus, setFocus] = useState('same');

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 34, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ flex: '0 0 auto', width: 760, display: 'flex', flexDirection: 'column' }}>
        <svg viewBox="0 0 740 420" style={{ width: 750, height: 420 }} role="img"
          aria-label="三个关键配置的预训练算力与 ImageNet 精度">
          <line x1={110} y1={360} x2={710} y2={360} stroke={LINE} strokeWidth="2" />
          <line x1={110} y1={360} x2={110} y2={60} stroke={LINE} strokeWidth="2" />
          {[150, 250, 400, 650].map((t) => (
            <g key={t}>
              <line x1={xOf(t)} y1={360} x2={xOf(t)} y2={367} stroke={LINE} strokeWidth="2" />
              <text x={xOf(t)} y={388} fontSize="18" fill={MUTED} textAnchor="middle">{t}</text>
            </g>
          ))}
          {[83, 84, 85].map((t) => (
            <g key={t}>
              <line x1={104} y1={yOf(t)} x2={710} y2={yOf(t)} stroke={LINE} strokeDasharray="5 5" strokeWidth="1.2" />
              <text x={96} y={yOf(t) + 6} fontSize="18" fill={MUTED} textAnchor="end">{t}</text>
            </g>
          ))}
          <text x={410} y={412} fontSize="18" fill={MUTED} textAnchor="middle">预训练算力（exaFLOPs，对数轴）</text>
          <text x={112} y={44} fontSize="18" fill={MUTED}>ImageNet top-1（%）</text>

          {POINTS.map((p) => {
            const hot = (focus === 'same' && (p.n === 'ViT-B/16' || p.n === 'ResNet152x2'))
              || (focus === 'small' && (p.n === 'ViT-B/16' || p.n === 'R50+ViT-B/16'));
            return (
              <g key={p.n}>
                <circle cx={xOf(p.x)} cy={yOf(p.y)} r={hot ? 13 : 9} fill={p.color}
                  stroke={hot ? ORANGE : '#ffffff'} strokeWidth={hot ? 4 : 2} />
                <text x={xOf(p.x)} y={yOf(p.y) - 22} fontSize="20" fontWeight="700" fill={p.color} textAnchor="middle">
                  {p.y.toFixed(2)}
                </text>
                <text x={xOf(p.x) + 18} y={yOf(p.y) + 7} fontSize="19" fill={MUTED} textAnchor="start">{p.n}</text>
              </g>
            );
          })}
        </svg>

        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.5 }}>
          前提：JFT-300M 预训练 7 epoch，ImageNet 微调后 top-1，算力为预训练总量；单点即一次独立训练，未做插值。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 26, color: MUTED }}>18 个配置里，只看这两条结论</div>

        {CONCLUSIONS.map((c) => {
          const active = focus === c.key;
          return (
            <button
              key={c.key}
              onClick={() => setFocus(c.key)}
              aria-pressed={active}
              style={{
                textAlign: 'left', cursor: 'pointer', padding: '16px 20px', borderRadius: 14,
                border: `2px solid ${active ? ORANGE : LINE}`,
                background: active ? '#fff7f1' : '#ffffff',
              }}
            >
              <div style={{ fontSize: 20, color: MUTED }}>{c.tag}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 2 }}>
                <span style={{ fontSize: 46, fontWeight: 700, color: active ? ORANGE : INK, lineHeight: 1.35 }}>{c.big}</span>
              </div>
              <div style={{ fontSize: 22, color: INK, lineHeight: 1.45, marginTop: 6 }}>{c.text}</div>
            </button>
          );
        })}

      </div>

      <FoldNote
        label="实验约束与陷阱"
        width={960}
        items={[
          'Table 6 共有 18 个配置，这里只保留 3 个点；删掉的点不改变结论方向，但会改变「某预算下最优」的具体答案。',
          '2–4× 是 5 个数据集平均后的说法，不是 ImageNet 单列测出来的倍数。',
          '论文的整体说法是 ViT 约省 2–4× 算力；hybrid 的优势只在 1000 exaFLOPs 以内成立，再往上 ViT-L/16 与 H/14 反超。',
          'ViT-H/14（88.08 @4262）超出本图横轴范围，未画出；它的算力约是 ResNet200x3 的 1.3 倍。',
        ]}
      />
    </div>
  );
}
