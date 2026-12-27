import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.png",
    "s01": "./thumbnails/s01.png",
    "s02": "./thumbnails/s02.png",
    "s03": "./thumbnails/s03.png",
    "s04": "./thumbnails/s04.png",
    "s05": "./thumbnails/s05.png",
    "s06": "./thumbnails/s06.png",
    "s07": "./thumbnails/s07.png",
    "s08": "./thumbnails/s08.png",
    "s09": "./thumbnails/s09.png",
    "s10": "./thumbnails/s10.png",
    "s11": "./thumbnails/s11.png",
    "s12": "./thumbnails/s12.png",
    "s13": "./thumbnails/s13.png",
    "s14": "./thumbnails/s14.png"
  },
  "meta": {
    "titleEn": "Grounding DINO: Marrying DINO with Grounded Pre-Training for Open-Set Object Detection",
    "titleZh": "Grounding DINO：给检测器接上语言，让它照话找东西",
    "venue": "ECCV 2024 · 清华大学 / IDEA / 微软研究院 等",
    "authors": "Shilong Liu, Zhaoyang Zeng, Tianhe Ren, Feng Li, Hao Zhang, Jie Yang, Qing Jiang, Chunyuan Li, Jianwei Yang, Hang Su, Jun Zhu, Lei Zhang",
    "affiliation": "清华大学 · 国际数字经济研究院（IDEA）· 微软研究院",
    "domain": "开放集目标检测",
    "coreProblem": "摊主不认识这东西的名字，但他听得懂你怎么描述",
    "coreInsight": "零样本 COCO 52.5 AP · ODinW 26.1 AP，把语言接进检测的三个阶段",
    "keywords": [
      "开放集检测",
      "视觉语言融合",
      "查询选择",
      "子句级表示",
      "零样本迁移"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "只认清单",
      "desc": "清单写死了三个类别，说不出来的东西就找不到",
      "componentId": "gd-hero-life"
    },
    "newMethod": {
      "title": "照话找货",
      "desc": "语言接进三个环节，用一句描述定位一只杯子",
      "componentId": "gd-hero-method"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "一句话，把东西从一堆杂物里挑出来",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "语言指定，图上定位",
          "desc": "给定一句描述，模型输出若干（框，名词短语）对，这正是开放集检测与指代检测共同的形式。",
          "componentId": "gd-intro"
        }
      ],
      "scenes": [
        {
          "id": "s01",
          "title": "不认识名字，也能照描述挑出来",
          "goal": "先看懂旧货摊上“照话找货”这件事，再看它对应论文的（图像，文本）→（框，短语）",
          "summary": "左边是旧货摊：买家说“装热水的、有把儿的、蓝的”，摊主照着这句话圈出杯子；右边把画面里的三样东西对到论文的三样东西上——图像、文本、（框，短语）。",
          "interaction": "静态导读页，画布中的候选旗与最终框已标好，不设操作。",
          "next": "可为什么只认清单就不行？",
          "notes": "封面是氛围演示，不声称任何测量结果。左右两侧画的是同一张桌，右侧多出来的只有词流、旗子与绿框。",
          "componentId": "gd-intro",
          "moduleId": "1.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "只认清单的摊主，遇到新词就哑了",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "闭集与开放集",
          "desc": "闭集检测器的类别在训练时就固定了；用描述输入，才能指向清单之外的东西。",
          "componentId": "gd-closed-vs-open"
        }
      ],
      "scenes": [
        {
          "id": "s02",
          "title": "清单里没有的，就真的找不到",
          "goal": "先摆出闭集的硬限制，再看描述为什么能指到清单外。",
          "summary": "左边摊主手里是一张写死三个词的清单，右边的买家改用描述说话；两边是同一张桌子、同一批杂物。",
          "interaction": "点左边清单上的词，对应物件被框住；点右边的片语，不符合的物件逐个变暗，三个片语都选中时只剩那只杯子。",
          "next": "既然清单靠不住，那语言到底该在哪一步接进去？",
          "notes": "“清单外找不到”是闭集定义的直接推论；论文的实证是 Table 2 的零样本对比，本页不下性能结论。清单与片语都是教学设定，不是论文实验。",
          "componentId": "gd-closed-vs-open",
          "moduleId": "2.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "对词要对在三个环节，不是只对一次",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "三阶段融合",
          "desc": "融合可以发生在颈部、查询初始化、头部；已有做法各占一个，本文三个都做。",
          "componentId": "gd-three-phases"
        }
      ],
      "scenes": [
        {
          "id": "s03",
          "title": "三个阶段，三处对词",
          "goal": "用摊主的三个动作，理解 Fig.2 的三阶段划分与已有做法的差别。",
          "summary": "左边把摊主的动作拆成扫视、挑候选、端详三步，每步都能单独决定“要不要在这里对词”；右边列出已有做法各占了哪一步。",
          "interaction": "点左边任意一个节点开关，组合出不同的融合方案，右侧对应的已有做法随之高亮。",
          "next": "扫视那一步到底是怎么对词的？",
          "notes": "三阶段划分与已有做法归属见 p4 Fig.2 与 Table 1。“只开一个会更差”是论文论点，本页以 Table 7 的消融作为后续实证，不在此页下结论。",
          "componentId": "gd-three-phases",
          "moduleId": "3.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "扫视的时候，就已经在回头看纸条",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "特征增强器",
          "desc": "六层增强器，每层都在做图像自注意力、文本自注意力与双向交叉注意力。",
          "componentId": "gd-enhancer"
        }
      ],
      "scenes": [
        {
          "id": "s04",
          "title": "扫到哪儿，词就跟到哪儿",
          "goal": "理解特征增强器如何让图和词在进入解码器之前就对齐。",
          "summary": "摊主的视线在桌面上移动，被扫到的物品会显示它此刻「像哪个词」的强度；右侧是六层增强器，每层都有三个动作。",
          "interaction": "拖动「视线位置」滑杆扫过桌面，观察三个词条的强度如何随物品变化；关掉「双向交叉注意力」，词条立刻与物品脱钩。",
          "next": "扫完一遍、挑出一批候选，接下来怎么挑？",
          "notes": "特征增强器组成见 p6 §3.1，六层见 p9 §4.1。强度条是教学示意，不是论文的可视化结果；亲和度数值为教学设定。",
          "componentId": "gd-enhancer",
          "moduleId": "4.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "一万个位置里，先挑九百个",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "语言引导查询选择",
          "desc": "对每个图像位置取其与所有文本词的最大相似度，再取前 Nq 个作为解码器查询。",
          "componentId": "gd-query-select"
        }
      ],
      "scenes": [
        {
          "id": "s05",
          "title": "先按「像不像」插十二面旗",
          "goal": "讲清语言引导查询选择的算法，并让学习者体会挑错候选的后果。",
          "summary": "桌面上密铺候选格，每格按当前查询词显示相似度深浅；前 12 名插旗，第一名标出它落在谁身上。",
          "interaction": "点「杯 / 拖鞋 / 收音机」切换查询词，热度分布与小旗位置整体搬家。",
          "next": "挑出来的候选，凭什么确定它叫什么？",
          "notes": "公式与 Nq=900、d=256、N_I 上万见 p7 §3.2。图中的 24×14 格与前 12 名是教学缩小版，论文是 900 个查询；相似度分布按六件物品的亲和度合成，不是真实前向结果。",
          "componentId": "gd-query-select",
          "moduleId": "5.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "挑出来的，还要一个个拿起来看",
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "跨模态解码器",
          "desc": "每层比 DINO 多一个文本交叉注意力层，用于把词注入查询。",
          "componentId": "gd-decoder"
        }
      ],
      "scenes": [
        {
          "id": "s06",
          "title": "框贴住了，名字也得对",
          "goal": "理解跨模态解码器为什么需要额外一层文本交叉注意力。",
          "summary": "桌面上是三个候选；点其中一个就把它拿到放大窗口里细看，旁边的判定词随“文本交叉注意力”开关而变。",
          "interaction": "点三个候选切换观察对象；开关“文本交叉注意力”，看框是否还贴得住、名字是否还对。",
          "next": "如果一次要说三样东西，词和词之间会打架吗？",
          "notes": "多一层文本交叉注意力见 p7 §3.3。“框贴住名字错”是机制推演，不是论文给出的失败案例图；三种候选与判定词为教学设定。",
          "componentId": "gd-decoder",
          "moduleId": "6.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "一口气说三样，别让它们互相干扰",
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "子句级文本表示",
          "desc": "用注意力遮罩阻断不相关类别名之间的注意力，既消除干扰又保留逐词特征。",
          "componentId": "gd-sub-sentence"
        }
      ],
      "scenes": [
        {
          "id": "s07",
          "title": "别让拖鞋干扰杯子",
          "goal": "对比句子级、词级、子句级三种文本表示，理解遮罩解决了什么。",
          "summary": "左边是 3 组 × 3 token 的注意力矩阵，右边是三种表示的取舍与当前模式下的判定结果。",
          "interaction": "切换三种表示，看矩阵哪些格被点亮、哪些被划掉；点任意一格查看这对词是否允许互相看。",
          "next": "机制讲完了，这套东西是怎么训出来的？",
          "notes": "三种表示与遮罩见 p8 §3.4 与 Fig.4。矩阵是 3 组 × 3 token 的教学缩小版；三种模式下的判定词是教学设定，不是论文实验。",
          "componentId": "gd-sub-sentence",
          "moduleId": "7.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "把「检测」当成「句子指物」来练",
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "训练目标与三类数据",
          "desc": "框回归用 L1 与 GIOU，分类用查询与文本点积的 focal loss；数据分检测、grounding、caption 三类。",
          "componentId": "gd-training"
        }
      ],
      "scenes": [
        {
          "id": "s08",
          "title": "框要贴得准，名字要配得对",
          "goal": "理解没有固定分类头时，模型靠什么学会“这段文字对应这个框”。",
          "summary": "左边是一条完整的判定链：预测框与真值框的重合、每个词与查询的匹配得分；右边是三类预训练数据各自教什么。",
          "interaction": "拖动预测框的边，观察 L1 与 GIOU 惩罚条变化；切换三类数据卡，看它们各自提供什么监督。",
          "next": "训练完，零样本能到什么水平？",
          "notes": "损失组成见 p8 §3.5，三类数据见 p19-20 Appendix B。拖动改框与得分条是教学示意，不产生真实训练；惩罚条的刻度不是论文数值。",
          "componentId": "gd-training",
          "moduleId": "8.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "没见过 COCO 一张图，也能到 52.5",
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "COCO 零样本与微调",
          "desc": "零样本 46.7 / 48.1 / 48.4（T 模型）与 52.5（L 模型）；微调后 62.6，与 DINO 的 62.5 基本持平。",
          "componentId": "gd-coco"
        }
      ],
      "scenes": [
        {
          "id": "s09",
          "title": "零样本五十二点五，微调只是追平",
          "goal": "分清零样本与微调两组结果，理解增益来自预训练数据而不是 COCO 本身。",
          "summary": "左边是零样本组的八根条形，右边是微调组的两根；点任一条目可看它的骨干与预训练数据。",
          "interaction": "点条形查看该模型的骨干、参数量与所用数据；零样本与微调分两栏，不共轴。",
          "next": "换到长尾类别上，还这么强吗？",
          "notes": "数值取自 Table 2（COCO minival，AP）。零样本与微调是不同设置，不可并列比较；条形均从 0 起。L 模型的 52.5 使用了 O365+OI+GoldG，未使用 COCO 图像。",
          "componentId": "gd-coco",
          "moduleId": "9.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "高频更准了，稀有的更差了",
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "LVIS 长尾",
          "desc": "总体 25.6 略低于 GLIP-T（多用 Cap4M）的 26.0，但分组看：高频类反超 1.2，稀有类落后 6.4 个点。",
          "componentId": "gd-lvis"
        }
      ],
      "scenes": [
        {
          "id": "s10",
          "title": "稀有类落后六个多点",
          "goal": "呈现 LVIS 的分组结果，理解 DETR 类模型在长尾上的结构性短板。",
          "summary": "左边是 AP / 稀有 / 常见 / 高频四组、两组模型的对照；右边用稀有度滑杆展示两条曲线的交叉。",
          "interaction": "拖动稀有度滑杆，看两组柱谁高；点柱子查看具体数值。",
          "next": "换三十五个数据集，还稳不稳？",
          "notes": "数值取自 Table 3（O365+GoldG 设置，LVIS minival AP）。对照行是 GLIP-T 的 O365+GoldG+Cap4M（26.0 / 20.8 / 21.4 / 31.0），它比 GD-T 多用了 caption 数据，所以\"总体略低、稀有落后 6.4\"都是在这个不对称对照下算的；滑杆只在四组实测点之间插值，不产生新数值；L 模型的 33.9 含 COCO 与 RefC 数据，本页不采用。",
          "componentId": "gd-lvis",
          "moduleId": "10.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-11",
      "title": "三十五个数据集上，平均打平、中位数多三点",
      "modules": [
        {
          "kind": "module",
          "id": "11.1",
          "title": "ODinW",
          "desc": "T 模型的平均值与 GLIPv2 持平（22.3），中位数高 3 个点（11.9 对 8.9），说明在更多数据集上没有崩。",
          "componentId": "gd-odinw"
        }
      ],
      "scenes": [
        {
          "id": "s11",
          "title": "平均打平，中位数多三点",
          "goal": "理解“平均”和“中位数”的差别，以及稳定性为什么比单点峰值重要。",
          "summary": "左边是 35 个数据集的分布（教学示意），右边是平均值与中位数的两条对照。",
          "interaction": "切换“平均 / 中位数”两个视图，看散点如何重排；点散点查看该数据集上的表现。",
          "next": "最常用的场景是指代，它做得怎么样？",
          "notes": "平均与中位数取自 Table 4（ODinW zero-shot，APaverage / APmedian）。\"打平\"与\"多三点\"都指 T 行：22.3 / 11.9 对 GLIPv2 的 22.3 / 8.9；L 行的 26.1 / 18.4 含 COCO 与 RefC 数据，口径不同，只作参考。散点分布是教学示意：论文只报告汇总值与部分数据集，不逐点列出，因此点位不代表真实单数据集结果。",
          "componentId": "gd-odinw",
          "moduleId": "11.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-12",
      "title": "没有指代数据，指代就做不好",
      "modules": [
        {
          "kind": "module",
          "id": "12.1",
          "title": "RefCOCO 与 REC",
          "desc": "同样这套模型，只 O365+GoldG 时 RefCOCO val 仅 50.41，加入 RefC 后 73.98，再微调 89.19。",
          "componentId": "gd-rec"
        }
      ],
      "scenes": [
        {
          "id": "s12",
          "title": "三个台阶：五十、七十四、八十九",
          "goal": "理解“开放集”不等于“零样本就能做细粒度指代”。",
          "summary": "左边是三级台阶，每级标注数据配置与 RefCOCO val 准确率；每级旁边画同一张桌上的结果差异。",
          "interaction": "点三级台阶之一，左侧结果图与数字切换，框从错目标移到正确目标再收紧。",
          "next": "四个模块各值多少？",
          "notes": "数值取自 Table 5 的 RefCOCO val 列（top-1 准确率）。“圈成拖鞋 / 框松”是教学示意，不是论文示例图；微调设置不能当零样本。",
          "componentId": "gd-rec",
          "moduleId": "12.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-13",
      "title": "四个模块，各值多少",
      "modules": [
        {
          "kind": "module",
          "id": "13.1",
          "title": "消融",
          "desc": "LVIS 零样本 16.1 为基线：编码器融合 −3.0、查询选择 −2.5、文本交叉注意力 −1.8、子句级 −0.5。",
          "componentId": "gd-ablation"
        }
      ],
      "scenes": [
        {
          "id": "s13",
          "title": "最值钱的是编码器融合",
          "goal": "用消融理解四个模块的贡献，并练习“正文与表格不一致时以表格为准”。",
          "summary": "左边是四条差值条，右边是 Table 7 的完整五行与一处标注：正文把 3.0 归给查询选择，表里那是编码器融合的差值。",
          "interaction": "点四条差值条之一，右侧对应行高亮，并展开该处正文与表格的对照说明。",
          "next": "那这套东西的边界到底在哪？",
          "notes": "数值取自 Table 7（O365，Swin-T）。正文 §4.5 的 +3.0 / +1.8 / +0.5 与表格差值不一致：查询选择对应 2.5，3.0 属于编码器融合。本页按表格差值呈现并标注，不断言作者错在哪。",
          "componentId": "gd-ablation",
          "moduleId": "13.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-14",
      "title": "它能框出「你描述的东西」，但不保证「你想的那个」",
      "modules": [
        {
          "kind": "module",
          "id": "14.1",
          "title": "能力边界",
          "desc": "开放集不等于万能：稀有类、细粒度指代、文本长度都有限制。",
          "componentId": "gd-boundary"
        }
      ],
      "scenes": [
        {
          "id": "s14",
          "title": "边界与一句总结",
          "goal": "收束全篇：明确能做什么、做不到什么、论文自己承认什么。",
          "summary": "左边三栏列出能做的、做不到的、论文自认的；右边一张小静物收束主题。",
          "interaction": "无交互，静态页。",
          "next": "回到你自己的问题：什么时候该信它的框？",
          "notes": "三栏内容来自 §4.2、§4.3 与结论。“开放集不等于万能”是本教程的概括，不是论文原句；文本上限 256 token 见 §4.1 实现细节。",
          "componentId": "gd-boundary",
          "moduleId": "14.1"
        }
      ]
    }
  ]
};
