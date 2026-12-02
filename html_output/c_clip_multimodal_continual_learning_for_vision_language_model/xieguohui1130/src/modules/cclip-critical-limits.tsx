import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

const LIMITS = [
  {
    id: 'arch',
    tab: '1. 仅限对比双塔',
    premise: '依赖对称图文对比损失 (L_CLIP) 与双编码器特征拼接（Appendix A.4）。',
    failCase: '面对 LLaVA、Qwen-VL 等采用自回归语言建模交叉熵损失的生成式多模态大模型时，无法直接构造双塔拼接特征对比。',
    fix: '改进设想：仅将 C-CLIP 用于保护多模态大模型中的 CLIP 视觉编码器，并在 LLM 端引入响应/注意力蒸馏。',
    newCost: '引入新问题：自回归词表维度的蒸馏显存与算力极大，且易受语言生成长序列误差累积影响。',
  },
  {
    id: 'batch',
    tab: '2. 大 Batch 负样本依赖',
    premise: 'CKC 依赖批内 2N 个对比实例（主实验 8×4090 上 N=1024，ViT-L 显存受限降至 256）。',
    failCase: '在端侧微调或小显存单卡场景（如 N=16/32），批内负样本急剧匮乏，对比巩固失去足够反例支撑而退化。',
    fix: '改进设想：引入 MoCo 式动量特征队列或轻量类原型库，把负样本容量与当前 Batch Size 解耦。',
    newCost: '引入新问题：队列中历史阶段投影特征会随模型更新而过时 (staleness)，需额外维护动量同步。',
  },
  {
    id: 'drift',
    tab: '3. 固定 α=0.5 与 +25.2% 开销',
    premise: '全实验固定 α=0.5 线性合并（Eq. 2），且每步须同时前向旧模型与新模型计算 CKC。',
    failCase: 'Task 1→8 后 ImageNet ZS 仍从 67.73% 缓降至 60.31%（Table 4）；若任务数 T ≫ 8，累加漂移仍将累积；且 COCO 每 epoch 耗时增 25.2%（Table 9）。',
    fix: '改进设想：改用基于任务干涉度的自适应合并（如 TIES / MagMax）或正交低秩子空间约束（O-LoRA）。',
    newCost: '引入新问题：需估计任务间梯度/奇异向量冲突或存储历史正交基，增加额外显存与超参调度复杂度。',
  },
  {
    id: 'lr',
    tab: '4. 跨模态学习率极敏感',
    premise: '双塔更新速度高度不对称：COCO 需文本 LR 为图像端 80×，其余数据集为 10×（Fig 7 & App A.2）。',
    failCase: '新领域上线若沿用常规等学习率，I2T R@1 会明显退化，迫使每个新域都要重扫学习率配比。',
    fix: '改进设想：按各模态梯度范数比或层归一化动态平衡双塔有效步长（Adaptive Modal LR Scaling）。',
    newCost: '引入新问题：图文数据噪声分布变化时，实时梯度比估计容易剧烈抖动，需要平滑窗口与防崩裁剪。',
  },
] as const;

export function CriticalLimitsScene() {
  const [limId, setLimId] = useState<(typeof LIMITS)[number]['id']>('arch');
  const cur = LIMITS.find((l) => l.id === limId) || LIMITS[0];

  return (
    <div className="ppt-layout cclip-l02">
      <div className="cclip-l02-main">
        <div className="cclip-inline-header">
          <ThemeVignette mode="darkroom" accent="#c43f52" label="暗房失效边界核查" />
          <div className="cclip-chip-row" role="group" aria-label="选择前提局限维度">
            {LIMITS.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`cclip-btn ${limId === l.id ? 'is-active' : ''}`}
                onClick={() => setLimId(l.id)}
              >
                {l.tab}
              </button>
            ))}
          </div>
        </div>

        <div className="cclip-critique-grid">
          <div className="cclip-crit-box is-premise">
            <strong>依赖前提</strong>
            <p>{cur.premise}</p>
          </div>
          <div className="cclip-crit-box is-fail">
            <strong>真实场景何时不成立 &amp; 代价</strong>
            <p>{cur.failCase}</p>
          </div>
          <div className="cclip-crit-box is-fix">
            <strong>可行改进路线</strong>
            <p>{cur.fix}</p>
          </div>
          <div className="cclip-crit-box is-newcost">
            <strong>改进引入的新权衡</strong>
            <p>{cur.newCost}</p>
          </div>
        </div>
      </div>

      <aside className="cclip-l02-aside">
        <div className="cclip-panel-title">训练耗时实测 (Table 9)</div>
        <svg viewBox="0 0 420 260" className="cclip-chart-svg" role="img" aria-label="COCO数据集单epoch训练耗时对比">
          <rect x="0" y="0" width="420" height="260" rx="12" fill="#f5f8f0" />
          <text x="20" y="34" fill="#21324a" fontSize="19" fontWeight="800">COCO 40 epoch 平均耗时 (秒/epoch ↓)</text>
          {[
            { name: 'Fine-tune', val: 44.58, color: '#68778f', tag: '基准' },
            { name: '+ LWF', val: 53.2, color: '#27446e', tag: '+19.3%' },
            { name: '+ CKC (本文)', val: 56.07, color: '#228d5c', tag: '+25.2%' },
            { name: '+ Mod-X', val: 57.13, color: '#f07e47', tag: '+28.2%' },
          ].map((r, i) => {
            const y = 62 + i * 48;
            const w = Math.round((r.val / 65) * 140);
            return (
              <g key={r.name}>
                <text x="20" y={y + 22} fill="#21324a" fontSize="17" fontWeight="700">{r.name}</text>
                <rect x="140" y={y + 2} width={w} height="26" rx="6" fill={r.color} />
                <text x={148 + w} y={y + 22} fill={r.color} fontSize="16" fontWeight="800">
                  {r.val.toFixed(2)}s {r.tag}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="cclip-feedback is-warn">
          同维度对比：C-CLIP 虽省去旧样本回放与 Task-ID，但训练期仍须多一次旧模型前向（+25.2% 耗时），并非零代价。
        </div>
      </aside>
    </div>
  );
}
