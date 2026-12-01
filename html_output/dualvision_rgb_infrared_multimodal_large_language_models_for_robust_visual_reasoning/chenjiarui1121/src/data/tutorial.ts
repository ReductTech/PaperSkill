import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "DUALVISION: RGB-Infrared Multimodal Large Language Models for Robust Visual Reasoning",
    "titleZh": "DualVision：面向极端画质退化的 RGB–红外多模态大模型",
    "venue": "arXiv 2604.18829 · CVPR Findings 2026 · UW–Madison / Amazon / Northeastern",
    "authors": "Abrar Majeedi, Zhiyuan Ruan, Ziyi Zhao, Hongcheng Wang, Jianglin Lu, Yin Li",
    "affiliation": "University of Wisconsin–Madison; Amazon; Northeastern University",
    "domain": "多模态大模型 · RGB–红外融合 · 鲁棒视觉推理",
    "coreProblem": "主流 MLLM 严重依赖高质量 RGB 图像，一旦遭遇暗光、浓雾或剧烈模糊，推理准确率会暴跌 15–30 个百分点。",
    "coreInsight": "利用对齐的 RGB–红外图对，通过三层逐步扩张的局部交叉注意力（r=1,2,3）在 patch 级别按需融合红外热信号，视觉 token 数保持 N 不变、注意力开销比直接拼接省约 75%。",
    "keywords": [
      "RGB–IR 融合",
      "局部交叉注意力",
      "多尺度邻域",
      "DV-204K",
      "DV-500",
      "退化感知训练"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "纯 RGB 多模态大模型",
      "desc": "暗光、浓雾或失焦时可见光信号骤降，模型极易看错甚至产生幻觉。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "DualVision：局部跨模态融合",
      "desc": "RGB 与红外热像局部对齐融合，视觉 token 数不变，极端退化下仍稳健。",
      "componentId": "cover-compare"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "一、退化失效与双光谱互补",
      "modules": [
        {
          "kind": "module",
          "id": "m4",
          "title": "亲身体验：在暗光、浓雾与模糊画面中对比纯 RGB 与加红外",
          "desc": "选退化与强度 → 仅看 RGB 答题 → 开启红外复查 → 揭晓",
          "componentId": "s4-quiz"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "画质越差掉分越猛：卷帘对比 RGB/红外与 DV-500 退化曲线",
          "desc": "拖动 RGB/红外卷帘滑块，切换暗光/模糊/浓雾观察准确率走势",
          "componentId": "s5-modality"
        },
        {
          "kind": "module",
          "id": "m3",
          "title": "物理互补：红外捕捉热辐射不怕黑雾，RGB 保留色彩与文字",
          "desc": "拖动光照与雾度滑块，观察双传感器的可见边界",
          "componentId": "s3-imaging"
        }
      ],
      "scenes": [
        {
          "id": "s4-quiz",
          "title": "亲身体验：在暗光、浓雾与模糊画面中对比纯 RGB 与加红外",
          "goal": "先在退化的 RGB 照片上挑战四道视觉问答题，再打开同场景红外热像重答一遍，直观感受双模态互补的价值。",
          "summary": "红外补回“有没有人、几个人”的轮廓线索，颜色与文字仍需 RGB",
          "interaction": "调节退化类型与强度，先看 RGB 答题再开启红外复查",
          "next": "体感直观之外，把这套退化放大到 500 道题上，模型到底掉多少分？",
          "notes": "图像：图 1（第 1 页）RGB 与红外对，退化按附录 C.2 参数在浏览器实时重放；揭晓准确率取自附录表 C（DV-500 均值）。",
          "componentId": "s4-quiz",
          "moduleId": "m4"
        },
        {
          "id": "s5-modality",
          "title": "画质越差掉分越猛：卷帘对比 RGB/红外与 DV-500 退化曲线",
          "goal": "在 DV-500 基准上，纯 RGB 模型随退化一路下滑，纯红外停在 77.76%，而 DualVision 在最重退化下仍稳在八成以上。",
          "summary": "纯 RGB 暴跌至 63%–71%，纯红外恒定 77.76%，DualVision 全程保持 80%+",
          "interaction": "拖动卷帘滑块透视红外热像，或切换暗光/模糊/浓雾调节退化等级",
          "next": "红外为什么在暗光与浓雾下几乎不受影响？先看两种成像的物理差异。",
          "notes": "出处：图 1、图 5、附录表 C（第 12 页）：纯 RGB 为未微调 LLaVA-1.5-7B，纯红外为 DV-204K 微调（77.76% 恒定），融合为 DualVision。",
          "componentId": "s5-modality",
          "moduleId": "m5"
        },
        {
          "id": "s3-imaging",
          "title": "物理互补：红外捕捉热辐射不怕黑雾，RGB 保留色彩与文字",
          "goal": "可见光相机依赖反射光，遇黑遇雾即失效；长波红外记录物体自身热辐射，能穿透黑暗与浓雾，但缺少颜色与细粒度文字。",
          "summary": "RGB 强在外观语义，红外强在恶劣环境鲁棒性，二者天然互补",
          "interaction": "拖动“光照”与“雾度”滑块，对比两类相机能回答哪些问题",
          "next": "既然两张图互补，为什么不直接把红外图也拼进 MLLM 输入序列？",
          "notes": "出处：§1（第 1–2 页）与 §4.3（第 6 页）。作者同时指出，假设红外完全不受退化影响属于理想化前提。",
          "componentId": "s3-imaging",
          "moduleId": "m3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "二、双模态融合的计算困局",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "视觉编码开销：单张 336×336 图像就占 576 个视觉 token",
          "desc": "在网格上移动选块，切换 24×24 与 3×3 视图查看序列长度。",
          "componentId": "s1-tokens"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "平方爆炸：视觉 token 翻倍，Transformer 注意力计算量暴涨 4 倍",
          "desc": "点击 token 切换单图与双图拼接，直观对比 N² 与 4N² 开销。",
          "componentId": "s2-attention"
        },
        {
          "kind": "module",
          "id": "m6",
          "title": "基线方案两难：直接拼接太贵，逐元素相加又缺乏选择性",
          "desc": "切换四种融合方案，拖动文本长度 T 对比理论注意力开销。",
          "componentId": "s6-concat"
        }
      ],
      "scenes": [
        {
          "id": "s1-tokens",
          "title": "视觉编码开销：单张 336×336 图像就占 576 个视觉 token",
          "goal": "CLIP ViT-L/14 将 336×336 图像切成 24×24 = 576 个 patch token；如果把红外图直接拼接进来，视觉序列立刻翻倍到 1152。",
          "summary": "双图直接拼接会使视觉序列从 N=576 膨胀至 2N=1152",
          "interaction": "悬停或点击图块，切换 24×24 与 3×3 示意网格",
          "next": "序列长度翻倍在 Transformer 里绝不只是 2 倍成本，而是 4 倍。",
          "notes": "出处：式 (1)、式 (5)（第 3–4 页）与附录 D（CLIP ViT-L/14，patch 14×14，1024 维）。",
          "componentId": "s1-tokens",
          "moduleId": "m1"
        },
        {
          "id": "s2-attention",
          "title": "平方爆炸：视觉 token 翻倍，Transformer 注意力计算量暴涨 4 倍",
          "goal": "自注意力需要计算所有 token 对的两两交互，复杂度为 O(N²)：输入双图拼接成 2N 个 token，注意力开销立刻变成 O(4N²)。",
          "summary": "自注意力呈平方增长：2N 序列的注意力计算量是 N 序列的 4 倍",
          "interaction": "切换单图（N）与双图拼接（2N），点击单个 token 查看交互对数",
          "next": "如果不想拼接，直接把两张图特征相加行不行？对比四种常见融合路线。",
          "notes": "出处：第 4 页 Computational Efficiency：拼接产生 2N 个 token，自注意力复杂度 O((2N)²)=O(4N²)。",
          "componentId": "s2-attention",
          "moduleId": "m2"
        },
        {
          "id": "s6-concat",
          "title": "基线方案两难：直接拼接太贵，逐元素相加又缺乏选择性",
          "goal": "拼接让序列翻倍、算力吃紧；逐元素相加虽保持 N 个 token，却无法根据 RGB 退化程度动态挑选红外线索。",
          "summary": "拼接太贵、相加太死板，需要一种既不加长序列又能按需路由的融合机制",
          "interaction": "切换四种融合方案，拖动文本 token 数 T 观察相对计算比值",
          "next": "DualVision 的破局点很简单：利用空间对齐，只看局部邻域。",
          "notes": "出处：图 2(a)、第 4 页表 1（相对 7B/9.24 TFLOPs 基座，DualVision 仅增 +0.05B 参数与 +0.06 TFLOPs）、第 7 页 Baselines。相比 2N 拼接节省约 75% 注意力二次项。",
          "componentId": "s6-concat",
          "moduleId": "m6"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "三、多尺度局部跨模态融合",
      "modules": [
        {
          "kind": "module",
          "id": "m7",
          "title": "局部邻域约束：每个 RGB 图块只参考红外图同一位置周边",
          "desc": "在 RGB 图上移动选块，切换半径 r=1,2,3 对比邻域大小与全局注意力。",
          "componentId": "s7-neighborhood"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "局部交叉注意力算例：RGB 提查询，邻域红外按相关性加权回传",
          "desc": "点击 3×3 网格选查询块，切换 RGB 明暗与邻域范围实时计算权重。",
          "componentId": "s8-xattn"
        },
        {
          "kind": "module",
          "id": "m9",
          "title": "三层渐进扩张（r = 1 → 2 → 3）：先精准对齐，再吸纳上下文",
          "desc": "切换全局、固定 r=1 与多尺度三种设计，对照 13 种画质条件胜场。",
          "componentId": "s9-multiscale"
        }
      ],
      "scenes": [
        {
          "id": "s7-neighborhood",
          "title": "局部邻域约束：每个 RGB 图块只参考红外图同一位置周边",
          "goal": "两张图空间对齐后，每个 RGB token 只需在对应坐标半径 r 内的少数红外 token 里检索，既输出紧凑的 N 个融合 token，又引入空间归纳偏置。",
          "summary": "r = 1/2/3 时内部点仅关注 5/13/29 个红外邻域点，远少于全局 576 点",
          "interaction": "在左图移动或点击任意图块，切换半径 r 观察邻域覆盖范围",
          "next": "圈定邻域之后，RGB token 究竟如何按需提取这些红外特征？",
          "notes": "出处：式 (2)（第 3 页）与图 2(c)：欧氏距离 ≤ r 的红外邻域集合 N_r(u)，全局交叉注意力需 576×576 = 331,776 对。",
          "componentId": "s7-neighborhood",
          "moduleId": "m7"
        },
        {
          "id": "s8-xattn",
          "title": "局部交叉注意力算例：RGB 提查询，邻域红外按相关性加权回传",
          "goal": "RGB token 作为 Query，邻域红外 token 作为 Key/Value，经 softmax 加权求和后以残差加回 RGB，实现内容自适应的跨模态补充。",
          "summary": "q·k 计算注意力权重，加权汇总邻域红外特征 v 并残差回注 RGB",
          "interaction": "点击 3×3 格子选择查询位置，切换 RGB 明暗度与邻域半径",
          "next": "半径 r 固定为 1 够用吗？作者设计了三层逐级扩张的邻域结构。",
          "notes": "出处：式 (3)（第 4 页）：z̃_u = z_u^RGB + softmax(q_u K_uᵀ/√d_k) V_u W_O。3×3 标量算例用于直观呈现权重计算机制。",
          "componentId": "s8-xattn",
          "moduleId": "m8"
        },
        {
          "id": "s9-multiscale",
          "title": "三层渐进扩张（r = 1 → 2 → 3）：先精准对齐，再吸纳上下文",
          "goal": "堆叠 3 个局部交叉注意力块，半径依次从 1 扩到 2、3：浅层抓精确点对点对应，深层补全大范围语义上下文。",
          "summary": "多尺度设计在 13 种条件中赢 8 种（含 1 并列），重度退化与浓雾下优势突出",
          "interaction": "切换三种注意力架构与退化类型，对照附录表 A 实测曲线",
          "next": "轻量融合模块搭好了，怎么在训练阶段教会模型在 RGB 失效时主动信赖红外？",
          "notes": "出处：式 (4)（第 4 页）与附录表 A（第 12 页）：多尺度在 12 种退化条件中 8 种最优；干净原图上固定 r=1（88.58%）略高于多尺度（88.38%）。",
          "componentId": "s9-multiscale",
          "moduleId": "m9"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "四、退化感知训练与 DV-204K",
      "modules": [
        {
          "kind": "module",
          "id": "m10",
          "title": "退化感知训练：训练时以 25% 概率主动劣化 RGB 图像",
          "desc": "切换 p_d=0.25 与不退化，重新抽样并对照附录表 B 收益。",
          "componentId": "s10-training"
        },
        {
          "kind": "module",
          "id": "m11",
          "title": "模态均衡问答（DV-204K）：RGB 与红外专属问题各占一半",
          "desc": "切换查看 RGB 与红外证据，或将 RGB 调暗模拟模态退化。",
          "componentId": "s11-modality-qa"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "智能体自动标注管线：9 轮对比精修补齐 2.5 万张红外描述",
          "desc": "切换第 1 轮 / 第 2 轮 / 第 9 轮 / 汇总，观察低分反例如何引导精修。",
          "componentId": "s12-agentic"
        }
      ],
      "scenes": [
        {
          "id": "s10-training",
          "title": "退化感知训练：训练时以 25% 概率主动劣化 RGB 图像",
          "goal": "如果训练图全都很清晰，模型就会偷懒只看 RGB；以 p_d = 0.25 随机施加模糊、暗光或雾，倒逼融合层学会动态借力红外。",
          "summary": "开启 p_d = 0.25 退化增强后，13 种测试条件全线涨点，重度模糊提升 +6.47",
          "interaction": "切换 p_d 开关并点击“再抽一批”，查看表 B 全条件收益",
          "next": "除了把图弄暗，训练题目本身也要避免让模型只靠单模态蒙混过关。",
          "notes": "出处：第 4 页 Data Augmentation、第 7 页 Training Details（8×A100 训练约 1 小时，仅训 LoRA、投影层与融合模块）、附录表 B（重度模糊 76.10→82.57，+6.47）。",
          "componentId": "s10-training",
          "moduleId": "m10"
        },
        {
          "id": "s11-modality-qa",
          "title": "模态均衡问答（DV-204K）：RGB 与红外专属问题各占一半",
          "goal": "DV-204K 汇总约 2.5 万对对齐图（HDRT + LLVIP）与 20.4 万条问答：外观颜色类问题靠 RGB，人数布局类问题靠红外，各占 50%。",
          "summary": "204K 指令问答严格平衡 RGB 与红外证据，防止模型偏科单一模态",
          "interaction": "在题目间切换并分别查看 RGB / 红外图，勾选“调暗 RGB”观察差异",
          "next": "红外领域原本几乎没有现成图文问答数据，这 20 万条标注是怎么造出来的？",
          "notes": "出处：§4.1–4.2（第 5–6 页）与图 3：HDRT 约 9.5K 对 + LLVIP 约 15K 对，平均每张 8.1 条问答。",
          "componentId": "s11-modality-qa",
          "moduleId": "m11"
        },
        {
          "id": "s12-agentic",
          "title": "智能体自动标注管线：9 轮对比精修补齐 2.5 万张红外描述",
          "goal": "用 Claude Sonnet 生成候选描述，经 IR LanguageBind 打分，把低分候选留作显式反例迭代精修 9 轮，最后由 Claude Opus 汇总改写问答。",
          "summary": "候选生成 → 反例对比 9 轮精修 → 强模型汇总，自动产出高质量红外描述",
          "interaction": "依次点击第 1 轮、第 2 轮、第 N 轮与汇总，看分数与描述质量爬升",
          "next": "融合模块和 20 万条数据齐备，放到 13 种退化基准上实战成绩如何？",
          "notes": "出处：§4.1、附录 C.1、图 C（第 13 页）与表 2（1700 对人工/LLM 评审中准确度“很好+好”占 86.7%）。",
          "componentId": "s12-agentic",
          "moduleId": "m12"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "五、DV-500 评测、边界与复盘",
      "modules": [
        {
          "kind": "module",
          "id": "m13",
          "title": "DV-500 评测集：500 道跨模态是非题 × 13 种画质退化矩阵",
          "desc": "点击图 4 退化样张中的任意一格，对照该条件下的实测分数。",
          "componentId": "s13-dv500"
        },
        {
          "kind": "module",
          "id": "m14b",
          "title": "主实验成绩：仅用一半视觉 token，在 13 种条件中拿下 11 项第一",
          "desc": "切换退化类型，点击任意基线模型对比跌幅与抗退化优势。",
          "componentId": "s15-main"
        },
        {
          "kind": "module",
          "id": "m15",
          "title": "消融验证：单模态与简单相加/拼接融合均明显落后",
          "desc": "切换模态消融（表 C）与融合方式消融（表 D），对比各退化曲线。",
          "componentId": "s16-ablation"
        },
        {
          "kind": "module",
          "id": "m16",
          "title": "方法边界：局部邻域强依赖 RGB 与红外的空间严格对齐",
          "desc": "拖动半透明红外图层制造像素错位，观察局部邻域的容忍极限。",
          "componentId": "s17-limits"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "全篇复盘：六环证据链与两题随堂直觉自测",
          "desc": "点击六环证据链回顾全文，或切换到随堂自测检验理解。",
          "componentId": "s14-chain"
        }
      ],
      "scenes": [
        {
          "id": "s13-dv500",
          "title": "DV-500 评测集：500 道跨模态是非题 × 13 种画质退化矩阵",
          "goal": "固定红外图，对 RGB 施加暗光、模糊、雾三类各四级退化，加上原图构成 13 种条件；纯文本盲猜仅 48.8%，确保题目无捷径。",
          "summary": "500 对 HDRT 图像 × 13 种画质条件，系统检验双模态抗退化能力",
          "interaction": "点击图 4 退化网格中的任意一格，查看对应参数与得分对比",
          "next": "把开源与闭源主流 MLLM 拉到 DV-500 上同场竞技，差距有多大？",
          "notes": "出处：§4.3、图 4（第 6 页）、§5.2（纯文本 LLaVA-1.5 得 48.8%）、表 3（第 8 页）。",
          "componentId": "s13-dv500",
          "moduleId": "m13"
        },
        {
          "id": "s15-main",
          "title": "主实验成绩：仅用一半视觉 token，在 13 种条件中拿下 11 项第一",
          "goal": "所有基线都喂入了 2N 个双图拼接 token，而 DualVision 只用 N 个融合 token，却在 13 列中 11 列夺冠，重度退化跌幅远小于对手。",
          "summary": "11/13 条件第一；多数基线重度退化暴跌 15–30 点，DualVision 跌幅仅个位数",
          "interaction": "切换暗光/模糊/浓雾，点击右侧任意模型对比完整退化曲线",
          "next": "把 DualVision 的模态和融合模块逐一拆开，验证每一块设计的真实贡献。",
          "notes": "出处：表 3（第 8 页）与图 7 定性案例（暗光垃圾桶颜色识别）。原图列最高为 Qwen2.5-VL（90.2），轻度暗光最高为 Qwen2-VL（89.6）。",
          "componentId": "s15-main",
          "moduleId": "m14b"
        },
        {
          "id": "s16-ablation",
          "title": "消融验证：单模态与简单相加/拼接融合均明显落后",
          "goal": "同底座、同数据、同退化训练下，局部多尺度交叉注意力在 11/13 种条件中击败逐元素相加、自适应加权相加和 2N 交错拼接。",
          "summary": "单模态明显落败；四种融合方式同条件对比，DualVision 赢 11/13",
          "interaction": "切换“模态对比 / 融合方式对比”与退化类型，查看曲线细节",
          "next": "亮眼结果背后，这套局部邻域设计有哪些必须满足的前提与局限？",
          "notes": "出处：附录表 C、表 D（第 12 页）与正文图 5、图 6（第 7 页）。",
          "componentId": "s16-ablation",
          "moduleId": "m15"
        },
        {
          "id": "s17-limits",
          "title": "方法边界：局部邻域强依赖 RGB 与红外的空间严格对齐",
          "goal": "如果双相机未标定导致画面偏移超过邻域半径 r（最大 3 格），局部交叉注意力就会看错位置；此外当前退化均为合成且未测红外受损。",
          "summary": "局部邻域仅容忍数格错位；合成退化、理想红外假设与 LLM 标注是主要边界",
          "interaction": "拖动左侧半透明红外图层（或按方向键），测试空间错位对邻域覆盖的影响",
          "next": "最后用六环证据链收束全篇，并做两题随堂直觉自测。",
          "notes": "出处：式 (2) 与脚注 1（第 3 页）、§6 未来工作（第 8 页：容忍错位融合与真实退化场景评测）、§4.3（第 6 页）。",
          "componentId": "s17-limits",
          "moduleId": "m16"
        },
        {
          "id": "s14-chain",
          "title": "全篇复盘：六环证据链与两题随堂直觉自测",
          "goal": "串联现象、假设、支持实验、局部融合与全面验证六大环节；右侧可切换到“随堂自测”快速检验核心理解。",
          "summary": "六环完整论证链 + 两题直觉自测",
          "interaction": "点击左侧六环证据链，或切换到“随堂自测”答题",
          "next": "",
          "notes": "出处汇总：现象（表 3）、假设（§1/§4.3）、支持实验（表 C/图 5）、方法（§3–4）、消融（表 A/B/D）、主结果（表 3）。",
          "componentId": "s14-chain",
          "moduleId": "m14"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "s0-conclusion": "./thumbnails/s0-conclusion.jpg",
    "s1-tokens": "./thumbnails/s1-tokens.jpg",
    "s2-attention": "./thumbnails/s2-attention.jpg",
    "s3-imaging": "./thumbnails/s3-imaging.jpg",
    "s4-quiz": "./thumbnails/s4-quiz.jpg",
    "s5-modality": "./thumbnails/s5-modality.jpg",
    "s6-concat": "./thumbnails/s6-concat.jpg",
    "s7-neighborhood": "./thumbnails/s7-neighborhood.jpg",
    "s8-xattn": "./thumbnails/s8-xattn.jpg",
    "s9-multiscale": "./thumbnails/s9-multiscale.jpg",
    "s10-training": "./thumbnails/s10-training.jpg",
    "s11-modality-qa": "./thumbnails/s11-modality-qa.jpg",
    "s12-agentic": "./thumbnails/s12-agentic.jpg",
    "s13-dv500": "./thumbnails/s13-dv500.jpg",
    "s14-chain": "./thumbnails/s14-chain.jpg",
    "s15-main": "./thumbnails/s15-main.jpg",
    "s16-ablation": "./thumbnails/s16-ablation.jpg",
    "s17-limits": "./thumbnails/s17-limits.jpg",
    "s18-audit": "./thumbnails/s18-audit.jpg",
    "s19-qa": "./thumbnails/s19-qa.jpg"
  }
};
