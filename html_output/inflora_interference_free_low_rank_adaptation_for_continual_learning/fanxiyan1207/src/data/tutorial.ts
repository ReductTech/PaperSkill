import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "InfLoRA: Interference-Free Low-Rank Adaptation for Continual Learning",
    "titleZh": "InfLoRA：面向持续学习的无干扰低秩适配",
    "venue": "CVPR 2024 · 南京大学",
    "authors": "Yan-Shuo Liang, Wu-Jun Li",
    "affiliation": "南京大学计算机科学与技术系，新型软件技术国家重点实验室",
    "domain": "视觉持续学习 · 参数高效微调 · 低秩适配",
    "coreProblem": "在无旧样本回放的类增量场景中，如何只训练少量参数学习新任务，同时避免干扰旧任务？",
    "coreInsight": "冻结旧分支与当前 B_t，只训 A_t，等价于在 B_t 行空间内更新 W；B_t 每行位于 N_t ∩ M_t⊥，兼顾新任务可塑性与旧任务保护。",
    "keywords": [
      "持续学习",
      "InfLoRA",
      "低秩适配",
      "子空间投影",
      "ViT",
      "DualGPM"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "共享参数持续改形",
      "desc": "旧分支被新任务反复修改，或随机扩展缺少保护，导致旧任务性能漂移。",
      "componentId": "inflora-cover-old"
    },
    "newMethod": {
      "title": "冻结旧分支，子空间更新",
      "desc": "旧分支与 B_t 冻结，只训 A_t；更新被约束在 N_t ∩ M_t⊥ 子空间内，避免干扰。",
      "componentId": "inflora-cover-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "核心等价性：训练 A_t 等价于子空间内微调 W",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "Proposition 1 的几何解释",
          "desc": "训练 A_t 等价于在 span{b₁ᵗ,...,bᵣᵗ} 内微调 W。投影矩阵 B_tᵀB_t 将梯度限制在 B_t 的行空间内。",
          "componentId": "inflora-ch1-proposition"
        }
      ],
      "scenes": [
        {
          "id": "ch1-proposition",
          "title": "训练 A_t 等价于在哪个子空间内微调 W？",
          "goal": "理解 Proposition 1：只训 A_t 等价于在 B_t 行空间 span{b₁ᵗ,...,bᵣᵗ} 内微调预训练权重 W。",
          "summary": "前向公式 e = Wh + A_t B_t h = W_t h，其中 W_t = W + ΣA_j B_j。训练 A_t 时，对 W_t 的更新为 ∆_A_t W_t = ∆_A_t B_t = -α(∂L/∂e)hᵀB_tᵀB_t = ∆_W W_t · B_tᵀB_t。投影矩阵 B_tᵀB_t 将更新限制在 span{b₁ᵗ,...,bᵣᵗ}。",
          "interaction": "拖动梯度方向滑块，观察投影后的更新方向如何被限制在 B_t 行张成的子空间内；切换 r=2/4/8 查看子空间维度变化。",
          "next": "既然更新被限制在 B_t 行空间，那么这些行从哪里来？下一章看子空间交集设计。",
          "notes": "来源：p.3 Proposition 1，p.4 式(2)-(5)。关键推导：∆_A_t W_t = ∆_A_t B_t = -α∂L/∂A_t · B_t = -α(∂L/∂e)hᵀB_tᵀB_t（式4-5）。投影矩阵 B_tᵀB_t 将 ∆_W W_t 投影到 span{b₁ᵗ,...,bᵣᵗ}。这是 InfLoRA 的数学基础，表明可以通过设计 B_t 的行来控制更新方向。页面用合成向量演示投影效果，不是真实梯度数据。",
          "componentId": "inflora-ch1-proposition",
          "moduleId": "1.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "子空间交集：N_t ∩ M_t⊥ 的设计原理",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "双重约束的几何意义",
          "desc": "B_t 每行位于 N_t ∩ M_t⊥：N_t 保证新任务可塑性，M_t⊥ 保证旧任务正交性。",
          "componentId": "inflora-ch2-intersection"
        }
      ],
      "scenes": [
        {
          "id": "ch2-intersection",
          "title": "为什么 B_t 的行要位于 N_t ∩ M_t⊥？",
          "goal": "理解子空间交集设计：span{b₁ᵗ,...,bᵣᵗ} ⊆ N_t ∩ M_t⊥，兼顾新任务梯度方向（N_t）与旧任务梯度正交（M_t⊥）。",
          "summary": "N_t 近似当前任务梯度空间（由输入 H_t 张成），M_t⊥ 是与旧任务梯度空间 M_t 正交的残余空间。交集 N_t ∩ M_t⊥ 确保：(1) 更新方向与旧任务梯度正交，避免干扰；(2) 保留新任务需要的学习方向。",
          "interaction": "调整 N_t 和 M_t 的夹角（模拟任务相似度），观察交集区域大小变化；切换「仅 N_t」「仅 M_t⊥」「完整交集」查看各自缺陷。",
          "next": "知道了 B_t 行的来源空间，下一章看具体如何从 H_t 计算出 B_t。",
          "notes": "来源：p.4 §3.2.2，要求每行 b_i^t ∈ N_t ∩ M_t⊥。N_t 由 H_t = [h₁ᵗ,...,h_nᵗ] 近似（线性层梯度位于输入张成空间），M_t 由 DualGPM 维护。这是 InfLoRA 的核心设计：正交性消除干扰（stability），保留新任务方向保证学习能力（plasticity）。页面用可调角度的合成空间演示几何关系，非真实数据空间维度。",
          "componentId": "inflora-ch2-intersection",
          "moduleId": "2.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "投影与 SVD：从 H_t 计算 B_t",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "三步构造 B_t",
          "desc": "步骤1：投影 Ĥ_t = H_t - M_t M_tᵀH_t 或 M_t⊥(M_t⊥)ᵀH_t；步骤2：SVD 分解 Ĥ_tᵀ = V_t Σ_t U_t；步骤3：取 B_t = (U_t)_r。",
          "componentId": "inflora-ch3-projection-svd"
        }
      ],
      "scenes": [
        {
          "id": "ch3-projection-svd",
          "title": "如何从输入矩阵 H_t 计算出 B_t？",
          "goal": "掌握 B_t 构造流程：投影去除旧任务方向 → SVD 提取主方向 → 取 top-r 行。",
          "summary": "步骤1：Ĥ_t = H_t - M_t M_tᵀH_t（或 M_t⊥(M_t⊥)ᵀH_t），去除落在 M_t 内的分量。步骤2：对 Ĥ_tᵀ 做 SVD = V_t Σ_t U_t。步骤3：B_t = (U_t)_r，即 U_t 的前 r 行。调整 r 控制保留能量比例与维度。",
          "interaction": "切换投影形式（用 M_t 或 M_t⊥），调整秩 r（2/4/8/16），观察保留能量百分比与 B_t 形状（r × d_i）变化。",
          "next": "B_t 构造完成后如何训练？下一章看训练目标与参数折叠。",
          "notes": "来源：p.5 式(6)-(8)。两种投影形式等价但实现不同：式(6) Ĥ_t = H_t - M_t M_tᵀH_t 用于维护 M_t；式(7) Ĥ_t = M_t⊥(M_t⊥)ᵀH_t 用于维护 M_t⊥。首个任务 M_1 为空，Ĥ₁ = H₁。SVD 作用在 Ĥ_tᵀ（n × d_i），因为 n ≫ r，取 top-r 主方向。页面能量数值是合成示意（4条向量），非论文数据集统计。",
          "componentId": "inflora-ch3-projection-svd",
          "moduleId": "3.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "训练目标与参数折叠",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "训练：只训 A_t，损失只算新类",
          "desc": "前向 e = (W + ΣAⱼBⱼ + A_tB_t)h；损失为掩蔽旧类的局部 CE（式 9）；任务结束后旧分支折叠进 W_t，扩展参数恒定 (d_i+d_o)r。",
          "componentId": "inflora-ch4-training"
        }
      ],
      "scenes": [
        {
          "id": "ch4-training-fold",
          "title": "只训练 A_t，参数量为什么不爆炸？",
          "goal": "理解 InfLoRA 的训练流程：冻结分支求和前向、局部 CE 损失、任务完成后折叠旧分支，扩展参数恒为 (d_i+d_o)r。",
          "summary": "前向传播输出 e = W_t·h = (W + ΣⱼAⱼBⱼ + A_tB_t)·h：旧任务分支全部冻结，只有当前任务的 A_t 可训练。损失为局部交叉熵（式 9）：旧类 logits 被 mask，不需要旧样本回放。任务完成后，旧分支 A_tB_t 融入 W_t，架构不增长，每任务扩展参数恒为 r(d_i+d_o)。注入位置是 ViT 注意力模块的 K/V 线性层。",
          "interaction": "切换「前向 / 损失 / 折叠」三个阶段查看完整训练流程；调整已完成任务数，观察冻结分支数量与折叠后的架构保持不变。",
          "next": "训练流程清楚了，接下来看主实验：InfLoRA 在三个基准上比其他方法好多少？",
          "notes": "来源：p.5 Algorithm 1、Figure 1，式(9) 局部 CE（仅当前任务类）。参数折叠：任务 t 训练完成后 A_tB_t 并入 W_t，推理时活跃分支只有当前任务。扩展参数 (d_i+d_o)r 每任务恒定，总参数不随任务数线性膨胀（区别于逐任务堆叠分支的方法）。旧分支用虚线灰色表示冻结；图中分支数是示意。",
          "componentId": "inflora-ch4-training",
          "moduleId": "4.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "主实验：三个基准上的表现",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "ImageNet-R / CIFAR-100 / DomainNet 主结果",
          "desc": "InfLoRA 在三个基准的全部任务序列上超过最强无回放基线，20 任务长序列优势最大（71.01 vs 66.71）。",
          "componentId": "inflora-ch5-results"
        }
      ],
      "scenes": [
        {
          "id": "ch5-main-results",
          "title": "InfLoRA 的实际效果如何？",
          "goal": "掌握主实验结论：三个基准、不同任务数序列下，InfLoRA 均优于最强无回放基线，且任务数越多优势越明显。",
          "summary": "ImageNet-R（ViT，Table 1）：5/10/20 任务的平均增量准确率为 77.52/75.65/71.01，基线最强为 74.57/71.65/66.71。CIFAR-100（Table 2）：10/20 任务 86.51/85.13，基线 80.55/78.50。DomainNet（Table 2）：5 任务 74.53 vs 70.36。共同点：无回放、任务边界已知、骨干冻结，只有子空间适配分支在学习。",
          "interaction": "切换数据集（ImageNet-R / CIFAR-100 / DomainNet）与指标（平均/最终准确率），观察分组柱状图中 InfLoRA 与最强基线的差距随任务数增加而扩大。",
          "next": "为什么交集子空间这么关键？下一章看 B_t 构造方式的消融实验。",
          "notes": "数值来源：p.6 Table 1（ImageNet-R，InfLoRA 77.52/75.65/71.01，5/10/20 任务平均增量准确率）、p.7 Table 2（CIFAR100 86.51、DomainNet 74.53）。基线柱取各序列最强无回放方法（L2P/DualGPM/C-LoRA 等中最优）。「最终准确率」视图为趋势示意（长序列衰减更大），精确结论以 Avg Acc 为准。设置：类增量、任务边界已知、无回放。",
          "componentId": "inflora-ch5-results",
          "moduleId": "5.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "消融实验：B_t 构造缺任何一项都不行",
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "四种 B_t 构造方式对比",
          "desc": "随机 67.38/76.62，仅 N_t 57.91/70.23，仅 M_t⊥ 74.61/79.67，完整交集 75.65/80.82（Avg/Last，ImageNet-R 10 任务）。",
          "componentId": "inflora-ch6-ablation"
        }
      ],
      "scenes": [
        {
          "id": "ch6-ablation-bt",
          "title": "为什么 B_t 必须同时满足 N_t 和 M_t⊥？",
          "goal": "从消融实验量化理解：去掉正交性（仅 N_t）遗忘严重，去掉可塑性（仅 M_t⊥）学不充分，只有完整交集同时最优。",
          "summary": "四种构造的 Avg/Last Acc（ImageNet-R 10 任务，Table 3）：随机 67.38/76.62；仅 N_t 57.91/70.23（最差，因为没有对旧任务的正交保护）；仅 M_t⊥ 74.61/79.67（比较好，但缺少新任务主方向）；完整 N_t∩M_t⊥ 75.65/80.82（双项最优）。结论：两个约束缺一不可，且正交性对遗忘的影响比可塑性大得多（仅 N_t 比仅 M_t⊥ 低 16.7 点）。",
          "interaction": "点击或按钮切换四种构造，柱状图高亮选中项的 Avg Acc（柱高）和 Last Acc（标注），旁边显示该构造的缺陷与论文结论。",
          "next": "方法很强，但适用范围呢？最后一章看 InfLoRA 的四个边界条件。",
          "notes": "数值来源：p.8 Table 3。四种构造：(1) 随机归一化向量；(2) 对 H_t 直接 SVD 不投影（仅 N_t 方向）；(3) 仅做投影不选主方向（所有 M_t⊥ 方向等权）；(4) 完整流程（投影 + SVD top-r）。仅 N_t 时 Avg 仅 57.91，说明梯度干扰导致严重遗忘；仅 M_t⊥ 时学得不够，说明没有主方向选择会丢失新任务关键信息。",
          "componentId": "inflora-ch6-ablation",
          "moduleId": "6.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "方法边界：InfLoRA 的四个适用前提",
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "四个前提条件",
          "desc": "强预训练 ViT、Transformer K/V 线性层注入、任务边界已知（类增量）、无旧样本回放。这四条共同定义 InfLoRA 的适用射程。",
          "componentId": "inflora-ch7-boundary"
        }
      ],
      "scenes": [
        {
          "id": "ch7-method-boundary",
          "title": "InfLoRA 在哪些条件下才有效？",
          "goal": "掌握 InfLoRA 的四个适用前提：强 ViT 骨干、线性层注入、任务边界已知、无回放类增量，以及各条件背后的原因。",
          "summary": "四个前提：(1) 骨干 ViT 需 ImageNet-21K 量级预训练——特征空间的质量决定子空间分解能否提取有意义的方向；(2) 注入点为线性层（K/V）——Proposition 1 的等价性证明依赖矩阵乘法；(3) 训练时任务边界已知——切换分支和构造 B_t 均需要；(4) 无旧样本回放——局部 CE 损失只算新类，长序列（20 任务）下准确率有所下降。",
          "interaction": "点击任意条件卡片展开详细说明和论文来源定位，了解该前提对应哪个公式或实验设置。",
          "next": "",
          "notes": "来源：骨干选择 p.2 §2.1、注入位置 p.5 §3.3、任务边界 p.1 §1 问题设置、无回放设计 p.5 §3.3。论文未设专节讨论局限性，本章为综合解读。四个条件均有对应实验设置或公式依据，非猜测。",
          "componentId": "inflora-ch7-boundary",
          "moduleId": "7.1"
        }
      ]
    }
  ]
};
