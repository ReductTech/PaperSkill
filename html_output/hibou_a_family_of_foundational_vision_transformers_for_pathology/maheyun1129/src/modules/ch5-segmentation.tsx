import React, { useState } from 'react';
import { FieldDesk, GUIDE } from './field-guide-kit';

type Category = 'neoplastic' | 'epithelial' | 'inflammatory' | 'connective' | 'dead';
const categories: Array<{ id: Category; label: string; short: string }> = [
  { id: 'neoplastic', label: '肿瘤上皮', short: '肿瘤' },
  { id: 'epithelial', label: '上皮', short: '上皮' },
  { id: 'inflammatory', label: '炎性', short: '炎性' },
  { id: 'connective', label: '结缔', short: '结缔' },
  { id: 'dead', label: '死亡细胞', short: '死亡' },
];
const values: Record<Category, [number, number, number]> = {
  neoplastic: [.567, .581, .582],
  epithelial: [.559, .583, .591],
  inflammatory: [.405, .417, .426],
  connective: [.405, .423, .425],
  dead: [.144, .149, .185],
};

const nuclei: Array<{ id: number; x: number; y: number; rx: number; ry: number; category: Category; rotation: number }> = [
  { id: 1, x: 180, y: 140, rx: 44, ry: 31, category: 'neoplastic', rotation: -9 },
  { id: 2, x: 350, y: 104, rx: 52, ry: 28, category: 'neoplastic', rotation: 7 },
  { id: 3, x: 544, y: 158, rx: 38, ry: 31, category: 'epithelial', rotation: -4 },
  { id: 4, x: 148, y: 304, rx: 30, ry: 27, category: 'inflammatory', rotation: 3 },
  { id: 5, x: 292, y: 270, rx: 45, ry: 24, category: 'connective', rotation: 11 },
  { id: 6, x: 458, y: 326, rx: 31, ry: 27, category: 'inflammatory', rotation: -8 },
  { id: 7, x: 604, y: 292, rx: 35, ry: 25, category: 'dead', rotation: 5 },
  { id: 8, x: 326, y: 430, rx: 49, ry: 29, category: 'epithelial', rotation: -6 },
  { id: 9, x: 560, y: 430, rx: 42, ry: 28, category: 'neoplastic', rotation: 10 },
];

export function Ch5Segmentation() {
  const [category, setCategory] = useState<Category>('neoplastic');
  const current = categories.find(item => item.id === category)!;
  const numbers = values[category];
  const modelRows = [
    ['CellViT256', numbers[0], 'is-base'],
    ['CellViT-SAM-H', numbers[1], 'is-sam'],
    ['CellViT-Hibou-L', numbers[2], 'is-hibou'],
  ] as const;
  return (
    <div className="hibou-segmentation-layout">
      <div className="hibou-cell-sheet">
        <svg viewBox="0 0 720 560" role="img" aria-label={`CellViT-Hibou-L 的示意细胞轮廓，当前高亮 ${current.label}`}>
          <FieldDesk width={720} height={560} />
          <rect x="24" y="20" width="672" height="520" rx="16" fill="#fbf5ef" stroke="#d5cbbb" />
          <text x="58" y="66" fontSize="28" fontWeight="760" fill={GUIDE.ink}>细胞轮廓追踪页</text>
          {nuclei.map(nucleus => {
            const active = nucleus.category === category;
            return (
              <g key={nucleus.id} transform={`rotate(${nucleus.rotation} ${nucleus.x} ${nucleus.y})`}>
                <ellipse
                  cx={nucleus.x}
                  cy={nucleus.y}
                  rx={nucleus.rx}
                  ry={nucleus.ry}
                  fill={active ? '#f3b591' : nucleus.category === 'dead' ? '#d9d2c9' : '#e8dbe2'}
                  opacity={active ? .58 : .28}
                />
                <ellipse
                  cx={nucleus.x}
                  cy={nucleus.y}
                  rx={nucleus.rx}
                  ry={nucleus.ry}
                  fill="none"
                  stroke={active ? GUIDE.orange : '#9aa7ad'}
                  strokeWidth={active ? 6 : 3}
                  strokeDasharray={nucleus.category === 'dead' ? '8 6' : undefined}
                />
              </g>
            );
          })}
          <path d="M66 488 C166 448 278 515 390 470 C502 425 574 478 660 446" fill="none" stroke="#c9bfaa" strokeWidth="3" strokeDasharray="8 8" />
          <text x="360" y="527" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>橙色：当前类别轮廓 · 灰色：其他类别</text>
        </svg>
      </div>
      <section className="hibou-seg-console">
        <div className="hibou-seg-buttons" role="group" aria-label="选择细胞类别">
          {categories.map(item => (
            <button
              key={item.id}
              className={category === item.id ? 'is-selected' : ''}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.short}
            </button>
          ))}
        </div>
        <div className="hibou-seg-chart">
          <h3>{current.label} · 平均 PQ ↑</h3>
          <div className="hibou-seg-axis" aria-hidden="true">
            <span>0.0</span><span>0.2</span><span>0.4</span><span>0.6</span>
          </div>
          <div className="hibou-seg-bars" role="img" aria-label={`${current.label} 的平均 PQ：CellViT256 ${numbers[0]}，CellViT-SAM-H ${numbers[1]}，CellViT-Hibou-L ${numbers[2]}`}>
            {modelRows.map(([label, value, className]) => (
              <div className="hibou-seg-row" key={label}>
                <span>{label}</span>
                <div className="hibou-seg-track">
                  <i className={className} style={{ width: `${Math.max(2, value / .65 * 100)}%` }} />
                </div>
                <b className={className}>{value.toFixed(3)}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="hibou-feedback is-success" aria-live="polite">
          {current.label}平均 PQ：CellViT-Hibou-L {numbers[2].toFixed(3)}，高于两个对照。
        </div>
        <small>轮廓图为教学示意；PQ 为 PanNuke 三折平均，死亡类绝对 PQ 仍低。</small>
      </section>
    </div>
  );
}
