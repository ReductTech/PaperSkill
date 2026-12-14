import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "G-Zero: Self-Play for Open-Ended Generation from Zero Data",
    "titleZh": "G-Zero：模型如何自己出题、自己学习？",
    "venue": "arXiv 2605.09959  ·  2026",
    "authors": "Chengsong Huang, Haolin Liu, Tong Zheng, Runpeng Dai, Langlin Huang, Jinyuan Li, Zongxia Li, Zhepei Wei, Yu Meng, Jiaxin Huang",
    "affiliation": "Washington University in St. Louis 等",
    "domain": "语言模型自我进化",
    "coreProblem": "开放题没有唯一答案，模型怎样从自己的提示中学习？",
    "coreInsight": "出题者寻找能改变预测的提示，生成器从筛选后的回答对中学习。",
    "keywords": [
      "Hint-δ",
      "GRPO",
      "DPO"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "外部裁判",
      "desc": "由另一个模型给回答排序。",
      "componentId": "hero-old"
    },
    "newMethod": {
      "title": "G-Zero 自博弈",
      "desc": "用同一回答在两种条件下的概率构造信号。",
      "componentId": "hero-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "开放题的监督信号",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "怎样给开放题找学习信号？",
          "desc": "给同一位读者写解释，试试不同提示会改变什么。",
          "componentId": "example"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "一轮自博弈里，谁在更新？",
          "desc": "按顺序切换三个阶段，观察两个模型怎样轮流学习。",
          "componentId": "cycle"
        }
      ],
      "scenes": [
        {
          "id": "example",
          "title": "怎样给开放题找学习信号？",
          "goal": "给同一位读者写解释，试试不同提示会改变什么。",
          "summary": "给同一位读者写解释，试试不同提示会改变什么。",
          "interaction": "给同一位读者写解释，试试不同提示会改变什么。",
          "next": "",
          "notes": "§1–2。零数据指自博弈阶段自行合成问题和偏好对。起点是已有模型，评测仍使用外部基准。冰箱案例是教学示意。",
          "thumbnail": "./thumbnails/example.jpg",
          "componentId": "example",
          "moduleId": "1.1"
        },
        {
          "id": "cycle",
          "title": "一轮自博弈里，谁在更新？",
          "goal": "按顺序切换三个阶段，观察两个模型怎样轮流学习。",
          "summary": "按顺序切换三个阶段，观察两个模型怎样轮流学习。",
          "interaction": "按顺序切换三个阶段，观察两个模型怎样轮流学习。",
          "next": "",
          "notes": "图 2、算法 1。训练出题者时冻结生成器。随后重新采样构建偏好数据，更新生成器。",
          "thumbnail": "./thumbnails/cycle.jpg",
          "componentId": "cycle",
          "moduleId": "1.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "一轮训练的两个目标",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "同一句回答，提示让它有多意外？",
          "desc": "拖动滑块，给无提示回答中的同一个词元重新打分。",
          "componentId": "delta"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "怎样防止出题者靠重复问题得分？",
          "desc": "固定预测变化，切换提示长度与重复程度，比较剩余奖励。",
          "componentId": "reward"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "为什么训练时只留变化较小的一半？",
          "desc": "点击样本，查看它会在哪一道筛选中留下或被剔除。",
          "componentId": "filter"
        },
        {
          "kind": "module",
          "id": "2.4",
          "title": "拿走提示后，模型怎样保留改进？",
          "desc": "查看生成、训练、应用三个阶段，各自能看到什么。",
          "componentId": "preference"
        },
        {
          "kind": "module",
          "id": "2.5",
          "title": "哪一段 δ 最适合训练？",
          "desc": "选择保留区间，对照 Qwen3-8B-Base 第一轮的筛选实验。",
          "componentId": "ablation"
        }
      ],
      "scenes": [
        {
          "id": "delta",
          "title": "同一句回答，提示让它有多意外？",
          "goal": "拖动滑块，给无提示回答中的同一个词元重新打分。",
          "summary": "拖动滑块，给无提示回答中的同一个词元重新打分。",
          "interaction": "拖动滑块，给无提示回答中的同一个词元重新打分。",
          "next": "",
          "notes": "式（3）。每一步固定原回答前缀。这里用单个词元示意，完整计算取所有位置的算术平均，单位为 nat。",
          "thumbnail": "./thumbnails/delta.jpg",
          "componentId": "delta",
          "moduleId": "2.1"
        },
        {
          "id": "reward",
          "title": "怎样防止出题者靠重复问题得分？",
          "goal": "固定预测变化，切换提示长度与重复程度，比较剩余奖励。",
          "summary": "固定预测变化，切换提示长度与重复程度，比较剩余奖励。",
          "interaction": "固定预测变化，切换提示长度与重复程度，比较剩余奖励。",
          "next": "",
          "notes": "式（4）–（5）。示例批量为 100，格式有效。重复惩罚是 BLEU 聚类中本簇占比。格式错误跳过 δ 计算。",
          "thumbnail": "./thumbnails/reward.jpg",
          "componentId": "reward",
          "moduleId": "2.2"
        },
        {
          "id": "filter",
          "title": "为什么训练时只留变化较小的一半？",
          "goal": "点击样本，查看它会在哪一道筛选中留下或被剔除。",
          "summary": "点击样本，查看它会在哪一道筛选中留下或被剔除。",
          "interaction": "点击样本，查看它会在哪一道筛选中留下或被剔除。",
          "next": "",
          "notes": "§3.3、算法 1。下半区按整批分位数确定。还检查被选回答长度、压缩率、问题复述和角色标记泄漏。",
          "thumbnail": "./thumbnails/filter.jpg",
          "componentId": "filter",
          "moduleId": "2.3"
        },
        {
          "id": "preference",
          "title": "拿走提示后，模型怎样保留改进？",
          "goal": "查看生成、训练、应用三个阶段，各自能看到什么。",
          "summary": "查看生成、训练、应用三个阶段，各自能看到什么。",
          "interaction": "查看生成、训练、应用三个阶段，各自能看到什么。",
          "next": "",
          "notes": "式（6）。长度归一化 DPO 比较两条回答相对本轮冻结参考模型的平均对数概率增量。偏好方向是伪标签。",
          "thumbnail": "./thumbnails/preference.jpg",
          "componentId": "preference",
          "moduleId": "2.4"
        },
        {
          "id": "ablation",
          "title": "哪一段 δ 最适合训练？",
          "goal": "选择保留区间，对照 Qwen3-8B-Base 第一轮的筛选实验。",
          "summary": "选择保留区间，对照 Qwen3-8B-Base 第一轮的筛选实验。",
          "interaction": "选择保留区间，对照 Qwen3-8B-Base 第一轮的筛选实验。",
          "next": "",
          "notes": "表 3。区间指百分位。平均分按七项原始指标计算，不能对三个领域直接取平均。",
          "thumbnail": "./thumbnails/ablation.jpg",
          "componentId": "ablation",
          "moduleId": "2.5"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "实验与持续学习",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "两轮之后，哪些能力提高了？",
          "desc": "切换模型与指标，比较基座、R-Zero 和 G-Zero 的两轮结果。",
          "componentId": "results"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "怎样验证模型真的学会了？",
          "desc": "判断三个结论是否有证据支持，再展开解释。",
          "componentId": "limits"
        }
      ],
      "scenes": [
        {
          "id": "results",
          "title": "两轮之后，哪些能力提高了？",
          "goal": "切换模型与指标，比较基座、R-Zero 和 G-Zero 的两轮结果。",
          "summary": "切换模型与指标，比较基座、R-Zero 和 G-Zero 的两轮结果。",
          "interaction": "切换模型与指标，比较基座、R-Zero 和 G-Zero 的两轮结果。",
          "next": "",
          "notes": "表 1。七项为 AlpacaEval 长度控制胜率、IFEval 四种口径和 AIME 2024、2025。平均分直接引用原表。",
          "thumbnail": "./thumbnails/results.jpg",
          "componentId": "results",
          "moduleId": "3.1"
        },
        {
          "id": "limits",
          "title": "怎样验证模型真的学会了？",
          "goal": "判断三个结论是否有证据支持，再展开解释。",
          "summary": "判断三个结论是否有证据支持，再展开解释。",
          "interaction": "判断三个结论是否有证据支持，再展开解释。",
          "next": "",
          "notes": "§3.4、表 1、讨论。理论界针对理想化标准 DPO，依赖探索覆盖和低伪标签噪声。跨任务保留测试是导读提出的扩展。",
          "thumbnail": "./thumbnails/limits.jpg",
          "componentId": "limits",
          "moduleId": "3.2"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  }
};
