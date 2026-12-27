import React, { useState } from 'react';
import { FoldNote } from './ui-fold';

/**
 * 第 5 章：预训练数据量 vs 模型大小（page 15 Table 5，384 微调、ImageNet top-1）。
 * 只画 B/16 与 L/16 这一对同族模型，避免不同分辨率协议的数字混在一起。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

type Key = 'in1k' | 'in21k' | 'jft';

const ROWS: { key: Key; name: string; samples: string; base: number; large: number }[] = [
  { key: 'in1k', name: 'ImageNet', samples: '1.3M 样本', base: 77.91, large: 76.53 },
  { key: 'in21k', name: 'ImageNet-21k', samples: '14M 样本', base: 83.97, large: 85.15 },
  { key: 'jft', name: 'JFT-300M', samples: '303M 样本', base: 84.15, large: 87.12 },
];

const X0 = 250;
const X1 = 660;
const MIN = 74;
const MAX = 89;
const xOf = (v: number) => X0 + ((v - MIN) / (MAX - MIN)) * (X1 - X0);

export function S10DataScale() {
  const [key, setKey] = useState<Key>('in1k');
  const row = ROWS.find((r) => r.key === key)!;
  const diff = row.large - row.base;

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 34, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ flex: '0 0 auto', width: 790, display: 'flex', flexDirection: 'column' }}>
        <svg viewBox="0 0 800 420" style={{ width: 790, height: 420 }} role="img"
          aria-label="三个预训练集上 ViT-B/16 与 ViT-L/16 的 ImageNet 精度">
          {[76, 80, 84, 88].map((t) => (
            <g key={t}>
              <line x1={xOf(t)} y1={40} x2={xOf(t)} y2={392} stroke={LINE} strokeDasharray="5 5" strokeWidth="1.3" />
              <text x={xOf(t)} y={412} fontSize="18" fill={MUTED} textAnchor="middle">{t}</text>
            </g>
          ))}
          <text x={X0 - 14} y={26} fontSize="18" fill={MUTED} textAnchor="end">top-1（%）</text>

          {ROWS.map((r, i) => {
            const y = 96 + i * 118;
            const d = r.large - r.base;
            const active = r.key === key;
            return (
              <g key={r.key} onClick={() => setKey(r.key)} style={{ cursor: 'pointer' }} opacity={active ? 1 : 0.62}>
                <text x={6} y={y + 6} fontSize="24" fill={INK} fontWeight={active ? 700 : 400}>{r.name}</text>
                <text x={6} y={y + 32} fontSize="19" fill={MUTED}>{r.samples}</text>

                <rect x={X0} y={y - 30} width={xOf(r.base) - X0} height={26} fill={BLUE} rx="4" />
                <text x={xOf(r.base) + 10} y={y - 11} fontSize="20" fill={BLUE} fontWeight="700">{r.base}</text>

                <rect x={X0} y={y + 2} width={xOf(r.large) - X0} height={26} fill={GREEN} rx="4" />
                <text x={xOf(r.large) + 10} y={y + 21} fontSize="20" fill={GREEN} fontWeight="700">{r.large}</text>

                <text x={712} y={y} fontSize="21" textAnchor="end" fontWeight="700" fill={d > 0 ? GREEN : RED}>
                  {d > 0 ? `+${d.toFixed(2)}` : d.toFixed(2)}
                </text>
              </g>
            );
          })}

          <g fontSize="19">
            <rect x={250} y={24} width={16} height={16} fill={BLUE} />
            <text x={274} y={38} fill={MUTED}>ViT-B/16</text>
            <rect x={390} y={24} width={16} height={16} fill={GREEN} />
            <text x={414} y={38} fill={MUTED}>ViT-L/16</text>
            <text x={712} y={38} fill={MUTED} textAnchor="end">L − B</text>
          </g>
        </svg>

        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.5 }}>
          前提：三个预训练集各自预训练，统一 384 分辨率微调，指标为 ImageNet top-1；与主结果表（512/518 分辨率 + Polyak 平均）协议不同，数字不可混比。
          <br />三档数据合起来看：−1.38 → +1.18 → +2.97，交叉点在 ImageNet 与 ImageNet-21k 之间。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 26, color: MUTED, lineHeight: 1.45 }}>
          点任一行切换，看同一族里「大模型 vs 小模型」的差距怎么随数据量翻转。
        </div>

        <div style={{ fontSize: 30, color: INK, fontWeight: 700, marginTop: 6 }}>
          {row.name}：{row.samples}
        </div>
        <div style={{ fontSize: 64, color: diff > 0 ? GREEN : RED, fontWeight: 700, lineHeight: 1.38 }}>
          {diff > 0 ? '+' : ''}{diff.toFixed(2)}
        </div>
        <div style={{ fontSize: 25, color: INK, lineHeight: 1.5 }}>
          {diff > 0
            ? '大模型反超：数据够多时，从数据里学到的模式胜过人工注入的二维先验。'
            : '大模型反而更差：数据不足时，卷积的局部先验更划算，放大模型只会更过拟合。'}
        </div>

      </div>

      <FoldNote
        label="实验约束与陷阱"
        width={940}
        items={[
          'JFT-300M 是 Google 内部数据集，外部无法复现，JFT 那一列只能当参照。',
          'Table 5 与 Table 2 协议不同（384 vs 512/518、无 Polyak 平均），两处数字不可直接比较。',
          '这里只画 B/16 与 L/16 一对同族模型；L/32 在 ImageNet-21k 上只有 80.99，不参与比较。',
          '结论只覆盖图像分类；检测、分割在原文中列为后续工作，未验证。',
        ]}
      />
    </div>
  );
}
