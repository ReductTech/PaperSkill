import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "paper-roadmap": "./thumbnails/paper-roadmap.jpg",
    "compat-failure": "./thumbnails/compat-failure.jpg",
    "entropy-lock": "./thumbnails/entropy-lock.jpg",
    "replay-loop": "./thumbnails/replay-loop.jpg",
    "replay-ablation": "./thumbnails/replay-ablation.jpg",
    "alpha-tradeoff": "./thumbnails/alpha-tradeoff.jpg",
    "entropy-budget": "./thumbnails/entropy-budget.jpg",
    "parallel-branch": "./thumbnails/parallel-branch.jpg",
    "data-incremental": "./thumbnails/data-incremental.jpg",
    "rate-incremental": "./thumbnails/rate-incremental.jpg",
    "backbone-transfer": "./thumbnails/backbone-transfer.jpg",
    "compatibility-frontier": "./thumbnails/compatibility-frontier.jpg",
    "replay-budget": "./thumbnails/replay-budget.jpg",
    "update-scope": "./thumbnails/update-scope.jpg",
    "deployment-balance": "./thumbnails/deployment-balance.jpg"
  },
  "meta": {
    "titleEn": "Towards Backward-Compatible Continual Learning of Image Compression",
    "titleZh": "面向向后兼容的神经图像压缩持续学习",
    "venue": "CVPR 2024",
    "authors": "Zhihao Duan, Ming Lu, Justin Yang, Jiangpeng He, Zhan Ma, Fengqing Zhu",
    "affiliation": "Purdue University · Nanjing University",
    "domain": "基于深度学习的图像压缩",
    "coreProblem": "神经压缩器更新后，旧码流还能不能被新解码器正确读取？",
    "coreInsight": "冻结熵模型并用旧编码器的潜变量做知识回放，可以在学习新数据或新码率时保住旧码流兼容性。",
    "keywords": [
      "向后兼容",
      "知识回放",
      "熵模型",
      "数据增量",
      "码率增量"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "端到端微调",
      "desc": "读孔规则跟着参数一起改变，新曲目能弹，旧纸卷却会失配。",
      "componentId": "cover-old"
    },
    "newMethod": {
      "title": "冻结熵模型 + 知识回放",
      "desc": "读孔规则保持锁定，新纸卷训练演奏机构，旧纸卷继续复习。",
      "componentId": "cover-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-overview",
      "title": "先建立整条因果链",
      "modules": [
        {
          "kind": "module",
          "id": "0.1",
          "title": "论文的五步主线",
          "desc": "从旧码流、熵解码失配、冻结熵模型到知识回放与双指标验收。",
          "componentId": "paper-roadmap-lab"
        }
      ],
      "scenes": [
        {
          "id": "paper-roadmap",
          "title": "先看清旧码流为何会失效，以及论文的五步修复路线",
          "goal": "把问题、关键约束和最终方案串成一条可以复述的因果链。",
          "summary": "旧码流依赖旧熵模型；端到端微调改变了概率解释。冻结熵模型保住解码入口，知识回放再约束新解码器认识旧潜变量，最后同时验收新旧性能。",
          "interaction": "依次点击五个步骤，查看每一步的输入、约束、公式和它仍未解决的问题。",
          "next": "下一步拆开端到端微调和旧码流失配之间的具体关系。",
          "notes": "Sections 3.2-4.1 and Tables 3, 6. The roadmap is a teaching synthesis; the five clicks follow the paper's causal argument rather than a single original figure.",
          "componentId": "paper-roadmap-lab",
          "moduleId": "0.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "旧码流为什么会在更新后失效",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "编码器和解码器同时更新",
          "desc": "比较编码器单调、端到端微调和知识回放对旧码流与新数据的影响。",
          "componentId": "compatibility-lab"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "熵模型概率失配",
          "desc": "用读孔概率偏移解释旧熵模型变化后为什么无法稳定恢复符号。",
          "componentId": "entropy-lock-lab"
        }
      ],
      "scenes": [
        {
          "id": "compat-failure",
          "title": "更新编码器和解码器并不天然兼容旧码流",
          "goal": "区分旧码流能否解码与新数据性能两个目标。",
          "summary": "只调编码器能保住解码器，端到端微调能提高新数据表现，却可能让旧码流失效。",
          "interaction": "选择三种微调策略，比较旧纸卷运行状态和 BD-Rate。",
          "next": "下一步看熵模型改变为何会直接打断解码。",
          "notes": "Table 3, proposed model. BD-Rate relative to VTM 22.0, lower is better. Old streams and new CelebA data use separate columns.",
          "componentId": "compatibility-lab",
          "moduleId": "1.1"
        },
        {
          "id": "entropy-lock",
          "title": "熵模型一变，旧码流就可能按错误概率解码",
          "goal": "把概率模型变化与旧符号序列失配联系起来。",
          "summary": "范围编码依赖原始概率分区；同一个码点在变化后的分区里可能落到错误符号，后续步骤继续累积偏差。",
          "interaction": "拖动符号概率偏移，观察旧符号与新解码序列从哪一位开始分叉。",
          "next": "如果熵模型不能变，编码器和解码器还能怎样继续学习？",
          "notes": "Section 3.2. The page uses a three-symbol arithmetic/range-coding toy with fixed code point 0.5166 and sequence 02100; it is not an actual latent histogram or a full entropy decoder reproduction.",
          "componentId": "entropy-lock-lab",
          "moduleId": "1.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "冻结熵模型与知识回放",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "双分支训练目标",
          "desc": "新数据分支学习适应，旧编码器潜变量分支保持解码兼容。",
          "componentId": "replay-loop-lab"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "知识回放消融",
          "desc": "比较不放回放、仅重放旧数据、仅回放损失和两者同时启用四种配置。",
          "componentId": "replay-ablation-lab"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "回放权重 α",
          "desc": "在实测 α 点之间比较旧码流兼容性与新数据性能。",
          "componentId": "alpha-tradeoff-lab"
        }
      ],
      "scenes": [
        {
          "id": "replay-loop",
          "title": "新曲目负责适应，旧纸卷负责不忘",
          "goal": "说清新数据损失与知识回放损失如何共同更新编码器和解码器。",
          "summary": "旧编码器保持固定，旧数据经过它得到旧潜变量，新解码器在旧潜变量上复习。",
          "interaction": "切换新数据、旧纸卷与联合训练分支，调整 α 查看两个目标的权重。",
          "next": "如果只把旧数据放回来，却不用回放损失，会怎样？",
          "notes": "p.4 Section 4.1, Equations (4)-(9). The replay rate term is treated as constant because the old encoder is fixed.",
          "componentId": "replay-loop-lab",
          "moduleId": "2.1"
        },
        {
          "id": "replay-ablation",
          "title": "回放数据和回放损失都有效，后者贡献更大",
          "goal": "用四种真实配置区分“重放旧样本”和“约束旧潜变量重建”的作用。",
          "summary": "只重放旧数据可把旧码流从 262.9 降到 23；只加入知识回放损失可降到 3.67；两者同时使用达到 0.87。",
          "interaction": "选择四种 Table 6 配置，同时查看旧码流、新数据和平均 BD-Rate。",
          "next": "回放权重 α 应该怎样取，才适合不同应用？",
          "notes": "Table 6, Configs 1-4. Neither 262.9/-19.0/122.0; replay data only 23.0/-16.9/3.05; KR loss only 3.67/-16.3/-6.32; both 0.87/-16.6/-7.87. The paper concludes that the KR loss is the more important component.",
          "componentId": "replay-ablation-lab",
          "moduleId": "2.2"
        },
        {
          "id": "alpha-tradeoff",
          "title": "α 越大越守旧码流，新数据表现越保守",
          "goal": "用实测结果理解兼容性和新任务性能之间的折中。",
          "summary": "α 从 0 增至 1 时旧码流持续改善，新数据 BD-Rate 则逐步变差。",
          "interaction": "选择五个实测 α 值，比较两条 BD-Rate 序列。",
          "next": "除了训练目标，模型结构本身还能怎样给可训练部分腾空间？",
          "notes": "Table 7. Values are shown only at measured alpha points; no interpolation is treated as measured evidence.",
          "componentId": "alpha-tradeoff-lab",
          "moduleId": "2.3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "参数更轻的熵模型与解耦架构",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "熵模型参数占比",
          "desc": "选择不同压缩模型，观察冻结的熵模型占总体参数的比例。",
          "componentId": "entropy-budget-lab"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "顺序与平行支路",
          "desc": "切换熵模型和解码器支路，并叠加知识回放查看实测结果。",
          "componentId": "branch-architecture-lab"
        }
      ],
      "scenes": [
        {
          "id": "entropy-budget",
          "title": "冻结的熵模型越大，可训练的编码器和解码器越少",
          "goal": "理解轻量熵模型为何能提高持续学习的参数余量。",
          "summary": "已有方法的熵模型常占总参数三到八成，本文模型只占约 14%。",
          "interaction": "选择模型，查看熵模型参数与可微调容量。",
          "next": "把预测支路和重建支路拆开后，还需要验证什么？",
          "notes": "Table 1 parameter counts. The visualization is a parameter-budget consequence, not a throughput benchmark.",
          "componentId": "entropy-budget-lab",
          "moduleId": "3.1"
        },
        {
          "id": "parallel-branch",
          "title": "熵模型走预测支路，解码器走重建支路",
          "goal": "理解层级特征共享、支路解耦和知识回放如何共同影响结果。",
          "summary": "顺序与平行版本在参数量对齐时，平行支路配合 KR 的旧码流和新数据结果都更好。",
          "interaction": "切换顺序/平行支路与 KR 开关，检查 Table 9 的三个 BD-Rate。",
          "next": "这些机制在数据增量、码率增量和不同骨干上是否都成立？",
          "notes": "Figure 5 and Table 9. Diagram is simplified to four hierarchy stages; values are matched-protocol BD-Rate vs VTM 22.0.",
          "componentId": "branch-architecture-lab",
          "moduleId": "3.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "实验结果该怎样读",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "数据增量学习",
          "desc": "比较预训练、编码器微调、端到端微调和知识回放的旧/新数据结果。",
          "componentId": "data-incremental-lab-v2"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "码率增量学习",
          "desc": "分别检查低到高和高到低的旧码流及新码率性能。",
          "componentId": "rate-incremental-lab"
        },
        {
          "kind": "module",
          "id": "4.3",
          "title": "跨骨干迁移",
          "desc": "在 MSH-VR、GMA-VR 和本文模型上比较知识回放效果。",
          "componentId": "backbone-transfer-lab"
        },
        {
          "kind": "module",
          "id": "4.4",
          "title": "兼容性—性能前沿",
          "desc": "同时查看旧码流和新数据 BD-Rate，避免只凭单一指标判断。",
          "componentId": "compatibility-frontier-lab"
        }
      ],
      "scenes": [
        {
          "id": "data-incremental",
          "title": "数据增量：旧码流和新数据必须分开看",
          "goal": "比较四种训练策略，识别端到端微调的新数据收益与旧码流失效之间的冲突。",
          "summary": "知识回放把旧码流降到 0.87%，新数据仍有 -16.6%；端到端微调虽是 -19.0%，旧码流却恶化到 262.9%。",
          "interaction": "依次选择预训练、仅编码器、端到端微调和知识回放，在两条独立 BD-Rate 轴上比较结果。",
          "next": "如果更新内容不是数据，而是码率范围，会得到同样结论吗？",
          "notes": "Table 3 proposed-model rows. Pre-trained 1.87/-13.2/-5.67; FT encoder 1.87/-14.6/-6.37; FT encoder and decoder 262.9/-19.0/122.0; KR 0.87/-16.6/-7.87. COCO to CelebA-HQ; BD-Rate vs VTM 22.0; lower is better.",
          "componentId": "data-incremental-lab-v2",
          "moduleId": "4.1"
        },
        {
          "id": "rate-incremental",
          "title": "码率增量不是单一方向",
          "goal": "区分低码率向高码率扩展和高码率向低码率扩展。",
          "summary": "KR 在两种方向上同时改善旧码流和新码率结果，但两个方向的新码率损失并不相同。",
          "interaction": "切换码率增量方向与策略，检查旧码流、新码率和平均值。",
          "next": "知识回放能否迁移到作者以外的压缩骨干？",
          "notes": "Tables 4-5 on Kodak. Proposed-model low-to-high old 0.96/new 0.70/avg 0.83; high-to-low old 0.86/new 4.26/avg 2.56.",
          "componentId": "rate-incremental-lab",
          "moduleId": "4.2"
        },
        {
          "id": "backbone-transfer",
          "title": "知识回放也能约束已有骨干",
          "goal": "判断该训练策略是否只适用于作者自己的模型。",
          "summary": "MSH-VR 和 GMA-VR 在引入 KR 后同样改善旧码流兼容性，并保持有竞争力的新数据结果。",
          "interaction": "选择三个骨干，比较预训练、端到端微调和 KR 的结果。",
          "next": "把两个指标放进同一个平面后，应该怎样选择方案？",
          "notes": "Table 3 data-incremental rows for all three architectures.",
          "componentId": "backbone-transfer-lab",
          "moduleId": "4.3"
        },
        {
          "id": "compatibility-frontier",
          "title": "离左下角越近，旧码流和新数据的 BD-Rate 都更低",
          "goal": "同时权衡旧码流兼容性与新数据性能。",
          "summary": "端到端微调会落在旧码流方向的远处；KR 更靠近兼容且有效的区域。",
          "interaction": "选择散点查看对应骨干、策略和三个 BD-Rate 值。",
          "next": "这种方法需要哪些现实条件，又适用于哪些更新请求？",
          "notes": "Table 3 only; do not mix points from rate-incremental protocols.",
          "componentId": "compatibility-frontier-lab",
          "moduleId": "4.4"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "什么时候值得用，什么时候不能忽略代价",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "旧数据与训练预算",
          "desc": "检查旧训练数据和回放训练时间是否满足方法前提。",
          "componentId": "replay-budget-lab"
        },
        {
          "kind": "module",
          "id": "5.2",
          "title": "更新请求的适用范围",
          "desc": "区分论文支持的数据/码率增量、未验证的多步更新和编码器兼容。",
          "componentId": "update-scope-lab"
        },
        {
          "kind": "module",
          "id": "5.3",
          "title": "部署优先级与回放权重",
          "desc": "根据保旧库存还是追新内容，选择不同的 α 区间。",
          "componentId": "deployment-balance-lab"
        }
      ],
      "scenes": [
        {
          "id": "replay-budget",
          "title": "没有旧纸卷，就没有知识回放",
          "goal": "把方法的旧数据假设和训练成本显式暴露出来。",
          "summary": "知识回放依赖旧训练集和旧编码器；缺少它们就无法生成对应的旧潜变量。",
          "interaction": "开关旧数据抽屉并拖动训练预算，观察方案是否可运行。",
          "next": "即使能运行，这个范围也不等于所有持续更新问题。",
          "notes": "Section 4.1 assumption and page 9 limitations. The tutorial lab块 uses a workload hint, not a paper accuracy threshold.",
          "componentId": "replay-budget-lab",
          "moduleId": "5.1"
        },
        {
          "id": "update-scope",
          "title": "论文回答的是新解码器读取旧码流",
          "goal": "根据论文边界判断一个更新请求是否适用。",
          "summary": "新数据和新码率有实验支持；多步持续更新未验证，编码器兼容也不在主要结论内。",
          "interaction": "选择更新请求，查看支持、条件支持或不在范围内的判断。",
          "next": "最后把兼容性目标落到一个实际部署选择上。",
          "notes": "Page 9 limitations and future work. Do not upgrade unverified multi-step or encoder compatibility into paper claims.",
          "componentId": "update-scope-lab",
          "moduleId": "5.2"
        },
        {
          "id": "deployment-balance",
          "title": "旧库存更重要，还是新内容性能更重要？",
          "goal": "把 α 的实验折中转化为有条件的部署选择。",
          "summary": "保旧库存应偏向更高的 α，追新内容可接受更低 α；默认 0.5 是实验折中而非通用最优。",
          "interaction": "选择部署优先级，查看推荐 α 区间和最近的实测点。",
          "next": "回顾整条方法链：冻结熵模型、回放旧潜变量、再更新编码器与解码器。",
          "notes": "Table 7. Recommendations are interpretations based on deployment priority and must retain the measured alpha conditions.",
          "componentId": "deployment-balance-lab",
          "moduleId": "5.3"
        }
      ]
    }
  ]
};
