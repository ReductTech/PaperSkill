import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Hibou: A Family of Foundational Vision Transformers for Pathology",
    "titleZh": "Hibou：面向病理学的视觉 Transformer 基础模型家族",
    "venue": "arXiv 2406.05074v2 · eess.IV",
    "authors": "Dmitry Nechaev, Alexey Pchelnikov, Ekaterina Ivanova",
    "affiliation": "HistAI",
    "domain": "计算病理 · 自监督学习 · Vision Transformer",
    "coreProblem": "",
    "coreInsight": "Hibou 用 DINOv2 在超过一百万张 WSI 上做自监督预训练，再把冻结的 patch 特征接到分类与分割任务。",
    "keywords": [
      "DINOv2",
      "WSI",
      "线性探针",
      "注意力池化",
      "CellViT"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "逐张人工标注",
      "desc": "每张标本卡都先写类别，标签速度跟不上切片数量。",
      "componentId": "hero-old-supervised"
    },
    "newMethod": {
      "title": "DINOv2 自监督预训练",
      "desc": "先比较同一标本的不同视角，从无标签图像里形成稳定特征。",
      "componentId": "hero-new-selfsupervised"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 病理基础模型为何必要",
      "modules": [
        {
          "kind": "module",
          "id": "m1-bottleneck",
          "title": "无标签切片与标注瓶颈",
          "desc": "移动观察灯，比较可检查的标本数量与真正可用的类别标签。",
          "componentId": "ch1-bottleneck"
        },
        {
          "kind": "module",
          "id": "m1-corpus",
          "title": "百万级病理观察档案",
          "desc": "切换 H&E、非 H&E 与细胞学，读取论文报告的数据构成。",
          "componentId": "ch1-corpus"
        }
      ],
      "scenes": [
        {
          "id": "ch1-bottleneck",
          "title": "海量切片，并不等于海量标注",
          "goal": "移动观察灯，判断为什么无标签 WSI 不能直接解决分类任务。",
          "summary": "可检查的病理图像很多，但逐块获得可靠类别标签需要稀缺的专家时间。",
          "interaction": "左右拖动观察灯，查看标本卡被照亮、标签盘增长和待确认数量之间的关系。",
          "next": "先看看 Hibou 使用的病理观察档案究竟有多广。",
          "notes": "来源：第 1 页摘要与第 1 节、第 2 页相关工作。论文强调病理标注昂贵，而自监督可从大量无标签数据学习。页面中的标本卡数量和标签速度为视觉示意，不是论文统计数据。",
          "componentId": "ch1-bottleneck",
          "moduleId": "m1-bottleneck"
        },
        {
          "id": "ch1-corpus",
          "title": "组织与染色构成了庞大的观察档案",
          "goal": "切换三类切片，理解预训练语料的规模与多样性。",
          "summary": "私有语料包含 936,441 张 H&E、202,464 张非 H&E 和 2,676 张细胞学切片，来自 306,400 个病例。",
          "interaction": "点选或键盘切换 H&E、非 H&E、细胞学，原图高亮和右侧计数同步变化。",
          "next": "接下来把整张 WSI 整理成能进入训练的干净图像块。",
          "notes": "来源：第 2 页第 3.1 节与第 3 页图 1。图 1 展示组织类型与染色分布；论文文本给出三类切片的独立计数。不要为单个组织类型补造精确数量。",
          "componentId": "ch1-corpus",
          "moduleId": "m1-corpus"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 建立自监督训练任务",
      "modules": [
        {
          "kind": "module",
          "id": "m2-tiles",
          "title": "WSI 切块与 Otsu 背景过滤",
          "desc": "移动组织/背景阈值，观察被保留的训练 patch 与误删风险。",
          "componentId": "ch2-tiles"
        },
        {
          "kind": "module",
          "id": "m2-views",
          "title": "多视角无标签学习",
          "desc": "旋转标本卡并改变染色光，观察两个增强视角如何形成学习信号。",
          "componentId": "ch2-views"
        },
        {
          "kind": "module",
          "id": "m2-capacity",
          "title": "Hibou-B 与 Hibou-L 的训练规模",
          "desc": "选择模型版本，比较论文报告的 patch、迭代与硬件预算。",
          "componentId": "ch2-capacity"
        }
      ],
      "scenes": [
        {
          "id": "ch2-tiles",
          "title": "从整片 WSI 切出干净图像块",
          "goal": "拖动阈值，判断哪些 patch 应当进入训练、哪些只是背景。",
          "summary": "训练前将 WSI 不重叠地切成 patch，再用 Otsu 阈值过滤大部分背景。",
          "interaction": "左右拖动组织/背景阈值，查看保留 patch、被删背景和误删组织的即时变化。",
          "next": "干净的 patch 已经准备好，下一步是如何在没有标签时组织练习。",
          "notes": "来源：第 2 页第 3.1 节。论文明确使用不重叠 patch 与 Otsu 阈值过滤背景，但没有报告本例的阈值和 patch 分数。页面数值均为教学示意。",
          "componentId": "ch2-tiles",
          "moduleId": "m2-tiles"
        },
        {
          "id": "ch2-views",
          "title": "同一标本的多视角，形成无标签练习",
          "goal": "改变观察角度与染色光，理解自监督为什么不需要逐块类别标签。",
          "summary": "旋转、翻转、RandStainNA 与颜色抖动产生同一图像块的不同视图。",
          "interaction": "两个联动滑杆改变第二张标本卡的角度和染色光，教学指纹、匹配弧线与反馈同步更新。",
          "next": "同一套 DINOv2 框架随后被放大到两种训练预算。",
          "notes": "来源：第 2 页第 3.1.1 与 3.2 节。四维指纹是解释视图变换的教学图形，不是 Hibou 实际输出，也不表示论文报告了该数值。",
          "componentId": "ch2-views",
          "moduleId": "m2-views"
        },
        {
          "id": "ch2-capacity",
          "title": "Hibou-B 与 Hibou-L 的训练规模",
          "goal": "选择模型版本，区分 patch 预算、迭代次数和硬件配置。",
          "summary": "Hibou-B 使用 5.12 亿 patch、训练 50 万次；Hibou-L 使用 12 亿 patch、训练 117.5 万次。",
          "interaction": "点选或键盘选择 Hibou-B / Hibou-L，图 2 旁的两组训练参数同步更新。",
          "next": "训练后的 ViT 还需要把远端图像块放进同一上下文。",
          "notes": "来源：第 2 页第 3.1-3.2 节与第 3 页图 2。每个唯一样本在一个训练轮次中只采样一次。不能仅凭训练规模推断确定精度；论文只明确 Hibou-B 的 Apache 2.0 发布。",
          "componentId": "ch2-capacity",
          "moduleId": "m2-capacity"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · 把 patch 连成切片上下文",
      "modules": [
        {
          "kind": "module",
          "id": "m3-attention",
          "title": "ViT 自注意力与 registers",
          "desc": "选择图像块并切换邻近/全局关联，观察远端 patch 如何进入同一上下文。",
          "componentId": "ch3-attention"
        }
      ],
      "scenes": [
        {
          "id": "ch3-attention",
          "title": "ViT 把远距离图像块放进同一视野",
          "goal": "选择观察焦点，比较邻近关联与自注意力的范围。",
          "summary": "自注意力连接远端 patch；四枚 registers 为全局信息提供辅助位置。",
          "interaction": "点选图像块并切换“只看邻近”或“自注意力”，观察远端同构卡片、连线和关联数量。",
          "next": "有了整片上下文，再看冻结特征如何接到下游分类。",
          "notes": "来源：第 2 页相关工作与第 3.2 节。论文说明 ViT 的自注意力优势，并使用带 registers 的 DINOv2；这些蓝色相似卡片是教学投影，不是 Hibou 实际注意力热图，也不能证明寄存器带来的量化增益。",
          "componentId": "ch3-attention",
          "moduleId": "m3-attention"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 冻结表示如何服务下游判断",
      "modules": [
        {
          "kind": "module",
          "id": "m4-probe",
          "title": "线性探针",
          "desc": "拖动二维分界线，理解冻结特征上只训练线性层意味着什么。",
          "componentId": "ch4-probe"
        },
        {
          "kind": "module",
          "id": "m4-pool",
          "title": "注意力池化",
          "desc": "选择重点 patch，观察注意力权重与整张 slide 的池化特征如何变化。",
          "componentId": "ch4-pool"
        }
      ],
      "scenes": [
        {
          "id": "ch4-probe",
          "title": "线性探针只学习一条分界线",
          "goal": "转动分界线，判断冻结特征是否已能接近线性可分。",
          "summary": "编码器保持冻结，只训练线性分类层；教学小样本上的正确率随边界方向变化。",
          "interaction": "拖动角度滑杆，直线边界、两侧样本、错误标记和教学正确数同步更新。",
          "next": "patch 可以单独分类，但整张 slide 往往需要汇总许多 patch。",
          "notes": "来源：第 3-4 页第 4.1 节。论文报告采用线性探针、SGD、余弦退火、无训练增强和官方划分；页面中的 12 个样本与分数仅为教学示意，不是论文准确率。",
          "componentId": "ch4-probe",
          "moduleId": "m4-probe"
        },
        {
          "id": "ch4-pool",
          "title": "注意力池化把整册图鉴汇成一个判断",
          "goal": "改变重点 patch，观察注意力权重和 slide 特征怎样共同变化。",
          "summary": "冻结所有 patch 特征，仅用注意力权重汇总序列并训练分类头。",
          "interaction": "点选或键盘切换六个 patch，书签权重、四维池化特征和类别方向同步更新。",
          "next": "最后回到论文报告的 patch 与 slide 数值。",
          "notes": "来源：第 4-5 页第 4.2 节。论文说明冻结 patch 提取器、只训练注意力池化分类器，并使用 AdamW 与 80:10:10 划分；页面 softmax 计算为教学解释，分数与特征不是实测值。",
          "componentId": "ch4-pool",
          "moduleId": "m4-pool"
        },
        {
          "id": "ch4-downstream",
          "title": "两种下游协议，两组可核验结果",
          "goal": "分开阅读 patch top-1 准确率与 slide AUC，避免跨协议比较。",
          "summary": "Hibou-L 在六个 patch 任务平均 0.890；三个 slide 任务 AUC 为 0.946、0.969、0.996。",
          "interaction": "本页用于证据阅读；下一章回到细胞轮廓，继续操作核心表示。",
          "next": "表示不只用于分类，还会被接入细胞核分割。",
          "notes": "来源：第 4 页表 1 与第 5 页表 2。左侧为线性探针 top-1 准确率，右侧为冻结特征加注意力池化的测试 AUC；两组指标基线不同，不能画在同一坐标轴。论文未在表 1、表 2 给出误差条。",
          "componentId": "ch4-downstream"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 证据、边界与可用性",
      "modules": [
        {
          "kind": "module",
          "id": "m5-segmentation",
          "title": "CellViT 核分割结果",
          "desc": "选择细胞类别，比较三种 CellViT 骨干的平均 PQ 并查看轮廓。",
          "componentId": "ch5-segmentation"
        },
        {
          "kind": "module",
          "id": "m5-boundary",
          "title": "语料比例与声明边界",
          "desc": "区分论文实际使用的约 1/6 语料与完整数据可能改善的预期。",
          "componentId": "ch5-boundary"
        },
        {
          "kind": "module",
          "id": "m5-applicability",
          "title": "任务与模型适用判断",
          "desc": "选择任务和版本，检查论文证据与发布许可是否支持该组合。",
          "componentId": "ch5-applicability"
        }
      ],
      "scenes": [
        {
          "id": "ch5-segmentation",
          "title": "CellViT-Hibou-L 把表示落到细胞轮廓",
          "goal": "选择细胞类别，核对三模型平均 PQ 与轮廓类别的一致性。",
          "summary": "在 PanNuke 三个划分的平均结果中，CellViT-Hibou-L 在五个细胞类别的 PQ 最高。",
          "interaction": "点选五个细胞类别，轮廓高亮和三条固定 PQ 条同步更新。",
          "next": "高结果之外，还要看清私有数据与发布许可的边界。",
          "notes": "来源：第 5 页第 4.3 节和表 3。PQ 为全景质量，越高越好；数值是 PanNuke 三个划分的平均值。死亡细胞类别的绝对 PQ 仍低，不能把类别内最高等同于临床可靠。",
          "componentId": "ch5-segmentation",
          "moduleId": "m5-segmentation"
        },
        {
          "id": "ch5-boundary",
          "title": "从已验证结果，到尚未验证的边界",
          "goal": "拖动语料覆盖比例，分清观察结果、未来预期与许可范围。",
          "summary": "Hibou-L 只用了完整私有语料约 1/6；更多数据可能提升表现，但尚未验证。",
          "interaction": "拖动覆盖比例，实际使用的橙色页区与未来假设的紫色页区分离，反馈文字随之切换。",
          "next": "最后把论文证据带回具体任务与模型选择。",
          "notes": "来源：第 6 页讨论与未来工作、第 2 页相关工作。论文只明确 Hibou-B 以 Apache 2.0 开放；Hibou-L 没有同等明确声明。更多数据可能改善是作者预期，不是实测结论。",
          "componentId": "ch5-boundary",
          "moduleId": "m5-boundary"
        },
        {
          "id": "ch5-applicability",
          "title": "为任务选择有证据支持的模型",
          "goal": "组合下游任务和模型版本，识别有依据、无证据或许可不清的选择。",
          "summary": "论文分别报告 patch、slide 与 CellViT-Hibou-L 分割证据，且只明确 Hibou-B 的 Apache 2.0 许可。",
          "interaction": "选择 patch、slide 或分割，再选择 Hibou-B 或 Hibou-L，证据卡和许可卡分别更新。",
          "next": "训练完成可用现有讲稿继续查看来源与操作边界。",
          "notes": "来源：第 4-6 页。patch 与 slide 均报告 Hibou-B、Hibou-L；分割只报告 CellViT-Hibou-L。页面不制造跨任务分数，也不把 Hibou-B 的许可外推到 Hibou-L。",
          "componentId": "ch5-applicability",
          "moduleId": "m5-applicability"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.png",
    "ch1-bottleneck": "./thumbnails/ch1-bottleneck.png",
    "ch1-corpus": "./thumbnails/ch1-corpus.png",
    "ch2-tiles": "./thumbnails/ch2-tiles.png",
    "ch2-views": "./thumbnails/ch2-views.png",
    "ch2-capacity": "./thumbnails/ch2-capacity.png",
    "ch3-attention": "./thumbnails/ch3-attention.png",
    "ch4-probe": "./thumbnails/ch4-probe.png",
    "ch4-pool": "./thumbnails/ch4-pool.png",
    "ch4-downstream": "./thumbnails/ch4-downstream.png",
    "ch5-segmentation": "./thumbnails/ch5-segmentation.png",
    "ch5-boundary": "./thumbnails/ch5-boundary.png",
    "ch5-applicability": "./thumbnails/ch5-applicability.png"
  }
};
