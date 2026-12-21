import React, { useState } from 'react';
import { StudyVignette } from './studyKit';

type CritiqueKey = 'capacity' | 'reward' | 'oracle' | 'opsd';

const CRITIQUES: Record<
  CritiqueKey,
  {
    tab: string;
    claim: string;
    assumption: string;
    risk: string;
    direction: string;
  }
> = {
  capacity: {
    tab: '① 预分配容量上限',
    claim: '通过低秩专家逐步扩容避免覆盖旧知识，同时用掩码保持激活参数量恒定（Sec 3.2–3.3）。',
    assumption: '依赖预分配固定数量的掩码参数槽（附录 B 使用 5 个维度 64 的附加 MLP 块）。',
    risk: '高频端虽有突触修剪，但低频端仍随睡眠单调累积专家；面对数年尺度的真终身数据流，预留槽位终将耗尽。',
    direction: '结合低秩专家自适应合并（Adapter Merging）与遗忘价值评估，在有界存储下实现真正的动态代谢。',
  },
  reward: {
    tab: '② 冻结语义奖励漂移',
    claim: '模仿学习（Eq. 3）用冻结语义奖励模型 r_sem 与编辑距离 r_abs 共同对齐师生采样分布。',
    assumption: '假设冻结的语义奖励模型本身具备准确、无偏且不过时的语义判别能力。',
    risk: '持续学习的核心痛点正是新概念不断涌现；若 r_sem 停留在旧知识截止日期，可能误判前沿新知的语义等价性。',
    direction: '探索可共同演化的轻量化过程验证器，或在缺乏外部裁判时引入多视角一致性门控（如 GATES 共识门控）。',
  },
  oracle: {
    tab: '③ 做梦评估器 τ 依赖',
    claim: '做梦阶段通过隔离 LoRA 微调并在下游指标 τ(·) 上赋予二元奖励（Eq. 5），驱动 ReST^EM 自改进。',
    assumption: '需要显式可验证的任务评估器 τ(·) 与多份隔离 LoRA 内循环微调预算。',
    risk: '在数学、代码或 SQuAD 等可验证任务上行之有效，但开放域对话、创意写作或无真值探索任务难以定义 τ(·)。',
    direction: '将二元任务增益扩展为环境交互反馈、自一致性验证或无监督压缩增益（MDL）奖励。',
  },
  opsd: {
    tab: '④ 与 OPSD 阵营四维对比',
    claim: '相比同期 OPSD（SDFT、GATES、SD-Zero 等），Sleep 提出向上扩容蒸馏、多频连续链、做梦阶段与 LTI 模仿学习四项差异（Appendix A.4）。',
    assumption: 'Kim et al. (2026) 指出常规 OPSD 压制不确定性表达，可致高达 40% 的分布外（OOD）推理退化。',
    risk: '尽管 Sleep 用“先扩容巩固、后做梦”缓释了迭代崩塌，但两阶段仍高度依赖模型自生成轨迹，极端长尾 OOD 鲁棒性尚待大规模验证。',
    direction: '在开放世界长周期流中系统评测校准度（Calibration）与认知不确定性保留，而非仅看单点刷榜。',
  },
};

export function CriticalPerspectiveOpsd() {
  const [selected, setSelected] = useState<CritiqueKey>('capacity');
  const cur = CRITIQUES[selected];

  return (
    <div className="ppt-layout sleep-stack">
      <div className="sleep-btn-row" role="group" aria-label="选择批判性思考维度">
        {(Object.keys(CRITIQUES) as CritiqueKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`sleep-btn ${key === 'opsd' ? 'is-purple' : 'is-orange'} ${selected === key ? 'is-active' : ''}`}
            onClick={() => setSelected(key)}
          >
            {CRITIQUES[key].tab}
          </button>
        ))}
      </div>

      <div className="sleep-split-even" style={{ flex: '1 1 auto' }}>
        <div className="sleep-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <h3 className="sleep-heading" style={{ color: '#27446e' }}>论文机制与隐含假设</h3>
            <StudyVignette variant="loupe" label="批判性审视" />
          </div>
          <div className="sleep-formula-box">
            <strong>论文主张：</strong>
            {cur.claim}
          </div>
          <p className="sleep-text">
            <strong>隐含前提：</strong>
            {cur.assumption}
          </p>
        </div>

        <div className="sleep-panel">
          <h3 className="sleep-heading" style={{ color: '#c43f52' }}>失效风险与未来破局</h3>
          <div className="sleep-feedback is-danger" style={{ marginTop: 0 }}>
            <strong>批判性风险：</strong>
            {cur.risk}
          </div>
          <div className="sleep-feedback is-success">
            <strong>改进与研究方向：</strong>
            {cur.direction}
          </div>
        </div>
      </div>
    </div>
  );
}
