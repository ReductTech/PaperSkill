import React, { useState } from 'react';

import { FoldNote } from './ui-fold';
/**
 * 章节 4：混合架构把卷积特征图当作输入序列。数据取自 Table 6（JFT-300M 预训练，ImageNet top-1）。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';
const PURPLE = '#7c3aed';

type Stem = 'raw' | 's16' | 's32';

const OPTIONS: { key: Stem; name: string; tokens: number; compute: number; acc: number; note: string }[] = [
  { key: 'raw', name: '纯 ViT-B/16', tokens: 196, compute: 224, acc: 84.15, note: '图像直接切块' },
  { key: 's16', name: 'R50 + ViT-B/16', tokens: 196, compute: 274, acc: 85.58, note: '先过 ResNet50，下采样 16' },
  { key: 's32', name: 'R50 + ViT-B/32', tokens: 49, compute: 106, acc: 84.90, note: '先过 ResNet50，下采样 32' },
];

export function S09Hybrid() {
  const [stem, setStem] = useState<Stem>('raw');
  const current = OPTIONS.find((o) => o.key === stem)!;
  const baseline = OPTIONS[0];

  const px = (v: number) => 70 + ((Math.log(v) - Math.log(60)) / (Math.log(340) - Math.log(60))) * 600;
  const py = (v: number) => 380 - ((v - 80) / 8) * 320;

  const feedback =
    stem === 'raw'
      ? `纯 Transformer：${current.tokens} 个 token，${current.acc} 分，${current.compute} exaFLOPs`
      : `加了卷积前端：${current.acc} 分，比纯 ViT-B/16 的 ${baseline.acc} 分高 ${(current.acc - baseline.acc).toFixed(2)} 分，预训练算力 ${current.compute} 对 ${baseline.compute} exaFLOPs`;

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 36, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ flex: '0 0 auto', width: 560, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 28, color: MUTED, lineHeight: 1.4 }}>三个选项的差别只在输入前端：切块之前有没有卷积</div>

        <svg viewBox="0 0 560 320" style={{ width: 560, height: 320 }} role="img" aria-label="三种输入前端的结构">
          <rect x="0" y="0" width="560" height="320" fill="#f5f8f0" rx="12" />
          <rect x="20" y="120" width="90" height="90" fill="#cfe0ea" stroke={LINE} strokeWidth="2" />
          <text x={65} y={232} fontSize="20" fill={MUTED} textAnchor="middle">224² 图像</text>

          {stem !== 'raw' ? (
            <g>
              <rect x="150" y="106" width="120" height="118" rx="8" fill="#f3f0ff" stroke={PURPLE} strokeWidth="2" />
              <text x={210} y={150} fontSize="20" fill={PURPLE} textAnchor="middle">ResNet50</text>
              <text x={210} y={180} fontSize="20" fill={PURPLE} textAnchor="middle">
                下采样 {stem === 's16' ? 16 : 32}
              </text>
              <line x1={112} y1={165} x2={146} y2={165} stroke={MUTED} strokeWidth="2" />
              <line x1={272} y1={165} x2={310} y2={165} stroke={MUTED} strokeWidth="2" />
              <text x={340} y={120} fontSize="20" fill={MUTED}>
                特征图 {stem === 's16' ? '14×14' : '7×7'}
              </text>
              <text x={340} y={150} fontSize="20" fill={MUTED}>按 1×1 取块</text>
            </g>
          ) : (
            <g>
              <line x1={112} y1={165} x2={310} y2={165} stroke={MUTED} strokeWidth="2" />
              <text x={340} y={120} fontSize="20" fill={MUTED}>直接切 16×16</text>
            </g>
          )}

          <rect x={340} y={170} width={190} height={44} rx="8" fill="#e8f0fb" stroke={BLUE} strokeWidth="2" />
          <text x={435} y={199} fontSize="20" fill={BLUE} textAnchor="middle">
            {current.tokens} 个 token
          </text>
          <text x={435} y={248} fontSize="20" fill={MUTED} textAnchor="middle">→ Transformer 编码器</text>
        </svg>

        <div style={{ display: 'flex', gap: 10 }}>
          {OPTIONS.map((o) => (
            <button key={o.key} onClick={() => setStem(o.key)} aria-pressed={stem === o.key}
              style={{
                fontSize: 22, padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
                border: `2px solid ${stem === o.key ? ORANGE : LINE}`,
                background: stem === o.key ? '#fff2e8' : '#fff', color: INK,
              }}>
              {o.name}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 22, color: MUTED }}>{current.note}；末尾数字是 ResNet 总下采样率，不是 patch 边长。</div>

        <div style={{
          marginTop: 'auto', borderTop: `2px solid ${LINE}`, paddingTop: 14,
          fontSize: 25, color: INK, lineHeight: 1.45,
        }}>
          预算 100 exaFLOPs 量级时：hybrid 的 84.90 只花 106，纯 ViT 最好的 B/32 是 80.73；
          纯 ViT 要越过 84 分，得从 196（L/32 84.37）起步 —— 小预算里卷积先验确实省钱。
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
        <svg viewBox="0 0 700 420" style={{ width: '100%', height: 440 }} role="img"
          aria-label="三种输入的算力与 ImageNet 精度">
          <rect x="0" y="0" width="700" height="420" fill="#f5f8f0" rx="12" />
          <line x1={70} y1={380} x2={690} y2={380} stroke={LINE} strokeWidth="2" />
          <text x={70} y={26} fontSize="18" fill={MUTED}>ImageNet top-1（%）</text>
          <line x1={70} y1={380} x2={70} y2={30} stroke={LINE} strokeWidth="2" />
          {[60, 100, 200, 300].map((t) => (
            <g key={t}>
              <line x1={px(t)} y1={380} x2={px(t)} y2={386} stroke={LINE} strokeWidth="2" />
              <text x={px(t)} y={404} fontSize="18" fill={MUTED} textAnchor="middle">{t}</text>
            </g>
          ))}
          {[80, 84, 88].map((t) => (
            <g key={t}>
              <line x1={64} y1={py(t)} x2={690} y2={py(t)} stroke={LINE} strokeDasharray="5 5" strokeWidth="1.5" />
              <text x={56} y={py(t) + 6} fontSize="18" fill={MUTED} textAnchor="end">{t}</text>
            </g>
          ))}
          <text x={380} y={444} fontSize="18" fill={MUTED} textAnchor="middle">预训练算力（exaFLOPs，对数）</text>

          {OPTIONS.map((o) => {
            const active = o.key === stem;
            const cx = px(o.compute);
            const flip = cx > 620;
            return (
              <g key={o.key}>
                <circle cx={cx} cy={py(o.acc)} r={active ? 14 : 10}
                  fill={o.key === 'raw' ? BLUE : PURPLE} stroke={active ? ORANGE : '#fff'} strokeWidth={active ? 4 : 2} />
                <text x={flip ? cx - 20 : cx + 20} y={py(o.acc) + 7} fontSize="20"
                  textAnchor={flip ? 'end' : 'start'}
                  fill={active ? INK : MUTED} fontWeight={active ? 700 : 400}>
                  {o.acc.toFixed(2)}
                </text>
              </g>
            );
          })}
        </svg>

        <div style={{ fontSize: 28, color: stem === 'raw' ? BLUE : PURPLE, lineHeight: 1.4 }}>{feedback}</div>
        <div style={{ fontSize: 22, color: MUTED, marginTop: 'auto', lineHeight: 1.5 }}>
          Table 6 实测值，JFT-300M 预训练、ImageNet 微调后 top-1；三点各是独立训练配置。
          论文的整体结论是：小算力时 hybrid 略优，模型放大后差距消失（Fig 5）。
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        items={[
          "命名陷阱：R50+ViT-B/16 里的 /16 是 ResNet 主干的总下采样倍率，不是 patch 边长。",
          "算力规模会改变结论：小预算时 hybrid 略优，模型放大后与纯 ViT 的差距消失（Fig 5 / §4.4）。",
        ]}
      >
      </FoldNote>
    </div>
  );
}
