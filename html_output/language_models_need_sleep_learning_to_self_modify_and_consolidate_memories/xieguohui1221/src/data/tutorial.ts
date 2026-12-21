import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Language Models Need Sleep: Learning to Self-Modify and Consolidate Memories",
    "titleZh": "语言模型需要睡眠：学会自我修改与记忆巩固",
    "venue": "arXiv:2606.03979v2 · Google Research & Cornell (2026)",
    "authors": "Ali Behrouz, Farnoosh Hashemi, Adel Javanmard, Vahab Mirrokni",
    "affiliation": "Google Research & Cornell University",
    "domain": "大语言模型持续学习 · 记忆巩固与自我改进",
    "coreProblem": "静态大语言模型部署后陷入“顺行性遗忘”困境：上下文学习的新知识随会话结束即清空，而直接参数微调又极易引发灾难性遗忘。",
    "coreInsight": "用“清醒—睡眠”交替周期取代传统“训练—测试”切分：睡眠期通过参数扩容与向上自知识播种（SKS）将高频脆弱记忆巩固到低频长期参数，再借做梦自生成课程递归自我改进。",
    "keywords": [
      "Continual Learning",
      "Memory Consolidation",
      "Knowledge Seeding",
      "Continuum Memory System",
      "Dreaming",
      "On-Policy Self-Distillation"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "静态上下文学习 / 直接参数微调",
      "desc": "白日速记随会话清空，硬改旧卷则涂毁原有知识（灾难性遗忘）。",
      "componentId": "sleep-cover"
    },
    "newMethod": {
      "title": "Sleep 范式（记忆巩固 + 做梦自改进）",
      "desc": "清醒期速记，睡眠期开辟新低秩活页夹向上蒸馏，并跨架抽卡自测进化。",
      "componentId": "sleep-cover"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "顺行性遗忘与清醒—睡眠周期",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "顺行性遗忘与清醒—睡眠周期对比",
          "desc": "切换静态 ICL、连续 SFT 与 Sleep 周期，观察多任务流下的旧知识保留与新知吸收。",
          "componentId": "wake-sleep-amnesia"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "连续记忆系统（CMS）多频率频谱",
          "desc": "调节记忆层级数 k、最低频周期与时间步 i，观察公式 (1)-(2) 的模除触发机制。",
          "componentId": "cms-frequency-spectrum"
        }
      ],
      "scenes": [
        {
          "id": "scene-1-1",
          "title": "大模型的顺行性遗忘困境与清醒—睡眠周期",
          "goal": "为什么静态大模型会陷入“知识过时”与“灾难性遗忘”的两难，而持续学习需要清醒与睡眠交替？",
          "summary": "对比静态上下文学习、直接参数微调与清醒—睡眠范式在顺序任务流中的记忆保留差异。",
          "interaction": "切换三种生命周期范式并拖动顺序任务进度，观察长期书架与清醒书桌的动态变化。",
          "next": "接下来剖析支撑多时间尺度记忆的底层结构：连续记忆系统（CMS）。",
          "notes": "论文出处：第 1–4、6 页，Section 1 & 3.1，Figure 1。类比边界：书桌便签与书架归档帮助理解短期与长期存储的分离，但真实神经记忆巩固通过梯度累积与同策略蒸馏完成而非物理搬运。论文指出仅靠清醒期的在线巩固（如 Hope）仍受限于固定容量与检索依赖，因此需要离线睡眠期。",
          "componentId": "wake-sleep-amnesia",
          "moduleId": "1.1"
        },
        {
          "id": "scene-1-2",
          "title": "连续记忆系统（CMS）：多频率记忆频谱",
          "goal": "如何用不同更新频率的 MLP 链打破“注意力瞬时遗忘”与“MLP 永久静态”的二元对立？",
          "summary": "通过可调多级书架时钟演示公式 (1)-(2) 中块长度 C^(ℓ) 与更新频率 f_ℓ 的分层触发关系。",
          "interaction": "调整记忆层级数 k、最慢层周期与当前步数 i，观察各级记忆块何时触发累积梯度更新。",
          "next": "当高频块即将刷新时，如何不覆盖旧知识而将其精华沉淀到低频块？进入第二章记忆巩固。",
          "notes": "论文出处：第 5–6 页，Section 2.2，Definition 1，Eq. (1)-(2)，Figure 4 & 7。前提条件：假设 C^(ℓ) 可被 C^(ℓ-1) 整除；当 k=1 时退化为标准 Transformer。图 4 实验验证：增加记忆层级数持续提升长上下文表现，而提高最低频率（缩短最慢周期）会削弱长期保留。",
          "componentId": "cms-frequency-spectrum",
          "moduleId": "1.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "记忆巩固：参数扩容与三步协议",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "参数扩容与“计算—巩固—更新”协议",
          "desc": "分步操作 Compute-Consolidate-Update 协议与低秩维度 d_low，观察教师冻结、学生扩容与突触修剪。",
          "componentId": "compute-consolidate-update"
        }
      ],
      "scenes": [
        {
          "id": "scene-2-1",
          "title": "参数扩容与“计算—巩固—更新”三步协议",
          "goal": "为什么高频向低频多次巩固会触发遗忘，以及如何用低秩专家扩容与突触修剪安全转存？",
          "summary": "拆解 Compute、Consolidate、Update 三阶段与低秩专家 {A,B} 的掩码扩容机制。",
          "interaction": "切换三阶段并调节低秩维度 d_low 或关闭参数扩容，观察高频发送端与低频接收端的参数状态变化。",
          "next": "对照原论文架构图，检视多频率层级与路由专家的完整工程排布。",
          "notes": "论文出处：第 7–9 页，Sections 3.2–3.3，Figure 2、7、8，Appendix B。工程实现注记（Page 9）：为避免动态修改张量维度，可预先分配参数并在首次激活前于前向和反向传播中掩码屏蔽；附录 B 使用 5 个维度 64 的附加 MLP 块，保持激活参数量与 3B/8B 基座相同。",
          "componentId": "compute-consolidate-update",
          "moduleId": "2.1"
        },
        {
          "id": "scene-2-2",
          "title": "原论文架构图解：多级记忆与路由巩固",
          "goal": "记忆巩固流程（图 2）与 1k→5k→10k 多频层级（图 7）在原论文架构中如何衔接？",
          "summary": "嵌入原论文图 2 与图 7 高清架构图，逐项解析 MoE 路由、参数激活与分级巩固链路。",
          "interaction": "切换图 2（记忆巩固总览）与图 7（多频率记忆层级），结合中文要点核对架构关系。",
          "next": "明确了容量扩容结构后，深入向上蒸馏的数学目标：自知识播种（SKS）与模仿学习。",
          "notes": "论文出处：Page 7 Figure 2 与 Page 22 Figure 7。此页为原图剖析页，旨在确保学习者能将书房多层书架的类比直接映射回原论文的 MoE 路由与多频 FFN 图示；下一页立刻回到可操作的自知识播种计算实验台。",
          "componentId": "consolidation-blueprint"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "自知识播种（SKS）与模仿学习",
      "modules": [
        {
          "kind": "module",
          "id": "2.2",
          "title": "自知识播种（SKS）与模仿学习实验台",
          "desc": "实时调节 λ、α、γ 与编辑距离 z，计算公式 (3)-(4) 的语义与编辑距离奖励及 L_KS 平衡。",
          "componentId": "knowledge-seeding-lab"
        }
      ],
      "scenes": [
        {
          "id": "scene-2-3",
          "title": "自知识播种（SKS）：同策略蒸馏与模仿学习",
          "goal": "当学生比教师更大且睡眠期无外部数据时，如何既传递知识又教会学生模仿教师的采样方式？",
          "summary": "构建 GKD 同策略蒸馏与 RL 模仿学习（语义奖励 r_sem + Levenshtein 奖励 r_abs）的实时计算实验台。",
          "interaction": "拖动 λ、α、γ、编辑距离 z 并切换语义判定，实时观察公式 (3)-(4) 奖励变化与退化警示。",
          "next": "完成类似慢波睡眠（NREM）的记忆巩固后，进入类似快速眼动（REM）的做梦自我改进阶段。",
          "notes": "论文出处：第 8–9 页，Section 3.3，Eq. (3)-(4) 及 L_KS。注意：优化同策略蒸馏时不对学生采样分布反向传播，以提升稳定性与速度；r_sem 依赖冻结语义奖励模型（这也是第五章批判性讨论的潜在局限之一）。",
          "componentId": "knowledge-seeding-lab",
          "moduleId": "2.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "做梦自改进：跨专家合成与梯度筛选",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "REM 做梦阶段与 MoE 随机专家路由",
          "desc": "切换任务上下文与随机专家开关，观察跨专家知识混搭如何打破近视采样瓶颈。",
          "componentId": "dreaming-random-expert"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "梯度重要性筛选与 ReST^EM 闭环",
          "desc": "调节 Top-k 与随机保留数 b，体验公式 (5) 隔离 LoRA 试错与算力节约权衡。",
          "componentId": "gradient-dream-filter"
        }
      ],
      "scenes": [
        {
          "id": "scene-3-1",
          "title": "REM 做梦：MoE 随机专家与新颖探索",
          "goal": "为什么做梦阶段要在 MoE 路由中故意混入一个不相关随机专家？",
          "summary": "类比 REM 睡眠的跨记忆联想，解析随机低秩专家选择如何解决 SEAL 仅在旧空间采样的局限。",
          "interaction": "切换数学推理、SQuAD 事实与 ARC 网格任务，并开关随机专家注入，对比梦境合成结果。",
          "next": "生成 m 条候选梦境后，如何避免昂贵的内循环 SFT？进入梯度重要性筛选与 ReST^EM。",
          "notes": "论文出处：第 9–10 页，Section 3.4，Table 3 消融。类比边界：随机抽书架卡片帮助理解跨专家特征混搭，但实际操作是在每个 MoE 块的路由输出中额外叠加随机低秩专家前向贡献。Table 3 证实移除随机专家会使 SQuAD CPT (n=200) 准确率下降 1.5%。",
          "componentId": "dreaming-random-expert",
          "moduleId": "3.1"
        },
        {
          "id": "scene-3-2",
          "title": "梯度重要性筛选与 ReST^EM 闭环自改进",
          "goal": "如何用梯度重要性过滤低价值梦境，并用隔离 LoRA 试错的二元奖励驱动递归自我改进？",
          "summary": "展示 g_DR 梯度评分、Top-k + b 随机保留、隔离 LoRA 微调及公式 (5) 二元奖励机制。",
          "interaction": "调节 Top-k 与 b 参数，观察候选池中入选梦境的 r=1 命中率与内循环算力节约比例。",
          "next": "完成两阶段睡眠算法后，进入第四章全面检验论文在四大基准上的实证结果与消融数据。",
          "notes": "论文出处：第 10 页，Section 3.4，Eq. (5)，Appendix B.3（ARC 任务中每题采样 60 条梦境、拒绝 45 条）。注意：示意池中 12 条样本用于直观呈现 Top-k+b 的算力与多样性权衡，非实测曲线；公式 (5) 依赖可评估的下游指标 τ(·)，这也是第五章批判性分析的重点。",
          "componentId": "gradient-dream-filter",
          "moduleId": "3.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "多维实证评估与消融剖析",
      "modules": [],
      "scenes": [
        {
          "id": "scene-4-1",
          "title": "数学推理与记忆巩固消融（Table 1–2）",
          "goal": "记忆巩固在数学推理任务上相对 SFT、GRPO 和 OPSD 的真实增益与各组件贡献是多少？",
          "summary": "以零基线统计柱图呈现 Qwen3-8B / 1.7B 在 AIME-24/25 与 HMMT-25 的精确成绩及 Table 1 消融拆解。",
          "interaction": "切换模型规模、消融视图与三个竞赛基准，核对各组件移除后的精确分差。",
          "next": "检验完数学推理后，查看记忆巩固在持续学习与 10M 超长上下文上的表现。",
          "notes": "论文出处：Pages 11–13, 26，Section 4.1–4.2，Table 1、Table 2、Table 5。注：论文第 13 页 4.2 节正文误写为“reported in Figure 1”，实际对应第 11 页 Table 1；所有数值均为 average@16（↑ 越高越好）。",
          "componentId": "math-reasoning-bench"
        },
        {
          "id": "scene-4-2",
          "title": "持续学习与超长上下文表现（Figures 3–6）",
          "goal": "多级记忆巩固在类增量分类、长上下文理解、持续新语言翻译与 10M 长度检索中表现如何？",
          "summary": "分场景检视论文 Figures 3–6 四大基准趋势，明确指标方向与超长上下文微调前提。",
          "interaction": "切换四大基准场景，对比 Sleep 与传统基线，并核查 QASPER 反向指标与 BABILong 边界。",
          "next": "接着评估开启完整“巩固 + 做梦”双阶段后在 SQuAD 知识内化与 ARC 抽象推理上的实测结果。",
          "notes": "论文出处：Pages 10–12, 25–26，Section 4.1，Figures 3–6，Appendix B.1–B.2。特别注意：QASPER 使用 Perplexity（↓ 越低越好），其余三项为 Accuracy 或 ChRF（↑ 越高越好）；BABILong 小模型（含 Hope）若无官方微调均大幅退化。",
          "componentId": "continual-long-context-bench"
        },
        {
          "id": "scene-4-3",
          "title": "知识内化（SQuAD）与少样本抽象推理（ARC）",
          "goal": "结合做梦自改进后，完整 Sleep 范式如何超越 SEAL？各组件消融与评测边界是什么？",
          "summary": "展示 Table 3 SQuAD（n=1 / n=200）与 Table 4 ARC 精确数值，突出移除做梦后的显著掉点与 ARC 子集边界。",
          "interaction": "切换 SQuAD 持续预训练、单段模式与 ARC 少样本视图，审视精确得分与评测条件。",
          "next": "看完亮眼实验数据后，进入第五章：以批判性视角审视效率权衡、容量上限与四大未解局限。",
          "notes": "论文出处：Pages 12–13, 26，Section 4.1–4.2，Table 3、Table 4，Appendix B.3。批判性核查：ARC 实验采用 Llama-3.2-1B 在过滤后的 11 训练 / 8 评测任务子集上进行（剔除了标准配置无法解出的任务），应避免将其误读为全量 ARC-AGI 得分。",
          "componentId": "knowledge-and-arc-bench"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "批判性思考、效率权衡与范式边界",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "部署效率权衡与预分配容量边界实验台",
          "desc": "调节累计睡眠周期、效率视角与低频巩固间隔，重现容量饱和与过快巩固失效并体验修复策略。",
          "componentId": "efficiency-and-capacity-lab"
        },
        {
          "kind": "module",
          "id": "5.2",
          "title": "四大批判维度与 OPSD 阵营四轴对比",
          "desc": "从容量代谢、冻结奖励漂移、评估器依赖及 OPSD 认知不确定性退化四个维度审视论文边界。",
          "componentId": "critical-perspective-opsd"
        }
      ],
      "scenes": [
        {
          "id": "scene-5-1",
          "title": "算力权衡与容量边界：何时该“睡觉”？",
          "goal": "单步慢 4 倍为何总挂钟时间反而更省？当预分配低秩槽位耗尽或低频过快时会发生什么？",
          "summary": "结合 Appendix B.5 精确挂钟数据与预分配掩码容量模型，提供部署决策与失效修复演练。",
          "interaction": "切换达标挂钟时间与单步成本视角，拖动累计睡眠周期触发容量上限，并切换低频周期观察修复。",
          "next": "最后从方法论高度对比同期 OPSD 阵营，总结本文四大未解局限与未来研究方向。",
          "notes": "论文出处：Pages 9, 11, 26，Section 3.3 Implementation Note、Section 4.1 Figure 4、Appendix B.5。精确数据：同步数下 SFT 速度为 Sleep 的 4×；达到同等 AIME-24 / AIME-25 / HMMT-25 精度时，SFT 反需 4.3× / 3.6× / 4.8× 挂钟时间。",
          "componentId": "efficiency-and-capacity-lab",
          "moduleId": "5.1"
        },
        {
          "id": "scene-5-2",
          "title": "批判性审视：OPSD 对比与四大局限",
          "goal": "跳出作者叙事，客观评估 Sleep 相对同期 OPSD 工作的真实增量以及尚待解决的四大瓶颈。",
          "summary": "拆解预分配容量上限、冻结语义奖励漂移、做梦评估器 τ 依赖，以及相对 OPSD（含 40% OOD 退化警示）的定位。",
          "interaction": "点击切换四大批判维度，对照“论文主张 → 隐含前提 → 失效风险 → 未来破局方向”。",
          "next": "",
          "notes": "论文出处：Pages 8–10, 23–26，Sections 3.3–3.4、Appendix A.4（Kim et al. 2026、SDFT、OPSD、GATES、SD-Zero 等）、Appendix B.2–B.3。批判性总结为评估者与研究者提供可落地的审稿级反思与后续研究切入点。",
          "componentId": "critical-perspective-opsd",
          "moduleId": "5.2"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "scene-1-1": "./thumbnails/scene-1-1.jpg",
    "scene-1-2": "./thumbnails/scene-1-2.jpg",
    "scene-2-1": "./thumbnails/scene-2-1.jpg",
    "scene-2-2": "./thumbnails/scene-2-2.jpg",
    "scene-2-3": "./thumbnails/scene-2-3.jpg",
    "scene-3-1": "./thumbnails/scene-3-1.jpg",
    "scene-3-2": "./thumbnails/scene-3-2.jpg",
    "scene-4-1": "./thumbnails/scene-4-1.jpg",
    "scene-4-2": "./thumbnails/scene-4-2.jpg",
    "scene-4-3": "./thumbnails/scene-4-3.jpg",
    "scene-5-1": "./thumbnails/scene-5-1.jpg",
    "scene-5-2": "./thumbnails/scene-5-2.jpg"
  }
};
