import React, { useState } from 'react';
import { StudyVignette } from './studyKit';

type BenchView = 'qwen8b' | 'qwen17b' | 'ablation';
type DatasetKey = 'aime24' | 'aime25' | 'hmmt25';

interface Row {
  name: string;
  aime24: number;
  aime25: number;
  hmmt25: number;
  role: 'sleep' | 'old' | 'mid' | 'ablation';
}

const DATA: Record<BenchView, { label: string; rows: Row[]; note: string }> = {
  qwen8b: {
    label: 'Qwen3-8B 主对比（Table 2）',
    rows: [
      { name: 'Base (Instruct)', aime24: 73.8, aime25: 68.1, hmmt25: 42.4, role: 'old' },
      { name: 'SFT (100步)', aime24: 75.5, aime25: 66.4, hmmt25: 43.7, role: 'old' },
      { name: 'GRPO (500步)', aime24: 76.4, aime25: 68.1, hmmt25: 44.9, role: 'mid' },
      { name: 'OPSD', aime24: 76.6, aime25: 67.4, hmmt25: 45.1, role: 'mid' },
      { name: 'Sleep（本文）', aime24: 79.2, aime25: 69.0, hmmt25: 46.1, role: 'sleep' },
    ],
    note: 'Qwen3-8B（average@16，↑ 越高越好）：Sleep 仅用 100 步即全面超越 500 步 GRPO 与 OPSD，AIME-24 领先 Base +5.4 分。',
  },
  qwen17b: {
    label: 'Qwen3-1.7B 主对比（Table 2）',
    rows: [
      { name: 'Base (Instruct)', aime24: 49.8, aime25: 34.5, hmmt25: 25.7, role: 'old' },
      { name: 'SFT (100步)', aime24: 47.3, aime25: 36.1, hmmt25: 22.9, role: 'old' },
      { name: 'GRPO (500步)', aime24: 51.0, aime25: 38.6, hmmt25: 26.1, role: 'mid' },
      { name: 'OPSD', aime24: 51.6, aime25: 40.0, hmmt25: 28.1, role: 'mid' },
      { name: 'Sleep（本文）', aime24: 53.2, aime25: 40.2, hmmt25: 29.3, role: 'sleep' },
    ],
    note: 'Qwen3-1.7B 上 SFT 甚至出现负迁移（AIME-24 跌至 47.3、HMMT-25 跌至 22.9），而 Sleep 稳定提升至 53.2 / 40.2 / 29.3。',
  },
  ablation: {
    label: 'Qwen3-8B 组件消融（Table 1）',
    rows: [
      { name: 'Sleep（完整）', aime24: 79.2, aime25: 69.0, hmmt25: 46.1, role: 'sleep' },
      { name: '− 模仿学习 LTI', aime24: 76.8, aime25: 67.9, hmmt25: 45.0, role: 'ablation' },
      { name: '− 语义奖励 r_sem', aime24: 78.9, aime25: 69.2, hmmt25: 44.5, role: 'ablation' },
      { name: '− 参数扩容', aime24: 78.2, aime25: 67.9, hmmt25: 44.9, role: 'ablation' },
      { name: 'OPSD（基线）', aime24: 76.6, aime25: 67.4, hmmt25: 45.1, role: 'old' },
      { name: 'OPSD + 参数扩容', aime24: 77.9, aime25: 68.2, hmmt25: 45.9, role: 'mid' },
    ],
    note: '关键发现：单给 OPSD 加上参数扩容就能让 AIME-24 涨 1.3 分；移除模仿学习（LTI）降幅最大（−2.4 分），证明“学会调用”至关重要。',
  },
};

const DATASET_META: Record<DatasetKey, { label: string; maxAxis: number }> = {
  aime24: { label: 'AIME-24 (%) ↑', maxAxis: 85 },
  aime25: { label: 'AIME-25 (%) ↑', maxAxis: 80 },
  hmmt25: { label: 'HMMT-25 (%) ↑', maxAxis: 55 },
};

export function MathReasoningBench() {
  const [view, setView] = useState<BenchView>('qwen8b');
  const [dataset, setDataset] = useState<DatasetKey>('aime24');

  const current = DATA[view];
  const meta = DATASET_META[dataset];

  const barColor = (role: Row['role']) => {
    if (role === 'sleep') return '#228d5c';
    if (role === 'old') return '#c43f52';
    if (role === 'ablation') return '#f07e47';
    return '#27446e';
  };

  return (
    <div className="ppt-layout sleep-split-wide">
      <div className="sleep-panel">
        <div className="sleep-btn-row" role="group" aria-label="选择模型与消融视图">
          {(['qwen8b', 'qwen17b', 'ablation'] as BenchView[]).map((v) => (
            <button
              key={v}
              type="button"
              className={`sleep-btn ${view === v ? 'is-active' : ''}`}
              onClick={() => setView(v)}
            >
              {DATA[v].label}
            </button>
          ))}
        </div>

        <div className="sleep-btn-row" role="group" aria-label="选择数学推理基准">
          {(Object.keys(DATASET_META) as DatasetKey[]).map((dk) => (
            <button
              key={dk}
              type="button"
              className={`sleep-btn is-orange ${dataset === dk ? 'is-active' : ''}`}
              onClick={() => setDataset(dk)}
            >
              {DATASET_META[dk].label}
            </button>
          ))}
        </div>

        {/* Zero-based horizontal bar chart */}
        <div className="sleep-bar-list" style={{ marginTop: 8 }}>
          {current.rows.map((row) => {
            const val = row[dataset];
            const pct = Math.min(100, (val / meta.maxAxis) * 100);
            return (
              <div key={row.name} className="sleep-bar-row">
                <span style={{ color: row.role === 'sleep' ? '#228d5c' : '#21324a' }}>{row.name}</span>
                <div className="sleep-bar-track" aria-label={`${row.name} ${val}%`}>
                  <div
                    className="sleep-bar-fill"
                    style={{ width: `${pct}%`, background: barColor(row.role) }}
                  />
                </div>
                <span style={{ textAlign: 'right', color: barColor(row.role) }}>{val.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>

        <div className="sleep-feedback is-success" aria-live="polite">
          {current.note}
        </div>
      </div>

      <div className="sleep-panel">
        <StudyVignette variant="lamp" label="统一评测协议：average@16" />
        <h3 className="sleep-heading">实验配置（Table 5）</h3>
        <p className="sleep-text">• 学习率：5×10⁻⁶，有效批大小 32</p>
        <p className="sleep-text">• LoRA 秩 r = 64，α = 128</p>
        <p className="sleep-text">• 训练步数：Sleep 与 SFT 仅 100 步；GRPO 500 步</p>
        <div className="sleep-kpi-grid" style={{ marginTop: 'auto' }}>
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">8B AIME-24 最高</span>
            <span className="sleep-kpi-val is-green">79.2%</span>
          </div>
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">移除 LTI 降幅</span>
            <span className="sleep-kpi-val is-red">−2.4%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
