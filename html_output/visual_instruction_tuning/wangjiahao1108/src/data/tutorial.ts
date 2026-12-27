import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Visual Instruction Tuning",
    "titleZh": "视觉指令微调：让语言模型学会看图回答",
    "venue": "NeurIPS 2023 · UW–Madison / Microsoft Research / Columbia",
    "authors": "Haotian Liu, Chunyuan Li, Qingyang Wu, Yong Jae Lee",
    "affiliation": "University of Wisconsin–Madison · Microsoft Research · Columbia University",
    "domain": "多模态大模型 / 视觉语言",
    "coreProblem": "传统视觉模型把任务接口写死在结构里：语言只用来描述画面，模型不会按你这一句问法去回答。",
    "coreInsight": "把图像特征线性投影成语言模型认识的词，再用纯文本 GPT-4 造出的指令数据做两阶段训练——桥很轻，功夫在数据与训练顺序上。",
    "keywords": [
      "视觉指令微调",
      "LLaVA",
      "线性投影",
      "两阶段训练",
      "多模态大模型"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "只会描述",
      "desc": "问它“哪里不寻常”，它把画面里的名词念一遍。",
      "componentId": "v2-cover-old"
    },
    "newMethod": {
      "title": "视觉指令微调",
      "desc": "图像先变成词，再由语言模型按问法组织回答。",
      "componentId": "v2-cover-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 传统多模态模型的缺陷",
      "modules": [
        {
          "kind": "module",
          "id": "defect",
          "title": "同一张照片，三种回答",
          "desc": "切换三张回答卡，看每种回答停在哪一层。",
          "componentId": "v2-s02-defect"
        }
      ],
      "scenes": [
        {
          "id": "s02-defect",
          "title": "同一张照片，三种回答",
          "goal": "为什么传统模型答不出“哪里不寻常”，而 LLaVA 能？",
          "summary": "传统模型把图像映射成标签或一句描述，语言只是描述通道；不会按指令组织回答。",
          "interaction": "点三张回答卡，看每句话停在哪一层、缺了什么。",
          "next": "要让模型照做，先得把图像接进语言模型",
          "notes": "证据：page 6 Table 3——同一提示 What is unusual about this image? 下，BLIP-2 答 a man is sitting on the back of a yellow cab，OpenFlamingo 答 The man is drying his clothes on the hood of his car，LLaVA 指出在车顶熨衣服既不安全也不寻常。边界：页面中文短句按原意改写，不是逐字翻译；这是作者挑选的定性对比，不是统计结论。",
          "componentId": "v2-s02-defect",
          "moduleId": "defect"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 线性投影：跨模态对齐",
      "modules": [
        {
          "kind": "module",
          "id": "bridge",
          "title": "视觉 token 怎么入座",
          "desc": "接上或拆掉投影，看视觉特征能不能变成语言模型能读的 token。",
          "componentId": "v2-s03-bridge"
        },
        {
          "kind": "module",
          "id": "align",
          "title": "投影在对齐什么",
          "desc": "拖动对齐进度，看视觉特征在词空间里靠向哪个词。",
          "componentId": "v2-s04-align"
        }
      ],
      "scenes": [
        {
          "id": "s03-bridge",
          "title": "图像怎么变成一串词",
          "goal": "视觉特征要变成什么，才能和问题拼进同一条序列？",
          "summary": "H_v = W·Z_v：一次线性投影把视觉特征搬到词嵌入空间，再与问题 token 拼成一条序列。",
          "interaction": "点「接上投影 / 拆掉投影」，看视觉 token 能否进入句子。",
          "next": "这一层投影凭什么够用",
          "notes": "证据：page 4 §4.1——Z_v = g(X_v) 由冻结的视觉编码器给出，H_v = W·Z_v 与词嵌入同维，因此视觉 token 能和指令 token 拼进同一条序列。边界：论文没有给出投影后 token 的语义分布；页面主图是自绘示意，右下小图仅作结构对照。",
          "componentId": "v2-s03-bridge",
          "moduleId": "bridge"
        },
        {
          "id": "s04-align",
          "title": "一层线性层，凭什么够用",
          "goal": "只做一次矩阵乘法，为什么能把图像接到语言语义上？",
          "summary": "投影只保证维度对上；“语义对上”是阶段一用图文对训出来的，不是结构自带的。",
          "interaction": "拖动「对齐进度」滑杆，观察落点与最近邻词怎么移动。",
          "next": "对齐要用的数据从哪来",
          "notes": "证据：page 4 §4.1 说明投影把视觉特征映射到词嵌入空间；page 5 §4.2 阶段一用过滤后的图文对训练，目标是最大化图注似然。边界：画面里的二维坐标、余弦相似度与最近邻词都是教学示意，论文未报告这组数值。",
          "componentId": "v2-s04-align",
          "moduleId": "align"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · LLaVA-158K：数据怎么造",
      "modules": [
        {
          "kind": "module",
          "id": "data-workshop",
          "title": "用文字版照片出题",
          "desc": "勾选 captions 与 bounding boxes，看纯文本 GPT-4 能问出什么样的问题。",
          "componentId": "v2-s05-data"
        }
      ],
      "scenes": [
        {
          "id": "s05-data",
          "title": "纯文本 GPT-4 怎么出多模态题",
          "goal": "只给文字、不给图，也能造出看图问答的训练数据吗？",
          "summary": "把图像写成 captions + bounding boxes 两种符号表示交给 GPT-4；产出对话 / 详细描述 / 复杂推理三类，合计 158K。",
          "interaction": "勾选「captions」「boxes」并切换三类输出，看出题质量怎么变。",
          "next": "有了数据，两阶段怎么练",
          "notes": "证据：page 3 §3 与 Table 1——图像本身不进入 GPT-4，只把 captions 与 bounding boxes 作为上下文；每类先人工写少量种子示例做 in-context 提示。规模：page 4 §3，对话 58K、详细描述 23K、复杂推理 77K，合计 158K。边界：页面问答按 Table 1 的停车场合集改写，不是原文逐字。",
          "componentId": "v2-s05-data",
          "moduleId": "data-workshop"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 两阶段训练与损失",
      "modules": [
        {
          "kind": "module",
          "id": "stage1",
          "title": "阶段一：只练投影",
          "desc": "开关冻结选项，看合法的训练配置与对齐结果。",
          "componentId": "v2-s06-stage1"
        },
        {
          "kind": "module",
          "id": "stage2",
          "title": "阶段二：放开语言模型",
          "desc": "切换训练对象与数据源，看回答从“复述”变成“解释”。",
          "componentId": "v2-s07-stage2"
        },
        {
          "kind": "module",
          "id": "loss",
          "title": "损失只落在回答上",
          "desc": "点 token 切换是否计入损失，看模型实际在学哪些词。",
          "componentId": "v2-s08-loss"
        }
      ],
      "scenes": [
        {
          "id": "s06-stage1",
          "title": "阶段一：只训投影，先把词对齐",
          "goal": "为什么这一阶段要冻结视觉编码器和语言模型？",
          "summary": "冻结两端，只训练投影 W，让视觉 token 落进语言模型认识的词空间。",
          "interaction": "开关「冻结视觉编码器」「冻结语言模型」，只有合法配置能开始对齐。",
          "next": "对齐之后，为什么还要放开语言模型",
          "notes": "证据：page 5 §4.2 Stage 1——冻结视觉编码器与语言模型，只训练投影，数据是过滤后的 CC3M 图文对，目标是最大化图注似然；作者把这步描述成给冻结的语言模型训练一个兼容的视觉分词器。边界：页面不展示工程参数与耗时，进度条只是流程示意。",
          "componentId": "v2-s06-stage1",
          "moduleId": "stage1"
        },
        {
          "id": "s07-stage2",
          "title": "阶段二：放开语言模型，学会照做",
          "goal": "对齐之后，第二阶段改变了什么？",
          "summary": "数据换成 158K 指令数据，训练对象扩到「投影 + 语言模型」，视觉编码器仍冻结。",
          "interaction": "切换数据源与训练对象，比较回答是“复述画面”还是“回答提问”。",
          "next": "损失函数到底落在哪些 token 上",
          "notes": "证据：page 5 §4.2 Stage 2——视觉编码器始终冻结，可训练参数扩到投影与语言模型，数据换成 158K 指令数据。边界：回答口吻的差别是定性示意，论文的量级结论以消融实验为准。",
          "componentId": "v2-s07-stage2",
          "moduleId": "stage2"
        },
        {
          "id": "s08-loss",
          "title": "损失只落在回答上",
          "goal": "一条多模态序列里，哪些 token 参与损失？",
          "summary": "沿用语模型原有的自回归目标，只对回答与终止符计损失，指令 token 与图像 token 都不计。",
          "interaction": "点任意 token 切换计入/不计入，或用两个预设快速切换。",
          "next": "这些设计各自贡献了多少",
          "notes": "证据：page 4–5 训练目标与 Table 2——模型学习预测 assistant 的回答与停止位置，只有这部分参与损失；图像 token 在输入里，但不是训练目标。边界：页面 token 切分是示意，真实分词更细，这里只展示损失覆盖范围。",
          "componentId": "v2-s08-loss",
          "moduleId": "loss"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 消融：每个设计各自贡献什么",
      "modules": [],
      "scenes": [
        {
          "id": "s09-ablate-data",
          "title": "砍掉哪类数据，能力就缺哪块",
          "goal": "这些增益主要来自模型结构，还是来自指令数据？",
          "summary": "指令微调是最大增益来源；三类数据互补，只留一类就缺相应能力。",
          "interaction": "点四条结论，看每组设置的对照关系与排序示意。",
          "next": "结构侧的四个设计选择呢",
          "notes": "证据：page 7 Table 4 的五组设置（三类齐全 / 去掉对话 / 对话 + 少量描述与推理 / 只有对话 / 不做指令微调）。页面只取方向与相对幅度，不引用具体分值。边界：评测来自作者构造的基准与模型裁判打分，分数高低不等于绝对正确率。",
          "componentId": "v2-s09-ablate-data"
        },
        {
          "id": "s10-ablate-design",
          "title": "四个设计选择，四条结论",
          "goal": "预训练、特征层、答案顺序、模型规模，各自影响多大？",
          "summary": "预训练阶段最不能省；特征层要有取舍；答案顺序主要影响收敛；规模仍有红利。",
          "interaction": "点四张卡，看每条结论在实践中怎么用。",
          "next": "它什么时候会看错",
          "notes": "证据：page 9 Table 8 的四组设计对照（视觉特征层、答案与理由顺序、是否跳过预训练、模型规模）及正文对每组原因的解释。页面只保留方向与量级描述，不引用具体分值。边界：这些对照都在单一学术基准上完成，换任务后量级可能不同。",
          "componentId": "v2-s10-ablate-design"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "06 · 能力边界",
      "modules": [],
      "scenes": [
        {
          "id": "s11-limits",
          "title": "它把图像当成一袋碎片",
          "goal": "同一个冰箱，为什么品牌读不出、草莓酸奶又答错？",
          "summary": "作者自述：模型有时把图像当成一袋 patch，抓不住碎片之间的组合语义。",
          "interaction": "点两个问题看它怎么答，再叠上 patch 网格看它实际拿到什么。",
          "next": "",
          "notes": "证据：page 7 §5.1 与 Table 6——冰箱里有原味酸奶、一杯蓝莓酸奶和草莓，问是否含草莓味酸奶时模型回答 yes；作者据此认为模型有时把图像当成 a bag of patches，抓不住组合语义。另一例读出品牌需要高分辨率与外部知识。边界：均为定性案例，不是错误率统计。",
          "componentId": "v2-s11-limits"
        }
      ]
    }
  ,
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "07 · 总结",
      "modules": [],
      "scenes": [
        {
          "id": "s12-summary",
          "title": "把这条线收成一张图",
          "goal": "五个环节怎么连成一条主线？哪些结论值得带走？",
          "summary": "缺陷 → 投影 → 数据 → 训练 → 边界：桥很轻，能力来自数据与训练顺序。",
          "interaction": "点链条上任一环节，看它在全篇的位置与要点。",
          "next": "",
          "notes": "证据：本章不引入新事实，逐条回指前文——page 4 §4.1（投影）、page 3–4 §3（数据）、page 5 §4.2（两阶段与损失）、page 7 §5.1 与 page 9（消融与局限）。边界：总结页只做回顾，不新增结论。",
          "componentId": "v2-s12-summary"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.png",
    "s02-defect": "./thumbnails/s02-defect.png",
    "s03-bridge": "./thumbnails/s03-bridge.png",
    "s04-align": "./thumbnails/s04-align.png",
    "s05-data": "./thumbnails/s05-data.png",
    "s06-stage1": "./thumbnails/s06-stage1.png",
    "s07-stage2": "./thumbnails/s07-stage2.png",
    "s08-loss": "./thumbnails/s08-loss.png",
    "s09-ablate-data": "./thumbnails/s09-ablate-data.png",
    "s10-ablate-design": "./thumbnails/s10-ablate-design.png",
    "s11-limits": "./thumbnails/s11-limits.png",
    "s12-summary": "./thumbnails/s12-summary.png"
  }
};
