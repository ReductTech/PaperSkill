import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

const SCENARIOS = [
  {
    id: 'enterprise',
    label: '场景 A：企业跨领域图文搜索持续上线',
    spec: 'CLIP ViT-B/16 双塔 · 8×GPU 大批量 · 禁用历史用户图库 · 无任务标签输入',
    verdict: '高度适配 C-CLIP 原方案',
    tone: 'is-good',
    detail: '满足双塔对比结构与大 Batch，且无旧样本与无 Task-ID 正中 C-CLIP 优势区；注意按域特性调节文本/视觉 LR 比（10×–80×）。',
  },
  {
    id: 'edge',
    label: '场景 B：端侧小显存持续适配 (Batch=16)',
    spec: '单张消费级显卡 · 每次仅 16 对图文 · 任务序列超 20 站',
    verdict: '需改造后方可使用',
    tone: 'is-warn',
    detail: 'Batch=16 下 2N 负样本严重不足，且 >20 站后固定 α=0.5 会持续漂移；建议叠加动量特征队列与正交 LoRA / 动态 α 合并。',
  },
  {
    id: 'llava',
    label: '场景 C：LLaVA 多模态对话模型持续微调',
    spec: '视觉编码器 + LLM 自回归交叉熵输出 · 开放式问答指令数据',
    verdict: '不可直接套用原 CKC 损失',
    tone: 'is-bad',
    detail: 'Appendix A.4 指出 C-CLIP 依赖对比学习损失；此处仅可借鉴其 LoRA+CKC 稳固视觉编码器前端，LLM 端须改用生成式知识蒸馏。',
  },
] as const;

export function TakeawayJudgmentScene() {
  const [scId, setScId] = useState<(typeof SCENARIOS)[number]['id']>('enterprise');
  const cur = SCENARIOS.find((s) => s.id === scId) || SCENARIOS[0];

  return (
    <div className="ppt-layout cclip-l05">
      <div className="cclip-judgments-row">
        <article className="cclip-judgment-card">
          <span className="cclip-badge is-blue">带走的判断 1 · 优化几何</span>
          <strong>方向一致性比约束强度更关键</strong>
          <p>EWC/LwF 失败不在惩罚太轻，而在“锁死旧坐标”与对比学习方向相悖；把约束从坐标对齐改为“投影空间关系对比”，防遗忘才不扼杀可塑性。</p>
        </article>
        <article className="cclip-judgment-card">
          <span className="cclip-badge is-green">带走的判断 2 · 复用与隔离</span>
          <strong>参数低秩合并 + 表示投影解耦</strong>
          <p>无 Task-ID 约束下，冻结基座只调提示词难胜任双塔对齐；用低秩增量按 α=0.5 并入主干、用投影器 h_ψ 分离巩固目标，是更稳健的折中。</p>
        </article>
        <article className="cclip-judgment-card">
          <span className="cclip-badge is-orange">带走的判断 3 · 适用边界</span>
          <strong>先验明隐藏前提再选型落地</strong>
          <p>C-CLIP 的亮眼数据站立在“对比损失、大 Batch、短中任务链、非对称 LR”之上；换到小批量或生成式大模型前，必须先重写负样本与蒸馏接口。</p>
        </article>
      </div>

      <section className="cclip-decision-bench">
        <div className="cclip-inline-header">
          <ThemeVignette mode="camera" accent="#228d5c" label="新采风任务选型检验台" />
          <div className="cclip-chip-row" role="group" aria-label="选择落地检验场景">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`cclip-btn ${scId === s.id ? 'is-active' : ''}`}
                onClick={() => setScId(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cclip-decision-body">
          <div className="cclip-decision-spec">
            <strong>输入条件：</strong>
            <span>{cur.spec}</span>
          </div>
          <div className={`cclip-feedback ${cur.tone}`} aria-live="polite">
            <strong>{cur.verdict}：</strong>
            {cur.detail}
          </div>
        </div>
      </section>
    </div>
  );
}
