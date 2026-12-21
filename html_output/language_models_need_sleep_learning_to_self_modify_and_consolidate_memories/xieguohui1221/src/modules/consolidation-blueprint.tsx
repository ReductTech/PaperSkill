import React, { useState } from 'react';
import { StudyVignette } from './studyKit';

type FigKey = 'fig2' | 'fig7';

const FIGURES: Record<
  FigKey,
  {
    label: string;
    src: string;
    alt: string;
    credit: string;
    points: string[];
  }
> = {
  fig2: {
    label: '图 2 · 记忆巩固总览',
    src: './images/fig2-consolidation.png',
    alt: '原论文图 2：记忆巩固总览（参数扩容、同策略蒸馏与模仿学习）',
    credit: '原论文 Page 7, Figure 2',
    points: [
      '左侧：多频 FFN 链与 MoE 路由器，新低秩专家按需由虚线解锁为实线。',
      '右上：同策略蒸馏结合教师与学生自生成轨迹，仅更新扩容参数。',
      '右下：模仿学习通过续写奖励对齐，教会学生真正“调用”新知识。',
    ],
  },
  fig7: {
    label: '图 7 · 多频率记忆层级',
    src: './images/fig7-hierarchy.png',
    alt: '原论文图 7：多频率记忆层级（1k → 5k → 10k 周期性扩容与巩固）',
    credit: '原论文 Page 22, Figure 7',
    points: [
      '高频 FFN（1k）经多次扩容承接清醒更新，窗口到期后向中频巩固。',
      '中频（5k）与低频（10k）逐级沉淀抽象表征（附录 B：5 块 d_low=64）。',
      '预分配掩码避免动态改张量形状，激活参数量与 3B/8B 基座一致。',
    ],
  },
};

export function ConsolidationBlueprint() {
  const [selected, setSelected] = useState<FigKey>('fig2');
  const current = FIGURES[selected];

  return (
    <div className="ppt-layout sleep-split-wide">
      <div className="sleep-stack">
        <div className="sleep-btn-row" role="group" aria-label="选择原论文架构图">
          <button
            type="button"
            className={`sleep-btn ${selected === 'fig2' ? 'is-active' : ''}`}
            onClick={() => setSelected('fig2')}
          >
            {FIGURES.fig2.label}
          </button>
          <button
            type="button"
            className={`sleep-btn ${selected === 'fig7' ? 'is-active' : ''}`}
            onClick={() => setSelected('fig7')}
          >
            {FIGURES.fig7.label}
          </button>
        </div>

        <div className="sleep-fig-stage">
          <img src={current.src} alt={current.alt} />
        </div>
      </div>

      <div className="sleep-panel">
        <StudyVignette variant="shelf" label="多层书架与低秩活页夹蓝图" />
        <h3 className="sleep-heading">{current.credit}</h3>
        {current.points.map((pt, idx) => (
          <p key={idx} className="sleep-text">
            • {pt}
          </p>
        ))}
        <div className="sleep-feedback is-success">
          工程实现要点：通过前向/反向掩码预留低秩槽位，避免运行时动态改张量形状，同时保持推理激活参数量恒定。
        </div>
      </div>
    </div>
  );
}
