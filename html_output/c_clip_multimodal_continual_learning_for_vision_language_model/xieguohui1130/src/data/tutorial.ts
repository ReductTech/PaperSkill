import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "C-CLIP: Multimodal Continual Learning for Vision-Language Model",
    "titleZh": "C-CLIP：面向视觉-语言模型的多模态持续学习",
    "venue": "ICLR 2025",
    "authors": "Wenzhuo Liu, Fei Zhu, Longhui Wei, Qi Tian",
    "affiliation": "UCAS · CASIA · HKISI-CAS · Huawei Inc",
    "domain": "多模态持续学习 (Vision-Language Continual Learning)",
    "coreProblem": "预训练 CLIP 难以胜任未见专业域的图文检索，但连续全量微调会摧毁通用零样本能力，传统正则化与提示词微调又会抑制新任务可塑性。",
    "coreInsight": "多模态 LoRA 阶段整合以有界低秩漂移守住通用底力，对比知识巩固 (CKC) 在投影空间对齐图文配对关系，首次实现“学得多、忘得少”甚至反向正迁移。",
    "keywords": [
      "Vision-Language Continual Learning (VLCL)",
      "C-CLIP",
      "Multimodal LoRA Integration",
      "Contrastive Knowledge Consolidation (CKC)",
      "Plasticity-Stability Trade-off"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "全量微调 / 强行空间对齐",
      "desc": "重写底片参数抹除街景直觉；若强锁旧空间则新展品对不上焦",
      "componentId": "cclip-cover-old"
    },
    "newMethod": {
      "title": "C-CLIP（LoRA 整合 + CKC 巩固）",
      "desc": "轻环低秩微调按 α=0.5 并入，看片台对比巩固兼顾新旧域",
      "componentId": "cclip-cover-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "第 1 章 · 问题与基准",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "全量微调导致的灾难性遗忘",
          "desc": "推进连续全量微调阶段，观察专域图文检索提升与通用零样本识别崩溃的此消彼长。",
          "componentId": "cclip-problem-forgetting"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "VLCL 三轨基准与单模态提示词失效",
          "desc": "切换基准对照与 8 阶段遗忘曲线，理解多模态为何不能只冻结主干调提示词。",
          "componentId": "cclip-benchmark-gap"
        }
      ],
      "scenes": [
        {
          "id": "scene-1-problem",
          "title": "预训练 CLIP 连续微调的灾难性遗忘",
          "goal": "点击切换采风阶段，观察专域检索上升时通用零样本能力如何急速坍塌",
          "summary": "预训练 CLIP（ViT-B/16）具有 67.73% ImageNet 零样本准确率，但在 Flickr30K/COCO 仅 35.80%/10.40%；连续全量微调后 ImageNet 零样本暴跌至 23.87%。",
          "interaction": "点击 0→1→2 三个连续微调阶段，联动更新相机曝光/底片状态、专域检索与通用零样本柱高及诊断反馈。",
          "next": "第 2 页：单模态持续学习的提示微调能否直接搬来解决这一问题？",
          "notes": "出处：Section 1 (p.1)、Section 5.1 (p.8)、Table 5 (p.9)。类比边界：相册褪色直观表示预训练一般表征被新域梯度覆盖（Catastrophic Forgetting），实际发生在高维对比特征空间而非像素层面。指标方向：I2T R@1 与零样本准确率均为越高越好（↑）。",
          "componentId": "cclip-problem-forgetting",
          "moduleId": "1.1"
        },
        {
          "id": "scene-1-benchmark",
          "title": "VLCL 三轨基准与提示微调的多模态困境",
          "goal": "对比 CIL、MTIL 与 VLCL 设定，并检验提示词方法在跨模态检索上的失效",
          "summary": "VLCL 在无任务编号 (task-ID-free) 条件下同时考核 8 域持续检索、未见集 HaVG 与 6 个零样本分类集；L2P 和 CPE-CLIP 冻结主干虽保住部分零样本，却严重遗忘下游检索。",
          "interaction": "切换「三轨基准设定」与「提示词 vs C-CLIP 实证」，并可点选对比方法查看第 8 阶段保留率。",
          "next": "第 3 页：既然不能简单冻结主干，传统正则化方法为何仍然在“可塑性-稳定性”间左右为难？",
          "notes": "出处：Table 1 (p.3)、Section 3 & Table 2 (p.4)、Section 5.2 & Table 8 (p.10)。Table 8 显示 8 任务后 L2P/CPE-CLIP 的 ImageNet ZS 为 56.04%/55.40%，但 Flickr30K I2T-T1 跌至 47.74%/52.87%，证明跨模态检索必须同步微调视觉与文本双编码器。",
          "componentId": "cclip-benchmark-gap",
          "moduleId": "1.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "第 2 章 · 正则化冲突",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "特征对齐正则与 CLIP 损失的优化冲突",
          "desc": "调节正则约束强度 λ，观察传统空间拉回梯度如何与 CLIP 对比梯度反向对抗，以及 CKC 如何同向协同。",
          "componentId": "cclip-loss-conflict"
        }
      ],
      "scenes": [
        {
          "id": "scene-2-conflict",
          "title": "正则化困境：为何传统方法“忘得少是因为学得少”",
          "goal": "拖动约束强度 λ，观察特征对齐正则与 CLIP 对比优化的梯度冲突",
          "summary": "EWC、LwF、Mod-X 等方法通过约束新模型输出直接贴近旧特征空间来防遗忘，但这会与新任务的 CLIP 对比损失产生方向冲突，导致模型逐渐丧失可塑性。",
          "interaction": "拖动约束强度 λ (0.0→1.0)，同步比较左屏直接空间对齐与右屏 C-CLIP 投影对比的梯度夹角与合成损失走势。",
          "next": "第 4 页：既然强锁空间坐标不可行，C-CLIP 如何用第一步「多模态 LoRA 整合」温和控制参数漂移？",
          "notes": "出处：Section 1 (p.2)、Section 4.1-4.2 (p.5-6)、Figure 3 (p.6)、Figure 4 (p.7)、Figure 8 (p.9)。注意：图中渐变矢量角与单步模拟轨迹为机制合成演示，用于直观揭示 Figure 3(c)-(d) 与 Figure 4(c)-(d) 所报告的“正则损失与 CLIP 损失冲突 vs 同向”原理。",
          "componentId": "cclip-loss-conflict",
          "moduleId": "2.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "第 3 章 · 多模态 LoRA 整合",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "低秩参数限制与阶段末权重整合",
          "desc": "切换 LoRA 秩 r 并拖动阶段合并系数 α，理解无任务编号部署与 Lipschitz 有界漂移。",
          "componentId": "cclip-lora-integration"
        }
      ],
      "scenes": [
        {
          "id": "scene-3-lora",
          "title": "多模态 LoRA 整合：用极少参数有界约束漂移",
          "goal": "调整低秩 r 与合并系数 α，观察可训练参数压缩、理论 Lipschitz 上界与遗忘抑制",
          "summary": "C-CLIP 冻结旧双编码器参数，仅在视觉与文本编码器训练低秩矩阵 A, B（r=16 时可训练参数由 149M 降至 29.1M），并在阶段末按 α=0.5 并入主干以消除任务编号依赖。",
          "interaction": "切换 LoRA 秩（Full / R=8 / R=16 / R=32 / R=64）并拖动合并系数 α ∈ [0.1, 1.0]，联动更新 Table 6 实测与 Eq. (2)-(4) 漂移上界。",
          "next": "第 5 页：LoRA 保住了旧知却仍偏保守，对比知识巩固 (CKC) 如何让新任务学习甚至超越全量微调？",
          "notes": "出处：Section 4.1 Eq. (2)-(4) (p.5)、Table 6 (p.9)、Appendix A.1 Eq. (7)-(24) (p.15-16)。注意边界：Appendix A.1 针对具有有界 Lipschitz 激活函数及有界范数的 N 层 MLP 给出数学归纳证明，用于解释限制权重偏移 ||θ - θ^{t-1}|| ≤ ε/K_f 为何能约束特征输出偏移。",
          "componentId": "cclip-lora-integration",
          "moduleId": "3.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "第 4 章 · 对比知识巩固",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "投影空间对比知识巩固 (CKC)",
          "desc": "开关投影器 h_ψ、调节温度 τ 并点选样张对，直观计算拼接特征矩阵与 Eq. (5) 对比巩固损失。",
          "componentId": "cclip-ckc-projector"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "组件协同消融与双塔非对称学习率",
          "desc": "切换 LoRA 与 CKC 组合并调节文本/视觉学习率比（1× / 10× / 80×），验证双塔互补与调参规律。",
          "componentId": "cclip-ablation-lr"
        }
      ],
      "scenes": [
        {
          "id": "scene-4-ckc",
          "title": "CKC：在投影空间对齐正负配对关系",
          "goal": "操作对照看片台：切换投影器 h_ψ 与温度 τ，观察正样本拉近、负样本推开",
          "summary": "CKC 在双编码器后加入投影器 h_ψ，将新模型投影拼接特征 h̃_i^t 与旧模型拼接特征 z̃_i^{t-1} 在批内 2N 实例间做对称 InfoNCE 对比，既保留拓扑关系又释放新任务可塑性。",
          "interaction": "切换投影器 h_ψ 开关、调节温度 τ (0.05–0.40) 并点击 3 组合成图文样张，实时重算对称对比概率矩阵与 L_CKC 损失。",
          "next": "第 6 页：LoRA 与 CKC 各自单独使用为何都不够？双塔学习率又为何不能设成一样？",
          "notes": "出处：Section 4.2 Eq. (5)-(6) (p.6-7)、Figure 4 (p.7)。边界说明：左侧 3 组样本的相似度矩阵为可验证的合成数值算例（真实训练中 N=1024 或 256），用于演示 Eq. (5) 的拼接归一化与 τ 锐化机制。",
          "componentId": "cclip-ckc-projector",
          "moduleId": "4.1"
        },
        {
          "id": "scene-4-ablation",
          "title": "组件消融与跨模态非对称学习率",
          "goal": "对比 LoRA 与 CKC 的消融数据，并验证文本端 80× / 10× 学习率的关键作用",
          "summary": "Table 5 证明仅用 LoRA 抑制遗忘但压低新任务（COCO I2T 38.17%），仅用 CKC 强化新任务却遗忘严重（ZS-I1K 45.67%），两者结合达 43.04% 与 65.31%；COCO 上文本学习率需设视觉端 80 倍。",
          "interaction": "点选 4 种模块消融组合（Table 5）与 3 档文本/视觉学习率比（1×/10×/80×），观察多指标柱图与图文检索响应变化。",
          "next": "第 7 页：把全套 C-CLIP 放到 8 个跨领域数据集与未见集上，实际战绩如何？",
          "notes": "出处：Table 5 (p.9)、Figure 7 (p.9)、Figure 8 (p.9)、Implementation details (p.8)、Appendix A.2 (p.16-17)。COCO 上图像端学习率 5e-7、文本端 4e-5 (80×)；Flickr30K 与 Pet-Sketch 为 10×（基础学习率 1e-5 与 3e-5）。",
          "componentId": "cclip-ablation-lr",
          "moduleId": "4.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "第 5 章 · 八域实验验证",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "VLCL 三轨实证：检索、零样本与反向正迁移",
          "desc": "切换四组基准切面（8域均值、阶段轨迹与反向迁移、零样本 PD、ViT 主干缩放），核验论文实测表现。",
          "componentId": "cclip-benchmark-results"
        }
      ],
      "scenes": [
        {
          "id": "scene-5-results",
          "title": "八域持续学习实证：反向正迁移与零样本保持",
          "goal": "切换 4 个评测切面，明确数据集、协议与指标方向（↑越高越好 / ↓越低越好）",
          "summary": "8 个领域顺序微调后，C-CLIP 平均 I2T R@1 达 40.83%（超 ZSCL +9.58），T2I R@1 达 37.97%（+7.14）；ImageNet 退化率 PD 降至 7.42，且 Flickr30K 在后续任务中反向升至 84.40%。",
          "interaction": "切换「8域平均检索」「阶段轨迹与反向迁移」「零样本退化率 PD↓」「ViT 主干缩放」，逐项核验 Table 3/4/7/8 与 Figure 5 数据。",
          "next": "第 8 页：把 C-CLIP 放回整个持续学习方法谱系，它到底在参数复用与隔离之间做出了怎样的权衡？",
          "notes": "出处：Table 3 (p.7)、Figure 5 (p.7)、Table 4 & Figure 6 (p.8)、Table 7 & Table 8 (p.10)。协议与指标方向：I2T/T2I R@1 (↑ 越高越好) 在 8 域训练全结束后统一评测；Zero-shot Acc (↑)；PD = Acc(原CLIP) - Acc(第8任务后) (↓ 越低越好)。ViT-L 因显存限制 batch size 由 1024 降至 256。",
          "componentId": "cclip-benchmark-results",
          "moduleId": "5.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "第 6 章 · 方法谱系与权衡",
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "持续学习谱系中的复用与隔离坐标",
          "desc": "点击五大持续学习范式或切换部署约束条件，分析参数复用、隔离边界与多模态适配条件。",
          "componentId": "cclip-cl-genealogy"
        }
      ],
      "scenes": [
        {
          "id": "scene-6-genealogy",
          "title": "持续学习谱系：参数复用与隔离的权衡坐标",
          "goal": "点选 5 类代表范式，对比“何时该共享复用、何时该隔离约束”的设计选择",
          "summary": "在全量复用（遗忘）、参数钉住（冲突）、回放/蒸馏（存储与参考集依赖）与提示/专家隔离（跨模态受限）之间，C-CLIP 以低秩参数合并加投影对比巩固走出兼顾路径。",
          "interaction": "点击坐标系中的 5 类方法家族或右侧条件过滤器，查看其复用/隔离机制、Task-ID 依赖、显存开销与跨模态适用性。",
          "next": "第 9 页：站在批判性视角审视，C-CLIP 的这些前提在真实场景中何时会失效？",
          "notes": "出处：Section 2.1 (p.3)、Table 1 (p.3)、Table 3 (p.7)、Table 8 (p.10)。本页将论文直接评测对比的 EWC、ZSCL、Mod-X、MOE-CL、DKR、L2P、CPE-CLIP 及综述提及的 ER/iCaRL 置于统一的「参数复用 vs 隔离」谱系中进行结构化比较。",
          "componentId": "cclip-cl-genealogy",
          "moduleId": "6.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "第 7 章 · 局限、改进与判断",
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "前提诊断、失效边界与改进路线",
          "desc": "逐一剖析 C-CLIP 的四大前提假设、真实失效代价，以及对应改进设想与其引入的新问题。",
          "componentId": "cclip-critical-limits"
        },
        {
          "kind": "module",
          "id": "7.2",
          "title": "研究判断与新场景落地检验",
          "desc": "凝练从本文带走的三条可迁移判断，并在三类实际应用情境中完成方案选型检验。",
          "componentId": "cclip-takeaway-judgment"
        }
      ],
      "scenes": [
        {
          "id": "scene-7-critique",
          "title": "局限与适用条件：前提何时失效及改进代价",
          "goal": "点击四大隐藏前提，展开真实失效场景、Table 9 耗时开销与可行的改进设想",
          "summary": "C-CLIP 依赖对比双塔损失、大批量负样本 (N=1024)、固定合并 α=0.5（仍有缓降且 +25.2% 耗时）及手工 80×/10× 学习率比；脱离这些前提时需结合动量队列、正交子空间或自回归蒸馏改进。",
          "interaction": "点选 4 项前提假设，对比查看「依赖前提 → 现实失效代价 → 改良思路与新引入的权衡」，并核对 Table 9 实测耗时。",
          "next": "第 10 页（收官）：总结我们从 C-CLIP 带走的核心判断，并测试不同现实场景的选型决策。",
          "notes": "出处：Table 4 (p.8)、Table 7 & 8 (p.10)、Appendix A.2-A.4 & Table 9 (p.16-17)。Table 9 实测 COCO 单 epoch 耗时：Fine-tune 44.58s，+LWF 53.20s (+19.3%)，+Mod-X 57.13s (+28.2%)，+CKC 56.07s (+25.2%)。改进设想与新问题为基于持续学习研究脉络的批判性分析。",
          "componentId": "cclip-critical-limits",
          "moduleId": "7.1"
        },
        {
          "id": "scene-7-takeaway",
          "title": "总结与带走的判断：如何决策多模态持续学习",
          "goal": "明确从本文带走的研究与工程准则，并在三类真实任务中验证选型直觉",
          "summary": "核心判断：优化方向一致性比约束强度更重要；低秩合并加投影对比是在无 Task-ID 下平衡复用与隔离的高性价比设计；任何算法都受限于底层损失结构与批统计假设。",
          "interaction": "点击 3 个典型工程落地场景，检验是否直接适用 C-CLIP 或必须对框架做结构改造。",
          "next": "教程完结。可点击右上「讲稿」查看各页论文原始出处与边界说明。",
          "notes": "综合全篇（Sec 1–6, Appendix A.1–A.4）。鼓励学习者形成可迁移的判断标准，而非死记 C-CLIP 的数字或公式。",
          "componentId": "cclip-takeaway-judgment",
          "moduleId": "7.2"
        }
      ]
    }
  ]
};
