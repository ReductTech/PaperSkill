import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  },
  "meta": {
    "titleEn": "LLMDet: Learning Strong Open-Vocabulary Object Detectors under the Supervision of Large Language Models",
    "titleZh": "LLMDet：让大语言模型当老师，训练更强的开放词汇检测器",
    "venue": "arXiv 2501.18954 · CVPR 2025",
    "authors": "Shenghao Fu, Qize Yang, Qijie Mo, Junkai Yan, Xihan Wei, Jingke Meng, Xiaohua Xie, Wei-Shi Zheng",
    "affiliation": "中山大学 · 阿里巴巴通义实验室 等",
    "domain": "多模态 · 开放词汇目标检测",
    "coreProblem": "开放词汇检测器靠短文本训练，认少见的东西不准：LVIS 少见类别平均精度只有 34.2。",
    "coreInsight": "训练时在检测器后接一个大语言模型，让它根据检测器的特征写出整段长描述和每个框的短语；使用时去掉它，检测速度不变。",
    "keywords": [
      "开放词汇检测",
      "长描述",
      "GroundingCap-1M",
      "大语言模型监督",
      "区域描述",
      "LVIS"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "原来：只学短文本",
      "desc": "训练文本只有一句话，学会框出“男子、母亲、碗”。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "LLMDet：再学写长描述",
      "desc": "同一张图再配一段长描述，检测器要学会看清颜色、部件和位置。",
      "componentId": "cover-compare"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "提出问题",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "开放词汇检测：说出名字，就能框出对应的东西",
          "desc": "勾选要找的东西，切换传统检测器和开放词汇检测器",
          "componentId": "p01-ovd"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "见得越少越难认：少见类别比常见类别低 12 分",
          "desc": "拖动训练图片数，看类别属于哪一档",
          "componentId": "p02-rare"
        }
      ],
      "scenes": [
        {
          "id": "p01-ovd",
          "title": "开放词汇检测：说出名字，就能框出对应的东西",
          "goal": "传统检测器只认训练时定好的类别；开放词汇检测器读用户给的词，词表可以随时换。",
          "summary": "开放词汇检测按输入的词找物体，难点是没怎么见过的东西",
          "interaction": "勾选要找的东西，切换传统检测器和开放词汇检测器",
          "next": "能找到之后，认得准不准？尤其是见得少的东西。",
          "notes": "依据：§1 第 1 段开放词汇检测的定义；§2.1。输入文本格式“chair. fork. cup.”见 §3（检测数据的短文本由类别名拼接而成）。\n背景知识：COCO 的 80 个固定类别包含 person、bowl、sink、bottle，不含水龙头、锅、搁架等，这一页用它来对比传统检测器。厨房插图按论文图 2 的照片重绘，框的位置是示意。",
          "componentId": "p01-ovd",
          "moduleId": "m1",
          "thumbnail": "./thumbnails/p01-ovd.jpg"
        },
        {
          "id": "p02-rare",
          "title": "见得越少越难认：少见类别比常见类别低 12 分",
          "goal": "LVIS 把 1203 个类别按训练图片数分成三档。基线检测器 MM-GDINO 在少见类别上的平均精度只有 34.2。",
          "summary": "LVIS 三档类别中少见类别最难，基线 APr 34.2、APf 46.2",
          "interaction": "拖动训练图片数，看类别属于哪一档",
          "next": "为什么见得少就认不准？先看现在的训练文本里有什么。",
          "notes": "依据：表 2（LVIS minival，Swin-T）：MM-GDINO AP 41.4，APr 34.2，APc 37.4，APf 46.2；§5.2 LVIS 段：1203 类分为 frequent/common/rare。\n背景知识（LVIS 原论文）：rare 指在 1–10 张训练图中出现，common 11–100 张，frequent 超过 100 张。",
          "componentId": "p02-rare",
          "moduleId": "m2",
          "thumbnail": "./thumbnails/p02-rare.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "分析：短文本缺什么",
      "modules": [
        {
          "kind": "module",
          "id": "m3",
          "title": "短文本只说“是什么”，长描述还写出各种细节",
          "desc": "切换信息类别，看长描述里对应的部分",
          "componentId": "p03-caption"
        }
      ],
      "scenes": [
        {
          "id": "p03-caption",
          "title": "短文本只说“是什么”，长描述还写出各种细节",
          "goal": "同一张厨房照片，原来的短文本只有一句话；GroundingCap-1M 的长描述写出了几十处细节。",
          "summary": "长描述包含物体、颜色纹理、部件、动作、位置",
          "interaction": "切换信息类别，看长描述里对应的部分",
          "next": "这种长描述从哪来？作者专门做了一个数据集。",
          "notes": "依据：§1 第 3 段四个优势（长描述写出物体种类、纹理颜色、部件、动作、精确位置、文字）；图 2 例子与提示词；§3“平均约 115 词”。\n页面中的长描述是图 2 英文描述的中文翻译，略有删节。",
          "componentId": "p03-caption",
          "moduleId": "m3",
          "thumbnail": "./thumbnails/p03-caption.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "解决：准备长描述数据",
      "modules": [
        {
          "kind": "module",
          "id": "m4",
          "title": "新数据集：每张图再配一段约 115 词的长描述",
          "desc": "点一个数据来源，看它的长描述怎么来",
          "componentId": "p04-dataset"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "大模型写的描述也会编造，作者用三条规则清理",
          "desc": "逐条打开三条规则，看三段示例描述的变化",
          "componentId": "p05-clean"
        }
      ],
      "scenes": [
        {
          "id": "p04-dataset",
          "title": "新数据集：每张图再配一段约 115 词的长描述",
          "goal": "作者把检测、定位、图文三类现成数据合在一起，没有长描述的就用 Qwen2-VL-72B 补写，共约 112 万条。",
          "summary": "数据集由四部分组成，合计 1120 千条",
          "interaction": "点一个数据来源，看它的长描述怎么来",
          "next": "大模型写的描述不一定可靠，作者怎么把关？",
          "notes": "依据：§3 Data Formulation（四元组 I, Tg, B, Tc）；Dataset Construction 段；表 1：COCO 210k、V3Det 166k、GoldG 437k、LCS 307k，合计 1120k。COCO 的描述来自 ShareGPT4V 168k 与 ASv2 42k；GoldG 合并后由 769k 降到 437k；LCS 的框由 MM-GDINO（Swin-L）对名词短语生成，少于三个框的图片丢弃。",
          "componentId": "p04-dataset",
          "moduleId": "m4",
          "thumbnail": "./thumbnails/p04-dataset.jpg"
        },
        {
          "id": "p05-clean",
          "title": "大模型写的描述也会编造，作者用三条规则清理",
          "goal": "删掉带猜测词的分句，过滤重复和拒答，太短的描述重新生成。清理后平均每段约 115 词。",
          "summary": "三条清理规则：删猜测、去废话、短的重写",
          "interaction": "逐条打开三条规则，看三段示例描述的变化",
          "next": "数据准备好了，怎样用它来训练检测器？",
          "notes": "依据：§3 Quality Verification：1) 删除含 indicating、suggesting、possibly 等推测词的子句；2) 用规则过滤无意义描述（如重复、拒答）；3) 首次生成少于 100 个 token 的描述用 Qwen2VL-72b 重新生成。\n三段示例描述是教学示例，不是数据集原文。",
          "componentId": "p05-clean",
          "moduleId": "m5",
          "thumbnail": "./thumbnails/p05-clean.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "解决：让大模型当老师",
      "modules": [
        {
          "kind": "module",
          "id": "m6",
          "title": "在检测器后接大语言模型，让它根据特征写描述",
          "desc": "切换三个训练任务，看数据走哪条路",
          "componentId": "p06-arch"
        },
        {
          "kind": "module",
          "id": "m7",
          "title": "只写整段描述不够，还要让模型说出每个框是什么",
          "desc": "点图中的物体，再切换是否使用交叉注意力",
          "componentId": "p07-region"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "分两步训练：先对齐连接层，再整体一起微调",
          "desc": "切换训练阶段，看哪些模块在训练；悬停公式符号看含义",
          "componentId": "p08-train"
        }
      ],
      "scenes": [
        {
          "id": "p06-arch",
          "title": "在检测器后接大语言模型，让它根据特征写描述",
          "goal": "检测器照常找物体；大语言模型读检测器的特征，写出整段长描述和每个框的短语。写不对，误差就传回检测器。",
          "summary": "LLMDet = 开放词汇检测器 + 训练时附加的大语言模型",
          "interaction": "切换三个训练任务，看数据走哪条路",
          "next": "整段长描述里的“碗”，模型怎么知道是图上哪一块？",
          "notes": "依据：§4 与图 4：LLM 用检测器编码器的特征图生成整图描述，用单个物体查询生成区域短语；两种生成分开前向；推理时丢掉 LLM。§5.1：基线 MM-GDINO，LLM 来自 LLaVA-OneVision-0.5b-ov；p4、p5 特征图分别缩放到 27×27、20×20 后拼接（共 1129 个词元）。",
          "componentId": "p06-arch",
          "moduleId": "m6",
          "thumbnail": "./thumbnails/p06-arch.jpg"
        },
        {
          "id": "p07-region",
          "title": "只写整段描述不够，还要让模型说出每个框是什么",
          "goal": "作者挑出和真实框配对的物体查询，让大语言模型逐个说出短语；查询先通过交叉注意力回看特征图，补足信息。",
          "summary": "区域描述把词和图上的位置对应起来",
          "interaction": "点图中的物体，再切换是否使用交叉注意力",
          "next": "三个任务怎样一起训练，才不会把检测器原来学的东西弄乱？",
          "notes": "依据：§4：整图描述难以把实体对应回具体区域（以 dishes 为例），因此加入区域描述；只用正样本查询；新加的交叉注意力层从零训练，只有区域描述的视觉词元经过它。§5.1：每图最多 16 个区域、区域描述最长 40 个 token。表 9：去掉交叉注意力 AP 44.0、APr 35.1，完整 44.5/38.6。\n只有短文本里有对应短语的框（男子、母亲、碗）参加区域描述，这是按图 4 的例子画的。",
          "componentId": "p07-region",
          "moduleId": "m7",
          "thumbnail": "./thumbnails/p07-region.jpg"
        },
        {
          "id": "p08-train",
          "title": "分两步训练：先对齐连接层，再整体一起微调",
          "goal": "第一步只训练连接层，让大语言模型读懂检测器的特征；第二步三个任务一起训练；使用时拿掉大语言模型。",
          "summary": "两步训练，推理时去掉 LLM，检测速度不变",
          "interaction": "切换训练阶段，看哪些模块在训练；悬停公式符号看含义",
          "next": "这样训练出来的检测器，效果到底怎样？",
          "notes": "依据：图 3 与 §4：Step 1 对齐（只训练 projector，数据 LCS 558k recap，LLM loss）；Step 2 训练 LLMDet（grounding loss + llm loss，GroundingCap-1M，LLM 用 LoRA）。式 (1)：L = L_align + L_box + L_lm^image + L_lm^region。§5.1：骨干网络冻结，约 15 万步、batch 16，8 张 L20 约两天。§5.2：测试时丢弃 LLM，推理开销与基线相同。",
          "componentId": "p08-train",
          "moduleId": "m8",
          "thumbnail": "./thumbnails/p08-train.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "检验：效果",
      "modules": [
        {
          "kind": "module",
          "id": "m9",
          "title": "LVIS 上三种骨干网络都提升，少见类别提升最多",
          "desc": "切换骨干网络大小",
          "componentId": "p09-lvis"
        },
        {
          "kind": "module",
          "id": "m10",
          "title": "换到其他测试集和指代定位任务，多数也有提升",
          "desc": "选择一个测试集查看对比",
          "componentId": "p10-transfer"
        }
      ],
      "scenes": [
        {
          "id": "p09-lvis",
          "title": "LVIS 上三种骨干网络都提升，少见类别提升最多",
          "goal": "零样本测试 LVIS minival：Swin-T、Swin-B、Swin-L 三档骨干，LLMDet 都高于基线 MM-GDINO。",
          "summary": "AP 提高 3.3 / 3.8 / 14.3，少见类别提高 3.1 / 3.3 / 17.0",
          "interaction": "切换骨干网络大小",
          "next": "换到别的测试集，提升还在吗？",
          "notes": "依据：表 2 LVIS minival：Swin-T 41.4/34.2/37.4/46.2 → 44.7/37.3/39.5/50.7；Swin-B 44.5/37.5/39.9/49.9 → 48.3/40.8/43.1/54.3；Swin-L 36.8/28.1/31.8/42.8 → 51.1/45.1/46.1/56.6。§1 与 §5.2 文字给出的提升幅度一致。\n核对：§5.2 正文写 Swin-L 达到 50.6% AP，但表 2 为 51.1，以表为准。作者认为 MM-GDINO Swin-L 偏低是预训练数据不同（缺 V3Det）。",
          "componentId": "p09-lvis",
          "moduleId": "m9",
          "thumbnail": "./thumbnails/p09-lvis.jpg"
        },
        {
          "id": "p10-transfer",
          "title": "换到其他测试集和指代定位任务，多数也有提升",
          "goal": "在不同画风的 COCO-O 和按一句话找东西的 RefCOCO 系列上，LLMDet 大多高于基线，但 RefCOCOg 没有提升。",
          "summary": "COCO-O +2.1，RefCOCO val +3.5，RefCOCOg 持平",
          "interaction": "选择一个测试集查看对比",
          "next": "提升来自哪个设计？把方法拆开看。",
          "notes": "依据：表 4（COCO-O，Swin-T）：MM-GDINO 34.0 → LLMDet 36.1；表 5（Top-1 准确率）：RefCOCO 66.0/70.3/60.0 → 69.5/73.0/64.0；RefCOCO+ 54.3/60.4/49.2 → 55.3/60.6/49.3；RefCOCOg 72.6/72.5 → 72.1/72.5。§5.2：训练集已去掉 RefCOCO 系列验证与测试图片。表 3：ODinW35 上 LLMDet 23.8 为表中最高（页面未画）。附录 C：指代定位测试时用 NLTK 找句子主语，再取该主语置信度最高的框。",
          "componentId": "p10-transfer",
          "moduleId": "m10",
          "thumbnail": "./thumbnails/p10-transfer.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "检验：哪些设计起作用",
      "modules": [
        {
          "kind": "module",
          "id": "m11",
          "title": "两种描述一起用，少见类别才明显提升",
          "desc": "逐个勾选三项设计",
          "componentId": "p11-ablation"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "描述越详细、编造越少，少见类别越准",
          "desc": "切换描述来源；选一个要去掉的环节",
          "componentId": "p12-quality"
        }
      ],
      "scenes": [
        {
          "id": "p11-ablation",
          "title": "两种描述一起用，少见类别才明显提升",
          "goal": "单独加哪一项，少见类别都不涨；三项一起用，APr 从 33.4 升到 37.3。",
          "summary": "三项设计缺一不可，少见类别提升 3.9",
          "interaction": "逐个勾选三项设计",
          "next": "除了任务设计，描述本身的质量重要吗？",
          "notes": "依据：表 6（Swin-T，LVIS minival）：无 41.4/34.2/37.4/46.2；仅检测数据 43.8/33.4/38.5/50.3；+区域 43.7/34.2/38.1/50.3；+整图 44.0/33.4/39.4/50.1；全部 44.7/37.3/39.5/50.7。§5.3：区域描述只是类别名或短语，不带新信息；整图描述难以对应到具体区域；两者结合 APr +3.9（第 2 行 vs 第 5 行）。",
          "componentId": "p11-ablation",
          "moduleId": "m11",
          "thumbnail": "./thumbnails/p11-ablation.jpg"
        },
        {
          "id": "p12-quality",
          "title": "描述越详细、编造越少，少见类别越准",
          "goal": "换成小模型写的描述，少见类别 APr 从 38.6 掉到 33.5；不删猜测句、不加交叉注意力、不先对齐，也都会下降。",
          "summary": "描述质量和每个环节都影响少见类别",
          "interaction": "切换描述来源；选一个要去掉的环节",
          "next": "LLMDet 学到的特征，还能用在别处吗？",
          "notes": "依据：表 8：GroundingCap-1M 长 115、详细 4.63、幻觉 1.15、AP 44.5、APr 38.6；LLaVA-OneVision-7B 105/4.37/1.34/43.6/33.5；原描述 30/3.04/0.90/43.2/35.7（GPT-4o 打分，各抽 300 条）。表 9：去 LCS 42.8/33.7；不删猜测句 44.2/35.0；区域不加 CA 44.0/35.1；整图也加 CA 44.4/36.6；不预训练连接层 44.4/35.1。\n注意：表 6 与表 7–9 的完整模型数值不同（44.7/37.3 vs 44.5/38.6），论文未说明，推测为不同训练设置。",
          "componentId": "p12-quality",
          "moduleId": "m12",
          "thumbnail": "./thumbnails/p12-quality.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "拓展与局限",
      "modules": [
        {
          "kind": "module",
          "id": "m13",
          "title": "反过来，LLMDet 也能让多模态大模型看得更准",
          "desc": "切换三个评测，比较三种视觉编码器组合",
          "componentId": "p13-lmm"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "局限：整图描述写得偏短，区域描述太简单",
          "desc": "—",
          "componentId": "p14-limits"
        }
      ],
      "scenes": [
        {
          "id": "p13-lmm",
          "title": "反过来，LLMDet 也能让多模态大模型看得更准",
          "goal": "把 LLMDet 和 SigLIP 一起当作多模态大模型的视觉编码器，MME 感知分升到 1297，是三种组合里最高的。",
          "summary": "LLMDet 作为视觉编码器，MME 感知 1238 → 1297",
          "interaction": "切换三个评测，比较三种视觉编码器组合",
          "next": "这个方法有哪些不足？",
          "notes": "依据：附录 A 与表 A-1：基于 LLaVA-OneVision-0.5b-ov，SigLIP 与检测器特征按通道拼接；先训练新 projector，再用 LLaVA-1.5 的 665k 指令数据微调。只用 SigLIP：GQA 56.9、POPE 87.5/86.3/85.0、MME 1238/240；+MM-GDINO：61.2、88.9/88.1/86.6、1207/256；+LLMDet：61.2、88.8/88.0/86.0、1297/264。表 A-1 的行名由正文推断。",
          "componentId": "p13-lmm",
          "moduleId": "m13",
          "thumbnail": "./thumbnails/p13-lmm.jpg"
        },
        {
          "id": "p14-limits",
          "title": "局限：整图描述写得偏短，区域描述太简单",
          "goal": "作者自己指出两点不足；另外，效果很依赖用来写描述的大模型的质量。",
          "summary": "两点作者承认的局限，加一个使用前提",
          "interaction": "—",
          "next": "最后把整条思路串起来。",
          "notes": "依据：附录 B Limitations：LLM 与检测器共同训练后倾向输出较短的整图描述，推测因区域数据远多于整图数据；区域描述只是 grounding 短语，作者认为采集更丰富的区域描述（如 DetCLIPv3）可进一步提升。第三点来自表 8：换成 LLaVA-OneVision-7B 描述，APr 下降 5.1。",
          "componentId": "p14-limits",
          "moduleId": "m14",
          "thumbnail": "./thumbnails/p14-limits.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "总结",
      "modules": [
        {
          "kind": "module",
          "id": "m15",
          "title": "总结：让检测器“看图写话”，学到更细的视觉细节",
          "desc": "点五个步骤，或用上一步、下一步翻看",
          "componentId": "p15-summary"
        }
      ],
      "scenes": [
        {
          "id": "p15-summary",
          "title": "总结：让检测器“看图写话”，学到更细的视觉细节",
          "goal": "从少见类别认不准出发，作者准备了长描述数据，让大语言模型在训练时当老师，最后在多个测试集上验证了效果。",
          "summary": "问题、原因、数据、方法、效果五步",
          "interaction": "点五个步骤，或用上一步、下一步翻看",
          "next": "",
          "notes": "全篇数字均来自论文正文、表 2–9 与附录表 A-1，出处见各页讲稿和 EVIDENCE.md。“看图写话”是本教程的比喻，指让检测器在训练时同时练习写描述。",
          "componentId": "p15-summary",
          "moduleId": "m15",
          "thumbnail": "./thumbnails/p15-summary.jpg"
        }
      ]
    }
  ]
};
