import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  },
  "meta": {
    "titleEn": "LLMDet: Learning Strong Open-Vocabulary Object Detectors under the Supervision of Large Language Models",
    "titleZh": "LLMDet：用大语言模型协同监督，打造更强的开放词汇检测器",
    "venue": "arXiv 2501.18954 · CVPR 2025 Highlight",
    "authors": "Shenghao Fu, Qize Yang, Qijie Mo, Junkai Yan, Xihan Wei, Jingke Meng, Xiaohua Xie, Wei-Shi Zheng",
    "affiliation": "中山大学 · 阿里巴巴通义实验室 等",
    "domain": "多模态 · 开放词汇目标检测",
    "coreProblem": "开放词汇检测器靠短标签训练，语义信息过于单薄，导致长尾罕见类表现偏弱（LVIS APr 仅 34.2）。",
    "coreInsight": "训练期外挂轻量 LLM，让它根据检测器特征生成整图长描述与区域短语，借生成误差反向雕刻视觉特征；推理期拆掉 LLM，零额外耗时。",
    "keywords": [
      "开放词汇检测",
      "长描述监督",
      "GroundingCap-1M",
      "区域描述",
      "协同训练",
      "LVIS"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "常规做法：仅靠短文本监督",
      "desc": "每张图只配一句简短描述，模型只需粗略框出“男子、母亲、碗”。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "LLMDet：长描述 + LLM 协同监督",
      "desc": "同一张图补充约 115 词细节描述，倒逼检测器看清颜色、部件与空间关系。",
      "componentId": "cover-compare"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "一、长尾症结",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "开放词汇检测：类别不再写死，但难点在长尾",
          "desc": "点击画面物体或自定义输入词表，对比闭集与开放词汇检测",
          "componentId": "p01-ovd"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "LVIS 长尾落差：罕见类比高频类低整整 12 分",
          "desc": "在长尾分布曲线上拖动探针，观察三档类别的精度悬崖",
          "componentId": "p02-rare"
        },
        {
          "kind": "module",
          "id": "m3",
          "title": "病根在监督信号太薄：短文本只给标签，长描述才有细节",
          "desc": "悬停长描述片段或点击厨房物体，双向对照细粒度视觉线索",
          "componentId": "p03-caption"
        }
      ],
      "scenes": [
        {
          "id": "p01-ovd",
          "title": "开放词汇检测：类别不再写死，但难点在长尾",
          "goal": "传统检测器只能认固定的 80 类；开放词汇检测器支持随时输入任意词表，但真正卡脖子的是训练中极少见过的长尾物体。",
          "summary": "开放词汇检测通过文本词表定位任意目标，难点在于罕见类泛化",
          "interaction": "直接点击厨房物体、勾选词条或输入英文词，切换闭集与开放词汇模式",
          "next": "自由输入词表只是门槛，一旦落到长尾分布上，精度落差立刻暴露。",
          "notes": "出处：§1 第 1 段、§2.1；短文本拼接格式（如 “chair. fork. cup.”）见 §3。\n说明：COCO 固定 80 类包含 person、bowl、sink、bottle，不含水龙头、锅、搁架等。厨房示意图按论文图 2 重绘，框位为演示示意。",
          "componentId": "p01-ovd",
          "moduleId": "m1",
          "thumbnail": "./thumbnails/p01-ovd.jpg"
        },
        {
          "id": "p02-rare",
          "title": "LVIS 长尾落差：罕见类比高频类低整整 12 分",
          "goal": "LVIS 的 1203 个类别呈典型长尾分布；基线 MM-GDINO 在高频类能拿 46.2，但落到训练图 ≤ 10 张的罕见类，APr 直接跌到 34.2。",
          "summary": "LVIS 长尾三档落差显著：APf 46.2 vs APr 34.2",
          "interaction": "拖动频次探针沿长尾曲线滑动，观察档位切换与精度落差",
          "next": "为什么罕见类一再掉链子？翻开现有的训练文本就能看到病根。",
          "notes": "出处：表 2（LVIS minival，Swin-T）：MM-GDINO AP 41.4，APr 34.2，APc 37.4，APf 46.2；§5.2 LVIS 段。\nLVIS 划分标准（原论文）：rare 出现于 1–10 张训练图，common 为 11–100 张，frequent 超过 100 张。",
          "componentId": "p02-rare",
          "moduleId": "m2",
          "thumbnail": "./thumbnails/p02-rare.jpg"
        },
        {
          "id": "p03-caption",
          "title": "病根在监督信号太薄：短文本只给标签，长描述才有细节",
          "goal": "同一张厨房照，原始短文本只提了主体与动作；GroundingCap-1M 的长描述则展开了颜色、材质、部件与空间关系等几十处线索。",
          "summary": "长描述覆盖物体、属性、部件、动作与位置，信息密度远超短文本",
          "interaction": "按维度高亮，或悬停长描述片段与左图物体双向联动",
          "next": "看清信息密度的差距后，第一步就是大规模补齐这种事实性长描述。",
          "notes": "出处：§1 第 3 段（总结长描述的四项优势）、图 2 示例与提示词、§3（平均约 115 词）。\n页面中的长描述译自论文图 2 原文，略有删节以适应版面。",
          "componentId": "p03-caption",
          "moduleId": "m3",
          "thumbnail": "./thumbnails/p03-caption.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "二、补齐数据燃料",
      "modules": [
        {
          "kind": "module",
          "id": "m4",
          "title": "GroundingCap-1M：拼装四类数据，补齐 112 万条长描述",
          "desc": "点击面积比例块，追踪四元组 (I, Tg, B, Tc) 各字段的来源",
          "componentId": "p04-dataset"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "大模型也会“脑补”：三道质检闸门清洗幻觉与噪声",
          "desc": "逐道开启清洗闸门，实时查看样本过滤、删句与重写过程",
          "componentId": "p05-clean"
        }
      ],
      "scenes": [
        {
          "id": "p04-dataset",
          "title": "GroundingCap-1M：拼装四类数据，补齐 112 万条长描述",
          "goal": "作者把检测、定位与图文四类公开数据统一成四元组，缺长描述的用 Qwen2-VL-72B 补写、缺框的用检测器伪标注，凑齐 112 万条样本。",
          "summary": "COCO、V3Det、GoldG、LCS 四源汇总，共 1120k 条四元组样本",
          "interaction": "点击右侧面积块，查看左侧四元组各项是复用还是新生成",
          "next": "百万级大模型自动生成的描述难免掺水，紧接着必须做质检清洗。",
          "notes": "出处：§3 Data Formulation（四元组 I, Tg, B, Tc）、Dataset Construction 段、表 1：COCO 210k、V3Det 166k、GoldG 437k、LCS 307k，合计 1120k。\n细节：COCO 长描述取自 ShareGPT4V 168k 与 ASv2 42k；GoldG 合并短文本后由 769k 归并为 437k；LCS 边界框由 MM-GDINO（Swin-L）对名词短语自动标注，少于 3 个框的图片会被过滤。",
          "componentId": "p04-dataset",
          "moduleId": "m4",
          "thumbnail": "./thumbnails/p04-dataset.jpg"
        },
        {
          "id": "p05-clean",
          "title": "大模型也会“脑补”：三道质检闸门清洗幻觉与噪声",
          "goal": "为避免噪声污染检测器，作者设置三道过滤闸门：剔除主观推测句、丢弃重复拒答、过短样本重写，清洗后均长稳定在约 115 词。",
          "summary": "三道清洗闸门：去推测、筛废话、过短重写",
          "interaction": "逐道打开或一键全开三道质检闸门，查看三条示例样本的处理结果",
          "next": "高质量燃料就绪，核心问题来了：怎样把语言里的细节真正“刻”进检测器？",
          "notes": "出处：§3 Quality Verification：1) 删除含 indicating、suggesting、possibly 等推测词的分句；2) 用规则过滤重复循环、拒答等无效文本；3) 首次生成不足 100 token 的样本用 Qwen2-VL-72B 重新生成。\n右侧三段文本为演示规则效果编写的教学示例。",
          "componentId": "p05-clean",
          "moduleId": "m5",
          "thumbnail": "./thumbnails/p05-clean.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "三、外挂 LLM 反向雕刻特征",
      "modules": [
        {
          "kind": "module",
          "id": "m6",
          "title": "核心架构：训练期外挂 LLM，反向梯度雕刻视觉特征",
          "desc": "切换前向流、梯度回传流与推理卸载模式，看 LLM 如何只教不拖慢",
          "componentId": "p06-arch"
        },
        {
          "kind": "module",
          "id": "m7",
          "title": "补上框级对齐：用 cross-attention 让 query 回看全图再说短语",
          "desc": "点击图中物体并开关 cross-attention，观察视觉回看连线与精度变化",
          "componentId": "p07-region"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "两阶段协同训练：先对齐投影层，再四项损失联合微调",
          "desc": "切换阶段时间轴，点击损失公式各项高亮对应监督机制",
          "componentId": "p08-train"
        }
      ],
      "scenes": [
        {
          "id": "p06-arch",
          "title": "核心架构：训练期外挂 LLM，反向梯度雕刻视觉特征",
          "goal": "检测器照常做定位，同时把特征交给后接的轻量 LLM 生成长描述与区域短语；生成误差沿网络反向传回，推理时拆掉 LLM 零额外耗时。",
          "summary": "LLMDet = 开放词汇检测器 + 训练期外挂 LLM，推理期完全卸载",
          "interaction": "切换训练任务，再切换“前向流 / 梯度回传 / 推理卸载”观看动态流向",
          "next": "整图长描述信息丰富，但如何确保模型把词对应回图上具体的框？",
          "notes": "出处：§4 与图 4：LLM 读取检测器编码器特征图生成整图长描述，读取单个 object query 生成区域短语，两路生成分开前向，推理时直接丢弃 LLM。\n实现细节（§5.1）：基线为 MM-GDINO，LLM 为 LLaVA-OneVision-0.5B；p4、p5 特征图分别缩放到 27×27、20×20 后拼接，共 1129 个视觉 token。",
          "componentId": "p06-arch",
          "moduleId": "m6",
          "thumbnail": "./thumbnails/p06-arch.jpg"
        },
        {
          "id": "p07-region",
          "title": "补上框级对齐：用 cross-attention 让 query 回看全图再说短语",
          "goal": "单个 object query 携带信息有限，作者给正样本 query 加一层 cross-attention 回看整张特征图，再送入 LLM 生成区域短语。",
          "summary": "区域描述把语义锚定到框，cross-attention 补足局部上下文",
          "interaction": "直接点击厨房里的物体，开关 cross-attention 观察视觉回看射线与 APr 变化",
          "next": "检测与语言两套模块跨模态对接，直接一起训容易训崩，需要分步来。",
          "notes": "出处：§4：整图描述难以将实体对齐到局部区域（以 dishes 为例），因此引入区域描述；仅选用正样本 query；新增的 cross-attention 层从零训练，且仅作用于区域描述分支。\n实现与消融（§5.1、表 9）：每图最多 16 个区域、区域描述最长 40 token；去掉 cross-attention 时 AP 44.0 / APr 35.1，完整版为 44.5 / 38.6。演示中仅短文本有对应短语的框（男子、母亲、碗）参与区域描述，对应图 4。",
          "componentId": "p07-region",
          "moduleId": "m7",
          "thumbnail": "./thumbnails/p07-region.jpg"
        },
        {
          "id": "p08-train",
          "title": "两阶段协同训练：先对齐投影层，再四项损失联合微调",
          "goal": "阶段一冻结主体只训投影层，让 LLM 先读懂视觉特征；阶段二联合优化四项损失；推理阶段移除 LLM 与投影层，速度与原模型一致。",
          "summary": "两阶段稳步对齐，四项损失协同监督，推理零开销",
          "interaction": "点击顶部时间轴切换阶段，点击右侧公式各项查看对应模块与作用",
          "next": "这套方案落到公开基准上，长尾罕见类和跨任务迁移到底涨了多少？",
          "notes": "出处：图 3、§4、§5.1–5.2。Step 1 仅训练 projector（LCS 558k recap，LLM loss）；Step 2 在 GroundingCap-1M 上联合训练（grounding loss + LLM loss，LLM 用 LoRA，骨干网络冻结），约 15 万步、batch 16，8×L20 约两天。式 (1)：L = L_align + L_box + L_lm^image + L_lm^region。测试时移除 LLM，推理开销与基线相同。",
          "componentId": "p08-train",
          "moduleId": "m8",
          "thumbnail": "./thumbnails/p08-train.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "四、实证与消融拆解",
      "modules": [
        {
          "kind": "module",
          "id": "m9",
          "title": "LVIS 零样本全面涨点：三档骨干网络一致跃升",
          "desc": "切换 Swin-T / B / L，用斜率图直观对比四项 AP 涨幅",
          "componentId": "p09-lvis"
        },
        {
          "kind": "module",
          "id": "m10",
          "title": "跨画风与指代定位泛化：7 项基准多数领先，长句持平",
          "desc": "在全览哑铃图上点击任意基准，查看涨跌细节与原因",
          "componentId": "p10-transfer"
        },
        {
          "kind": "module",
          "id": "m11",
          "title": "协同消融：整图与区域描述单用不涨，合用 APr 暴涨 3.9",
          "desc": "点击 2×2 协同矩阵或左侧开关，验证两路描述的互补效应",
          "componentId": "p11-ablation"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "细节决定上限：描述质量散点对比与关键环节跌幅瀑布",
          "desc": "点击左侧气泡查看描述质量，点击右侧跌幅条查看消融影响",
          "componentId": "p12-quality"
        }
      ],
      "scenes": [
        {
          "id": "p09-lvis",
          "title": "LVIS 零样本全面涨点：三档骨干网络一致跃升",
          "goal": "在 LVIS minival 零样本评测中，Swin-T、Swin-B、Swin-L 三档骨干全面超越基线 MM-GDINO，长尾罕见类 APr 涨幅尤为突出。",
          "summary": "三档骨干总 AP 提升 +3.3 / +3.8 / +14.3，罕见类 APr +3.1 / +3.3 / +17.0",
          "interaction": "切换骨干规模，悬停或查看斜率图上的四条跃升连线",
          "next": "LVIS 之外，换到跨画风检测和指代定位基准，这套视觉特征还吃香吗？",
          "notes": "出处：表 2（LVIS minival）：Swin-T 41.4/34.2/37.4/46.2 → 44.7/37.3/39.5/50.7；Swin-B 44.5/37.5/39.9/49.9 → 48.3/40.8/43.1/54.3；Swin-L 36.8/28.1/31.8/42.8 → 51.1/45.1/46.1/56.6。\n注：§5.2 正文误将 Swin-L 写作 50.6%，以表 2 的 51.1 为准；MM-GDINO Swin-L 基线偏低，作者指出与其预训练缺少 V3Det 有关。",
          "componentId": "p09-lvis",
          "moduleId": "m9",
          "thumbnail": "./thumbnails/p09-lvis.jpg"
        },
        {
          "id": "p10-transfer",
          "title": "跨画风与指代定位泛化：7 项基准多数领先，长句持平",
          "goal": "把 7 个跨域与指代定位测试集放在一张图里对比：COCO-O 和 RefCOCO 系列稳步涨点，但在句式更长的 RefCOCOg 上基本持平。",
          "summary": "COCO-O +2.1，RefCOCO val +3.5，RefCOCOg 持平",
          "interaction": "点击哑铃图上的任意基准行，在右侧查看具体数值与分析",
          "next": "效果明确之后，用消融实验拆解：涨点到底来自哪个设计？",
          "notes": "出处：表 4（COCO-O，Swin-T）：34.0 → 36.1；表 5（Top-1 准确率）：RefCOCO 66.0/70.3/60.0 → 69.5/73.0/64.0；RefCOCO+ 54.3/60.4/49.2 → 55.3/60.6/49.3；RefCOCOg 72.6/72.5 → 72.1/72.5。\n细节：训练集已剔除 RefCOCO 系列验证与测试图（§5.2）；ODinW35 上 LLMDet 达 23.8 为表 3 最高；指代定位评测用 NLTK 抽取句子主语并取最高置信度框（附录 C）。",
          "componentId": "p10-transfer",
          "moduleId": "m10",
          "thumbnail": "./thumbnails/p10-transfer.jpg"
        },
        {
          "id": "p11-ablation",
          "title": "协同消融：整图与区域描述单用不涨，合用 APr 暴涨 3.9",
          "goal": "单独开启区域描述或整图描述，罕见类 APr 几乎纹丝不动；只有两者在 2×2 矩阵右下角合体，APr 才从 33.4 跃升到 37.3。",
          "summary": "整图提供细节、区域锚定位置，二者互补才带来 APr +3.9",
          "interaction": "点击 2×2 矩阵的四个组合格，或勾选左侧开关同步观察",
          "next": "除了任务组合，长描述本身的质量和每个工程细节有多关键？",
          "notes": "出处：表 6（Swin-T，LVIS minival）：基线 41.4/34.2/37.4/46.2；仅新数据检测 43.8/33.4/38.5/50.3；+区域描述 43.7/34.2/38.1/50.3；+整图描述 44.0/33.4/39.4/50.1；完整版 44.7/37.3/39.5/50.7。\n原因（§5.3）：区域描述本身只是短语，不提供额外视觉细节；整图描述细节丰富却缺少框级定位，二者结合才补齐短板（APr +3.9）。",
          "componentId": "p11-ablation",
          "moduleId": "m11",
          "thumbnail": "./thumbnails/p11-ablation.jpg"
        },
        {
          "id": "p12-quality",
          "title": "细节决定上限：描述质量散点对比与关键环节跌幅瀑布",
          "goal": "长描述越细致、幻觉越低，罕见类 APr 越高；去掉 LCS 数据、推测句清洗、区域 cross-attention 或投影层预训练，都会直接掉分。",
          "summary": "7B 小模型高幻觉让 APr 暴跌 5.1；五大细节环环相扣",
          "interaction": "左侧点击散点气泡看描述质量，右侧点击跌幅条看对应消融损失",
          "next": "用 LLM 教出来的检测器特征，反过来能不能增强多模态大模型自己？",
          "notes": "出处：表 8（GPT-4o 各抽 300 条打分）：GroundingCap-1M（长 115 / 详细 4.63 / 幻觉 1.15 / AP 44.5 / APr 38.6）；LLaVA-OneVision-7B（105 / 4.37 / 1.34 / 43.6 / 33.5）；原短描述（30 / 3.04 / 0.90 / 43.2 / 35.7）。\n表 9 消融（AP/APr）：去 LCS 42.8/33.7；不去推测句 44.2/35.0；区域无 CA 44.0/35.1；整图也加 CA 44.4/36.6；无投影层预训练 44.4/35.1。注：表 6 与表 7–9 完整模型基线略有差异（44.7/37.3 vs 44.5/38.6），原文未说明。",
          "componentId": "p12-quality",
          "moduleId": "m12",
          "thumbnail": "./thumbnails/p12-quality.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "五、双向反哺与全篇复盘",
      "modules": [
        {
          "kind": "module",
          "id": "m13",
          "title": "双向反哺：把 LLMDet 并联进多模态大模型，视觉感知更强",
          "desc": "查看双编码器特征拼接示意，切换 MME / POPE / GQA 对比得分",
          "componentId": "p13-lmm"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "边界与局限：整图偏短、区域过简与上游数据依赖",
          "desc": "点击三条局限诊断卡，在左侧查看对应的症状表现",
          "componentId": "p14-limits"
        },
        {
          "kind": "module",
          "id": "m15",
          "title": "全篇复盘：五步闭环与两题随堂直觉自测",
          "desc": "点选五步因果闭环，或切换到直觉自测检验理解",
          "componentId": "p15-summary"
        }
      ],
      "scenes": [
        {
          "id": "p13-lmm",
          "title": "双向反哺：把 LLMDet 并联进多模态大模型，视觉感知更强",
          "goal": "把 LLMDet 与 SigLIP 按通道拼接作为多模态大模型的视觉编码器，MME 感知分升至 1297，高于单用 SigLIP 或并联普通检测器。",
          "summary": "LLMDet 特征反哺 LMM，MME 感知 1238 → 1297（+59）",
          "interaction": "切换 MME、POPE、GQA 三项评测，对照左侧双编码器拼接结构",
          "next": "正反两面都跑通之后，再客观看看这套方法的三条明显边界。",
          "notes": "出处：附录 A、表 A-1（基于 LLaVA-OneVision-0.5B，SigLIP 与检测器特征按通道拼接，先训新 projector 再用 LLaVA-1.5 的 665k 指令数据微调）。\n指标（GQA / POPE 三项 / MME 感知与认知）：仅 SigLIP 56.9 / 87.5,86.3,85.0 / 1238,240；+MM-GDINO 61.2 / 88.9,88.1,86.6 / 1207,256；+LLMDet 61.2 / 88.8,88.0,86.0 / 1297,264。",
          "componentId": "p13-lmm",
          "moduleId": "m13",
          "thumbnail": "./thumbnails/p13-lmm.jpg"
        },
        {
          "id": "p14-limits",
          "title": "边界与局限：整图偏短、区域过简与上游数据依赖",
          "goal": "点击右侧任意一条诊断卡，看联合训练带来的两处输出局限，以及方法对上游大模型生成质量的高度依赖。",
          "summary": "两处作者坦承的架构局限 + 一条关键数据质量前提",
          "interaction": "点击三条诊断卡，切换查看左侧对应的视觉与数据症状",
          "next": "最后把整篇论文收束成五步闭环，顺便做两道 10 秒直觉自测。",
          "notes": "出处：附录 B Limitations：联合训练后 LLM 倾向输出偏短的整图描述（推测源于区域样本远多于整图样本）；区域描述仅使用简单 grounding 短语，作者认为引入更细致的区域描述（如 DetCLIPv3）有望继续涨点。第三点来自表 8：换用 7B 小模型生成的描述后，APr 下滑 5.1。",
          "componentId": "p14-limits",
          "moduleId": "m14",
          "thumbnail": "./thumbnails/p14-limits.jpg"
        },
        {
          "id": "p15-summary",
          "title": "全篇复盘：五步闭环与两题随堂直觉自测",
          "goal": "从长尾痛点到百万长描述，再到外挂 LLM 协同训练与零开销部署，右侧可随时切换“随堂自测”验证核心直觉。",
          "summary": "五步核心链路 + 两道随堂自测题",
          "interaction": "点击左侧五步闭环回顾，或切换到“随堂自测”答题",
          "next": "",
          "notes": "全篇数据均取自论文正文、表 2–9 与附录表 A-1，具体出处见各页备注及 EVIDENCE.md。",
          "componentId": "p15-summary",
          "moduleId": "m15",
          "thumbnail": "./thumbnails/p15-summary.jpg"
        }
      ]
    }
  ]
};
