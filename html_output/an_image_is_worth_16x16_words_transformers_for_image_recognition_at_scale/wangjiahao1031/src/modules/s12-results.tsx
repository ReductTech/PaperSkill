import React from 'react';
import { FoldNote } from './ui-fold';

/**
 * 第 6 章：与同期 SOTA 的对比。按“压缩参数、只留结论”的要求，
 * 只保留 ImageNet 一列与三条核心信息，不再罗列 5 模型 × 4 数据集的整张表。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const RED = '#c43f52';
const PURPLE = '#7c3aed';
const BLUE = '#27446e';

const ROWS = [
  { name: 'ViT-H/14', tag: 'JFT-300M', acc: 88.55, disp: '88.55', cost: '2.5k core-days', color: GREEN, ours: true },
  { name: 'BiT-L', tag: 'ResNet152×4', acc: 87.54, disp: '87.54', cost: '9.9k core-days', color: RED, ours: false },
  { name: 'Noisy Student', tag: 'EfficientNet-L2', acc: 88.4, disp: '88.4', cost: '12.3k core-days', color: PURPLE, ours: false },
];

const MIN = 85;
const MAX = 90;
const xOf = (v: number) => 300 + ((v - MIN) / (MAX - MIN)) * 400;

export function S12Results() {
  return (
    <div style={{ position: 'relative', display: 'flex', gap: 34, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ flex: '0 0 auto', width: 800, display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 26, color: MUTED }}>ImageNet 微调后 top-1，三条就够了</div>

        <svg viewBox="0 0 800 300" style={{ width: 800, height: 300, marginTop: 10 }} role="img"
          aria-label="三个模型在 ImageNet 上的精度与预训练算力">
          {[86, 87, 88, 89].map((t) => (
            <g key={t}>
              <line x1={xOf(t)} y1={30} x2={xOf(t)} y2={250} stroke={LINE} strokeDasharray="5 5" strokeWidth="1.2" />
              <text x={xOf(t)} y={272} fontSize="18" fill={MUTED} textAnchor="middle">{t}</text>
            </g>
          ))}

          {ROWS.map((r, i) => {
            const y = 64 + i * 76;
            return (
              <g key={r.name}>
                <text x={10} y={y + 6} fontSize="25" fill={INK} fontWeight={r.ours ? 700 : 400}>{r.name}</text>
                <text x={10} y={y + 30} fontSize="18" fill={MUTED}>{r.tag}</text>
                <rect x={xOf(MIN)} y={y - 18} width={xOf(r.acc) - xOf(MIN)} height={26} fill={r.color} rx="4" opacity={r.ours ? 1 : 0.75} />
                <text x={xOf(r.acc) + 12} y={y + 1} fontSize="22" fill={r.color} fontWeight="700">{r.disp}</text>
                <text x={790} y={y + 1} fontSize="18" fill={MUTED} textAnchor="end">{r.cost}</text>
              </g>
            );
          })}
        </svg>

        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.5, marginTop: 4 }}>
          前提：微调后 top-1，三次 run 均值；ImageNet 用 512（ViT-L/16）/ 518（ViT-H/14）分辨率并做 Polyak 平均 0.9999；算力为 TPUv3-core-days。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 34, color: INK, fontWeight: 700, lineHeight: 1.3 }}>
          更准，也更省一次训练
        </div>

        <div style={{ fontSize: 24, color: INK, lineHeight: 1.55 }}>
          ViT-H/14 的 88.55 高于 BiT-L 的 87.54，而预训练算力只有它的
          <span style={{ color: GREEN, fontWeight: 700 }}> 约 1/4</span>；
          相对 Noisy Student 的 12.3k core-days，是<span style={{ color: GREEN, fontWeight: 700 }}> 约 1/5</span>。
        </div>

        <div style={{ fontSize: 22, color: MUTED, lineHeight: 1.55 }}>
          Noisy Student 的 88.4/88.5 与 ViT-H/14 基本持平，但代价是近 5 倍算力 ——
          这条对照才是「架构 + 规模」的说法能成立的地方。
        </div>

        <div style={{
          marginTop: 'auto', borderTop: `2px solid ${LINE}`, paddingTop: 14,
          fontSize: 22, color: INK, lineHeight: 1.5,
        }}>
          <span style={{ color: BLUE, fontWeight: 700 }}>别只看最高分：</span>
          这张图横向是精度、纵向是模型，算力单独标在右侧 —— 精度与算力是两件事。
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        width={960}
        items={[
          '本页只展示 ImageNet 一列；CIFAR-10/100、Pets、Flowers、VTAB 的结论方向一致，但数字不同，不在此合并。',
          'Noisy Student 原文写的是 88.4/88.5（脚注：Touvron 等报告的 88.5 略高），不是单一数值，页面照原样保留。',
          'core-days 是 TPUv3 口径，换硬件或换实现不可直接换算成墙钟时间。',
          'ViT-L/16 用公开的 ImageNet-21k 也能训练（85.30，8 核 TPUv3 约 30 天），可复现性比 JFT 版本高。',
        ]}
      />
    </div>
  );
}
