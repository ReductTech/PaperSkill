import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

// p.8 Table 3：ImageNet-R 10任务消融（Avg Acc / Last Acc）
const ABLATIONS = [
  {
    id: 'random',
    label: '随机 B_t',
    formula: 'bᵢᵗ ~ 随机向量（归一化）',
    avg: 67.38, last: 76.62,
    oldSafe: false, newFit: false,
    desc: '既不保证与旧任务正交，也不在当前任务梯度空间内。',
    color: '#a8bcd8',
  },
  {
    id: 'nt',
    label: '仅 N_t',
    formula: 'B_t ⊆ N_t（不做投影）',
    avg: 57.91, last: 70.23,
    oldSafe: false, newFit: true,
    desc: '更新方向与旧任务梯度重叠 → 遗忘严重（Avg 最低）。',
    color: '#c43f52',
  },
  {
    id: 'mperp',
    label: '仅 M_t⊥',
    formula: 'B_t ⊆ M_t⊥（不选主方向）',
    avg: 74.61, last: 79.67,
    oldSafe: true, newFit: false,
    desc: '不干扰旧任务，但缺少新任务需要的方向 → 学不充分。',
    color: '#f07e47',
  },
  {
    id: 'full',
    label: 'N_t ∩ M_t⊥',
    formula: '投影 + SVD 取 top-r（完整）',
    avg: 75.65, last: 80.82,
    oldSafe: true, newFit: true,
    desc: '正交性 + 可塑性同时满足，两项指标均最高。',
    color: '#228d5c',
  },
];

export function InfloraAblation(_props: WidgetProps) {
  const [sel, setSel] = useState('full');
  const current = ABLATIONS.find(a => a.id === sel)!;

  return (
    <div className="inflora-scene inflora-ablation">
      <div className="inflora-main-visual">
        <svg viewBox="0 0 850 590" role="img" aria-label="B_t 构造方式消融">
          {/* 标题 */}
          <text x="425" y="42" textAnchor="middle" fill="#21324a" fontSize="24" fontWeight="800">
            B_t 构造方式消融（ImageNet-R，10 任务）
          </text>

          {/* 柱状图：4 种构造，Avg Acc */}
          <line x1="90" y1="80" x2="90" y2="470" stroke="#d7deea" strokeWidth="2"/>
          <line x1="90" y1="470" x2="800" y2="470" stroke="#d7deea" strokeWidth="2"/>
          {[55, 65, 75, 85].map(v => {
            const y = 470 - (v - 55) * 13;
            return (
              <g key={v}>
                <line x1="84" y1={y} x2="90" y2={y} stroke="#68778f" strokeWidth="1.5"/>
                <text x="78" y={y+5} textAnchor="end" fill="#68778f" fontSize="15">{v}</text>
                <line x1="90" y1={y} x2="800" y2={y} stroke="#eef0f5" strokeWidth="1"/>
              </g>
            );
          })}

          {ABLATIONS.map((a, i) => {
            const cx = 170 + i * 185;
            const isSel = a.id === sel;
            const h = (a.avg - 55) * 13;
            const barW = 62;
            return (
              <g key={a.id} onClick={() => setSel(a.id)} style={{ cursor: 'pointer' }}>
                <rect x={cx - barW/2} y={470 - h} width={barW} height={h} rx="4"
                  fill={a.color} opacity={isSel ? 0.95 : 0.45}
                  stroke={isSel ? a.color : 'none'} strokeWidth="3"/>
                <text x={cx} y={470 - h - 10} textAnchor="middle"
                  fill={isSel ? a.color : '#68778f'} fontSize="20" fontWeight={isSel ? 800 : 400}>
                  {a.avg.toFixed(2)}
                </text>
                {/* Last Acc 小字 */}
                <text x={cx} y={470 - h - 34} textAnchor="middle" fill="#68778f" fontSize="14">
                  Last {a.last.toFixed(2)}
                </text>
                <text x={cx} y="496" textAnchor="middle" fill={isSel ? a.color : '#68778f'}
                  fontSize="17" fontWeight={isSel ? 700 : 400}>
                  {a.label}
                </text>
                {isSel && <circle cx={cx} cy="522" r="5" fill={a.color}/>}
              </g>
            );
          })}

          <text x="445" y="556" textAnchor="middle" fill="#68778f" fontSize="16">
            平均增量准确率（柱）与最终准确率（标注）· p.8 Table 3
          </text>
        </svg>
      </div>

      <aside className="inflora-control-panel" style={{ gap: '10px' }}>
        <h2 style={{ marginBottom: '0' }}>消融：为什么必须是交集</h2>

        <div className="inflora-segment" style={{ flexWrap: 'wrap' as any }} role="group" aria-label="B_t 构造方式">
          {ABLATIONS.map(a => (
            <button key={a.id} className={sel === a.id ? 'is-active' : ''}
              onClick={() => setSel(a.id)}>{a.label}</button>
          ))}
        </div>

        <div className="inflora-formula-strip" style={{ padding: '7px 10px', lineHeight: '1.18' }}>
          当前：<strong style={{ color: current.color }}>{current.label}</strong>
          <br/>
          <span style={{ fontFamily: 'monospace', fontSize: '12.5px' }}>{current.formula}</span>
        </div>

        <div className="inflora-dimension-ledger" style={{ gap: '6px' }}>
          <div style={{ padding: '7px 10px' }}>
            <span>旧任务正交</span>
            <strong style={{ color: current.oldSafe ? '#228d5c' : '#c43f52' }}>
              {current.oldSafe ? '✓ 保护' : '✗ 干扰'}
            </strong>
          </div>
          <div style={{ padding: '7px 10px' }}>
            <span>新任务方向</span>
            <strong style={{ color: current.newFit ? '#228d5c' : '#c43f52' }}>
              {current.newFit ? '✓ 保留' : '✗ 缺失'}
            </strong>
          </div>
        </div>

        <div className={`inflora-feedback ${sel === 'full' ? 'is-good' : 'is-warning'}`}
          aria-live="polite" style={{ padding: '8px 12px', lineHeight: '1.2' }}>
          {current.desc}
        </div>

        <div className="inflora-formula-strip is-result" style={{ padding: '7px 10px', lineHeight: '1.18' }}>
          <SymbolHint meaning="仅 N_t：忘得最惨（57.91）">去掉正交 → 遗忘</SymbolHint>
          {'；'}
          <SymbolHint meaning="仅 M_t⊥：学不充分（74.61）">去掉可塑 → 欠学</SymbolHint>
          {'；交集 75.65 两者兼得'}
        </div>

        <p style={{ lineHeight: '1.2', margin: '0', fontSize: '12px', color: '#68778f' }}>
          数值来源：p.8 Table 3（ImageNet-R 10 任务，Avg/Last Acc）。
          四种构造共享其余全部设置（骨干、r、训练轮数），只有 B_t 生成方式不同。
        </p>
      </aside>
    </div>
  );
}
