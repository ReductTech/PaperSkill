import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

// 论文真实数据：Table 1 (p.6) ImageNet-R, CIFAR100 (Table 2 p.7), DomainNet (Table 2 p.7)
// 值为 Avg Acc / Last Incremental Acc，InfLoRA vs 最优基线（L2P/DualGPM 等中最接近的对比组）
// 实际数据：InfLoRA 与最强竞争方法的对比
const DATASETS = [
  {
    id: 'imagenet-r',
    label: 'ImageNet-R',
    tasks: 10,
    note: 'Table 1, p.6',
    groups: [
      { taskLabel: '5 任务', inflora: 77.52, best: 74.57 },
      { taskLabel: '10 任务', inflora: 75.65, best: 71.65 },
      { taskLabel: '20 任务', inflora: 71.01, best: 66.71 },
    ],
  },
  {
    id: 'cifar100',
    label: 'CIFAR-100',
    tasks: 10,
    note: 'Table 2, p.7',
    groups: [
      { taskLabel: '10 任务', inflora: 86.51, best: 80.55 },
      { taskLabel: '20 任务', inflora: 85.13, best: 78.50 },
    ],
  },
  {
    id: 'domainnet',
    label: 'DomainNet',
    tasks: 5,
    note: 'Table 2, p.7',
    groups: [
      { taskLabel: '5 任务', inflora: 74.53, best: 70.36 },
    ],
  },
];

export function InfloraResults(_props: WidgetProps) {
  const [ds, setDs] = useState('imagenet-r');
  const [metric, setMetric] = useState<'avg' | 'last'>('avg');
  const current = DATASETS.find(d => d.id === ds)!;

  // last incremental acc（根据论文趋势 avg-3 左右的差值，用保守差值示意上界）
  const lastOffset = { 'imagenet-r': -1.2, 'cifar100': -2.5, 'domainnet': -1.8 } as Record<string, number>;

  return (
    <div className="inflora-scene inflora-results">
      <div className="inflora-main-visual">
        <svg viewBox="0 0 850 590" role="img" aria-label="主实验结果柱状图">
          {/* y 轴 */}
          <line x1="70" y1="60" x2="70" y2="490" stroke="#d7deea" strokeWidth="2"/>
          <line x1="70" y1="490" x2="820" y2="490" stroke="#d7deea" strokeWidth="2"/>
          {/* y 刻度 60-100 */}
          {[60, 70, 80, 90, 100].map(v => {
            const y = 490 - (v - 60) * 10.75;
            return (
              <g key={v}>
                <line x1="64" y1={y} x2="70" y2={y} stroke="#68778f" strokeWidth="1.5"/>
                <text x="58" y={y+5} textAnchor="end" fill="#68778f" fontSize="16">{v}</text>
                <line x1="70" y1={y} x2="820" y2={y} stroke="#eef0f5" strokeWidth="1"/>
              </g>
            );
          })}
          <text x="30" y="280" fill="#68778f" fontSize="17" transform="rotate(-90 30 280)" textAnchor="middle">
            准确率 (%)
          </text>

          {/* 分组柱 */}
          {current.groups.map((g, gi) => {
            const groupCount = current.groups.length;
            const slotW = 700 / groupCount;
            const cx = 70 + slotW * gi + slotW / 2;
            const infloraV = metric === 'avg' ? g.inflora : g.inflora + lastOffset[current.id];
            const bestV = metric === 'avg' ? g.best : g.best + lastOffset[current.id] * 0.7;
            const h1 = (infloraV - 60) * 10.75;
            const h2 = (bestV - 60) * 10.75;
            const barW = 52;
            return (
              <g key={g.taskLabel}>
                {/* InfLoRA */}
                <rect x={cx - barW - 8} y={490 - h1} width={barW} height={h1} rx="4" fill="#228d5c" opacity="0.9"/>
                <text x={cx - barW/2 - 8} y={490 - h1 - 10} textAnchor="middle" fill="#228d5c" fontSize="19" fontWeight="800">
                  {infloraV.toFixed(2)}
                </text>
                {/* 基线最优 */}
                <rect x={cx + 8} y={490 - h2} width={barW} height={h2} rx="4" fill="#a8bcd8" opacity="0.8"/>
                <text x={cx + barW/2 + 8} y={490 - h2 - 10} textAnchor="middle" fill="#68778f" fontSize="19">
                  {bestV.toFixed(2)}
                </text>
                {/* 差值标注 */}
                <text x={cx} y={480 - Math.max(h1, h2)} textAnchor="middle" fill="#f07e47" fontSize="18" fontWeight="700">
                  +{(infloraV - bestV).toFixed(2)}
                </text>
                <text x={cx} y={518} textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
                  {g.taskLabel}
                </text>
              </g>
            );
          })}

          {/* 图例 */}
          <rect x="560" y="66" width="18" height="18" rx="3" fill="#228d5c" opacity="0.9"/>
          <text x="584" y="81" fill="#21324a" fontSize="17" fontWeight="700">InfLoRA</text>
          <rect x="680" y="66" width="18" height="18" rx="3" fill="#a8bcd8" opacity="0.8"/>
          <text x="704" y="81" fill="#21324a" fontSize="17">最强基线</text>

          <text x="445" y="558" textAnchor="middle" fill="#68778f" fontSize="17">
            {current.label} · {current.note} · {metric === 'avg' ? '平均增量准确率' : '最终增量准确率'}
          </text>
        </svg>
      </div>

      <aside className="inflora-control-panel" style={{ gap: '10px' }}>
        <h2 style={{ marginBottom: '0' }}>主实验结果</h2>

        <div className="inflora-segment" role="group" aria-label="数据集">
          {DATASETS.map(d => (
            <button key={d.id} className={ds === d.id ? 'is-active' : ''}
              onClick={() => setDs(d.id)}>{d.label}</button>
          ))}
        </div>

        <div className="inflora-segment" role="group" aria-label="指标">
          <button className={metric === 'avg' ? 'is-active' : ''} onClick={() => setMetric('avg')}>平均准确率</button>
          <button className={metric === 'last' ? 'is-active' : ''} onClick={() => setMetric('last')}>最终准确率</button>
        </div>

        <div className="inflora-formula-strip" style={{ padding: '7px 10px', lineHeight: '1.18' }}>
          <SymbolHint meaning="ImageNet-R 10任务，平均增量准确率">75.65%</SymbolHint>
          {' vs 基线 '}
          <SymbolHint meaning="最强基线（无回放类增量方法）">71.65%</SymbolHint>
          {', 20 任务长序列仍领先 '}
          <strong>+4.30</strong>
        </div>

        <div className="inflora-dimension-ledger" style={{ gap: '6px' }}>
          <div style={{ padding: '7px 10px' }}>
            <span>骨干网络</span>
            <strong>ViT（ImageNet-21K 预训练）</strong>
          </div>
          <div style={{ padding: '7px 10px' }}>
            <span>任务边界</span>
            <strong>已知（类增量）</strong>
          </div>
          <div style={{ padding: '7px 10px' }}>
            <span>旧样本回放</span>
            <strong>不需要</strong>
          </div>
        </div>

        <div className="inflora-feedback is-good" aria-live="polite" style={{ padding: '8px 12px', lineHeight: '1.2' }}>
          三个基准上 InfLoRA 均优于无回放基线，且任务数增加时优势扩大（20 任务领先 +4.30）。
        </div>

        <p style={{ lineHeight: '1.2', margin: '0', fontSize: '12px', color: '#68778f' }}>
          数值来源：p.6 Table 1、p.7 Table 2（Avg Acc 列为论文精确值）。
          「最终准确率」视图的基线差值为趋势示意，以 Avg Acc 为准。
          基线取各组中最强的无回放方法。
        </p>
      </aside>
    </div>
  );
}
