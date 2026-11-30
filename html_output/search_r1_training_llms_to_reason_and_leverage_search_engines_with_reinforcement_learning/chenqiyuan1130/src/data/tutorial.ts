import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning",
    "titleZh": "Search-R1：用强化学习学会边推理边检索",
    "venue": "COLM 2025 · arXiv v5",
    "authors": "Bowen Jin, Hansi Zeng, Zhenrui Yue, Jinsung Yoon, Sercan Ö. Arık, Dong Wang, Hamed Zamani, Jiawei Han",
    "affiliation": "UIUC、UMass Amherst、Google Cloud AI Research",
    "domain": "检索增强推理",
    "coreProblem": "模型能否从最终答案的反馈中，学会在推理途中主动改写检索查询？",
    "coreInsight": "模型生成搜索动作，检索结果写回上下文。训练更新模型生成位置的行为。",
    "keywords": [
      "强化学习",
      "多轮检索",
      "PPO",
      "GRPO"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "一次性 RAG",
      "desc": "一次查询后，模型基于取回的证据作答。",
      "componentId": "hero-old"
    },
    "newMethod": {
      "title": "Search-R1",
      "desc": "第一份档案揭示新线索，再用线索发起下一次查询。",
      "componentId": "hero-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "检索与推理闭环",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "一次检索，够用吗？",
          "desc": "第一跳只能找到作者时，要怎样补齐出生地？",
          "componentId": "gap"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "一条多轮 rollout 如何形成？",
          "desc": "分清模型生成和检索环境写回的内容。",
          "componentId": "rollout"
        },
        {
          "kind": "module",
          "id": "1.3",
          "title": "下一次搜索该搜什么？",
          "desc": "已知作者后，比较两个不同查询的证据增量。",
          "componentId": "query"
        }
      ],
      "scenes": [
        {
          "id": "gap",
          "title": "一次检索，够用吗？",
          "goal": "第一跳只能找到作者时，要怎样补齐出生地？",
          "summary": "第一跳只能找到作者时，要怎样补齐出生地？",
          "interaction": "第一跳只能找到作者时，要怎样补齐出生地？",
          "next": "",
          "notes": "§3.2。固定档案只是教学示例。传统一次性 RAG 不一定缺证据，关键区别在于能否根据中间发现发起新查询。",
          "thumbnail": "./thumbnails/gap.jpg",
          "componentId": "gap",
          "moduleId": "1.1"
        },
        {
          "id": "rollout",
          "title": "一条多轮 rollout 如何形成？",
          "goal": "分清模型生成和检索环境写回的内容。",
          "summary": "分清模型生成和检索环境写回的内容。",
          "interaction": "分清模型生成和检索环境写回的内容。",
          "next": "",
          "notes": "§3.2、算法 1、表 1。模型生成查询，系统解析闭合标签并检索，返回写入 information。演示省略中间部分 think 文本。达到行动上限或输出最终答案时停止。",
          "thumbnail": "./thumbnails/rollout.jpg",
          "componentId": "rollout",
          "moduleId": "1.2"
        },
        {
          "id": "query",
          "title": "下一次搜索该搜什么？",
          "goal": "已知作者后，比较两个不同查询的证据增量。",
          "summary": "已知作者后，比较两个不同查询的证据增量。",
          "interaction": "已知作者后，比较两个不同查询的证据增量。",
          "next": "",
          "notes": "§3.2、§4.3。教学映射是固定的。正式实验使用 E5、2018 Wikipedia，每次返回 3 段，默认最大行动预算 4。",
          "thumbnail": "./thumbnails/query.jpg",
          "componentId": "query",
          "moduleId": "1.3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "强化学习怎样更新策略",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "只给最终答案奖励，能学到什么？",
          "desc": "切换答案，看二元结果奖励如何变化。",
          "componentId": "reward"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "检索内容进入上下文，为什么要掩码？",
          "desc": "切换掩码，检查哪些位置直接贡献策略目标。",
          "componentId": "mask"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "PPO 和 GRPO 如何分配优势？",
          "desc": "比较价值函数与同题组内相对奖励。",
          "componentId": "optimizers"
        }
      ],
      "scenes": [
        {
          "id": "reward",
          "title": "只给最终答案奖励，能学到什么？",
          "goal": "切换答案，看二元结果奖励如何变化。",
          "summary": "切换答案，看二元结果奖励如何变化。",
          "interaction": "切换答案，看二元结果奖励如何变化。",
          "next": "",
          "notes": "§3.1、附录 B：采用 Exact Match 计算结果奖励。演示答案与别名集合是简化的；同分轨迹可以有不同的证据质量。",
          "thumbnail": "./thumbnails/reward.jpg",
          "componentId": "reward",
          "moduleId": "2.1"
        },
        {
          "id": "mask",
          "title": "检索内容进入上下文，为什么要掩码？",
          "goal": "切换掩码，检查哪些位置直接贡献策略目标。",
          "summary": "切换掩码，检查哪些位置直接贡献策略目标。",
          "interaction": "切换掩码，检查哪些位置直接贡献策略目标。",
          "next": "",
          "notes": "§3.1 式 2、3。I(yₜ) 对模型生成取 1、对外部检索取 0。检索内容仍给后续模型作为条件。演示块代表示例位置，实际掩码按 token。",
          "thumbnail": "./thumbnails/mask.jpg",
          "componentId": "mask",
          "moduleId": "2.2"
        },
        {
          "id": "optimizers",
          "title": "PPO 和 GRPO 如何分配优势？",
          "goal": "比较价值函数与同题组内相对奖励。",
          "summary": "比较价值函数与同题组内相对奖励。",
          "interaction": "比较价值函数与同题组内相对奖励。",
          "next": "",
          "notes": "§3.1 式 2、3。PPO 用价值模型与 GAE；GRPO 用组内相对奖励估计优势。均值示例帮助理解正负方向，未复现完整 GRPO 损失。",
          "thumbnail": "./thumbnails/optimizers.jpg",
          "componentId": "optimizers",
          "moduleId": "2.3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "实验与适用范围",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "Search-R1 在七个数据集上得多少分？",
          "desc": "切换数据集，对照四个 7B 组实验条件。",
          "componentId": "results"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "掩码消融能说明什么？",
          "desc": "比较同一实验设置下有无掩码的 EM。",
          "componentId": "mask-evidence"
        },
        {
          "kind": "module",
          "id": "3.3",
          "title": "PPO 一定比 GRPO 好吗？",
          "desc": "切换基座和规模核对表 3。",
          "componentId": "algorithm-evidence"
        },
        {
          "kind": "module",
          "id": "3.4",
          "title": "检索没补齐时，可以相信最后答案吗？",
          "desc": "改变返回结果与预算，观察证据何时中断。",
          "componentId": "limits"
        }
      ],
      "scenes": [
        {
          "id": "results",
          "title": "Search-R1 在七个数据集上得多少分？",
          "goal": "切换数据集，对照四个 7B 组实验条件。",
          "summary": "切换数据集，对照四个 7B 组实验条件。",
          "interaction": "切换数据集，对照四个 7B 组实验条件。",
          "next": "",
          "notes": "§4、表 2。训练集合并 NQ 与 HotpotQA，二者属于域内。7B Search-R1-base 平均 EM 43.1%，对照 R1-base 27.6%、RAG 30.4%、拒绝采样 34.8%。",
          "thumbnail": "./thumbnails/results.jpg",
          "componentId": "results",
          "moduleId": "3.1"
        },
        {
          "id": "mask-evidence",
          "title": "掩码消融能说明什么？",
          "goal": "比较同一实验设置下有无掩码的 EM。",
          "summary": "比较同一实验设置下有无掩码的 EM。",
          "interaction": "比较同一实验设置下有无掩码的 EM。",
          "next": "",
          "notes": "§5（参见表 4）。表 4 平均 EM 为 43.1% 对 34.3%，差 8.8 个百分点。结果对应论文设置。",
          "thumbnail": "./thumbnails/mask-evidence.jpg",
          "componentId": "mask-evidence",
          "moduleId": "3.2"
        },
        {
          "id": "algorithm-evidence",
          "title": "PPO 一定比 GRPO 好吗？",
          "goal": "切换基座和规模核对表 3。",
          "summary": "切换基座和规模核对表 3。",
          "interaction": "切换基座和规模核对表 3。",
          "next": "",
          "notes": "§5.1、表 3。7B Base 下 PPO 更高，7B Instruct 与列出的 3B 比较中 GRPO 更高。均为七项平均 EM。",
          "thumbnail": "./thumbnails/algorithm-evidence.jpg",
          "componentId": "algorithm-evidence",
          "moduleId": "3.3"
        },
        {
          "id": "limits",
          "title": "检索没补齐时，可以相信最后答案吗？",
          "goal": "改变返回结果与预算，观察证据何时中断。",
          "summary": "改变返回结果与预算，观察证据何时中断。",
          "interaction": "改变返回结果与预算，观察证据何时中断。",
          "next": "",
          "notes": "§3.2、§4.3。这里的证据门槛与弃权为应用讨论。原论文 EM 不直接衡量检索轨迹可信度，不等同于弃权评测。",
          "thumbnail": "./thumbnails/limits.jpg",
          "componentId": "limits",
          "moduleId": "3.4"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  }
};
