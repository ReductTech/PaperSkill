import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "DUALVISION: RGB-Infrared Multimodal Large Language Models for Robust Visual Reasoning",
    "titleZh": "DualVision：面向稳健视觉推理的 RGB–红外多模态大语言模型",
    "venue": "arXiv 2604.18829 · CVPR Findings 2026 · UW–Madison / Amazon / Northeastern",
    "authors": "Abrar Majeedi, Zhiyuan Ruan, Ziyi Zhao, Hongcheng Wang, Jianglin Lu, Yin Li",
    "affiliation": "University of Wisconsin–Madison; Amazon; Northeastern University",
    "domain": "多模态大模型 · 红外–可见光融合 · 稳健性",
    "coreProblem": "只用 RGB 的多模态大模型遇到暗光、雾、模糊就看不清，红外却不怕这些。",
    "coreInsight": "DualVision 让普通照片的每个图块只参考红外图中同一位置附近的信息，模型在暗光、雾和模糊下更可靠，词元数量也不增加。",
    "keywords": [
      "红外热成像",
      "局部交叉注意力",
      "多尺度邻域",
      "视觉词元数",
      "DV-204K",
      "DV-500",
      "退化感知训练"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "只用 RGB 的 MLLM",
      "desc": "天色渐暗，只看可见光照片。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "DualVision：RGB + 红外",
      "desc": "同一张变暗的照片，再加一张热像。",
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
          "id": "m4",
          "title": "先自己试试：在暗光、雾和模糊的照片上回答问题",
          "desc": "选退化与强度 → 只看 RGB 答题 → 打开红外再答 → 揭晓",
          "componentId": "s4-quiz"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "照片越暗、雾越浓，只看普通照片的模型准确率越低",
          "desc": "点“暗光 / 模糊 / 雾”，拖动强度滑块",
          "componentId": "s5-modality"
        }
      ],
      "scenes": [
        {
          "id": "s4-quiz",
          "title": "先自己试试：在暗光、雾和模糊的照片上回答问题",
          "goal": "先只看普通彩色照片（RGB）答四道题，再打开同一场景的红外图像重答一遍，比较两次的结果。",
          "summary": "红外补回了“有没有人”，补不了颜色；论文在 DV-500 上的对应结果见表 C",
          "interaction": "选退化与强度 → 只看 RGB 答题 → 打开红外再答 → 揭晓",
          "next": "看完自己的答题结果，再看模型在 500 道题上的表现。",
          "notes": "图像：论文图 1（第 1 页）的可见光与红外照片；退化按附录 C.2（第 13 页）的参数在浏览器里重做（教学重放，模糊半径按 640 像素宽换算）。\n四道题由本教程根据图 1 的画面编写，不是 DV-500 的题目，也不是任何模型的输出：人和坐着的两个人在红外图里可见；伞的颜色和天空的颜色只有 RGB 能判断（图中为阴天）。\n揭晓后显示的准确率取自附录表 C（第 12 页），是 DV-500 上 500 道题的平均，与读者这四题的得分不可直接比较。",
          "componentId": "s4-quiz",
          "moduleId": "m4"
        },
        {
          "id": "s5-modality",
          "title": "照片越暗、雾越浓，只看普通照片的模型准确率越低",
          "goal": "在同一套 500 道题上，只看普通照片的模型随画质变差一路掉分；同时看红外图像的模型稳定得多。",
          "summary": "只用 RGB 随退化明显下降；只用红外一直是 77.76%；两者结合在最重退化下仍有八成以上",
          "interaction": "点“暗光 / 模糊 / 雾”，拖动强度滑块",
          "next": "红外为什么能补上？它拍到的东西和可见光不一样。",
          "notes": "图像：论文图 1（第 1 页）的可见光与红外照片。左侧退化按附录 C.2（第 13 页）的参数在浏览器里重做：亮度 ×{1, 0.45, 0.3, 0.2, 0.1}，高斯模糊半径 {0, 5, 10, 15, 20}，浅灰雾层 {0, 0.7, 0.85, 0.92, 0.97}。论文没写模糊半径对应的原图分辨率，这里按 640 像素宽等比换算，属教学重放。\n数字：附录表 C（第 12 页），DV-500 是非题准确率，越高越好。只用 RGB = 未微调的 LLaVA-1.5-7B；只用红外 = 只用红外图在 DV-204K 上微调，表中只有一个值 77.76（没有 RGB 可退化），图 5 把它画成水平线；RGB + 红外 = DualVision。这些是 500 道题的平均，不是这张照片的结果。\n边界：这张教堂照片来自图 1，不是 DV-500 的评测图。",
          "componentId": "s5-modality",
          "moduleId": "m5"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "背景：红外图像",
      "modules": [
        {
          "kind": "module",
          "id": "m3",
          "title": "红外相机拍的是热量，黑暗中也能看清人",
          "desc": "拖动“光照”和“雾”两个滑块",
          "componentId": "s3-imaging"
        }
      ],
      "scenes": [
        {
          "id": "s3-imaging",
          "title": "红外相机拍的是热量，黑暗中也能看清人",
          "goal": "普通相机靠物体反射的光，天一黑就看不清；红外相机记录物体自身发出的热量，但看不出颜色和文字。",
          "summary": "黑暗和雾挡住的是反射的可见光；人体自己发热，热像仪照样拍得到，但拍不出颜色和字",
          "interaction": "拖动“光照”和“雾”两个滑块",
          "next": "既然两张图互补，最省事的办法是把红外也直接喂给模型。先看模型是怎样读一张图的。",
          "notes": "依据：第 4.3 节（第 6 页）：长波红外传感器测量物体发出的热辐射，黑暗不改变热辐射，光学模糊主要影响可见光光路，雾对短波长的散射远强于长波红外；论文同时承认这是理想化的红外稳健性假设。第 1 节（第 1–2 页）：红外缺少 RGB 的细粒度外观与语义；MLLM 多用光照良好的网络 RGB 数据训练；第 4.1 节（第 4 页）：红外缺少大规模描述和问答资源。\n本页的街景、光线、能否作答的阈值都是示意规则（可见度 = 光照 ×（1 − 0.9 × 雾），大于 0.35 能认人和颜色，大于 0.5 能读字），不是测量。长波红外约 8–14 μm 是通用物理常识，论文未给出波段。\n图中的双相机支架只是示意 RGB 与红外两个传感器拍摄同一场景，论文数据（HDRT、LLVIP）为对齐的红外–RGB 图对。",
          "componentId": "s3-imaging",
          "moduleId": "m3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "分析：直接加图的代价",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "模型读图时，先把一张图切成 576 个小块",
          "desc": "移动或拖动选块（方向键也可），切换 24×24 与 3×3",
          "componentId": "s1-tokens"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "图块数量翻倍，模型的计算量会变成原来的 4 倍",
          "desc": "点词元，切换一张图 / 两张图",
          "componentId": "s2-attention"
        },
        {
          "kind": "module",
          "id": "m6",
          "title": "直接拼接计算量太大，直接相加又挑不准",
          "desc": "点选四种融合方案，拖动“文字词元 T”",
          "componentId": "s6-concat"
        }
      ],
      "scenes": [
        {
          "id": "s1-tokens",
          "title": "模型读图时，先把一张图切成 576 个小块",
          "goal": "每块变成一个词元（token），排成一行交给语言模型。再加一张红外图，词元数就会翻倍。",
          "summary": "336×336 的图按 14×14 切成 576 块，每块编码成 1024 个数，这串数就是一个词元",
          "interaction": "移动或拖动选块（方向键也可），切换 24×24 与 3×3",
          "next": "再加一张红外图，词元就翻倍了，这意味着什么？",
          "notes": "依据：式 (1)（第 3 页）；附录 D（第 13 页）：CLIP ViT-L/14，336×336，patch 14×14，576 个词元，每个 1024 维。文字词元与融合词元拼接：式 (5)（第 4 页）。\n3×3 网格是本教程后面算例用的极简例子（N = 9），不是论文设置；此时一块对应 112×112 像素。图片为论文图 1，按编码器输入缩放成正方形。序列示例里的问题“画面里有人吗”是教学示例；论文图 1 的问题是 “Are any people visible?”，真实文字切分方式论文未给出。",
          "componentId": "s1-tokens",
          "moduleId": "m1"
        },
        {
          "id": "s2-attention",
          "title": "图块数量翻倍，模型的计算量会变成原来的 4 倍",
          "goal": "模型要把每个词元和其他所有词元都比较一次，所以计算量随词元数量的平方增长。",
          "summary": "N 个词元要比 N×N 次；2N 个词元要比 4N² 次",
          "interaction": "点词元，切换一张图 / 两张图",
          "next": "几种现成的融合办法，各自付出什么代价？",
          "notes": "依据：第 4 页 Computational Efficiency：Transformer 的代价随序列长度平方增长，拼接得 2N 个词元，代价 O((2N)²) = O(4N²)。\n表中次数按 N² 直接算，只算图像词元，不含文字词元；3×3 的 9、18 是本教程的极简例子。",
          "componentId": "s2-attention",
          "moduleId": "m2"
        },
        {
          "id": "s6-concat",
          "title": "直接拼接计算量太大，直接相加又挑不准",
          "goal": "作者比较了几种现成的融合方法：拼接让词元数翻倍，相加虽然不增加词元，却不能按内容选择要用的红外信息。",
          "summary": "拼接把 576 个红外词元直接塞给 LLM；相加类方案不加长序列但不挑选；DualVision 两者兼顾",
          "interaction": "点选四种融合方案，拖动“文字词元 T”",
          "next": "有没有办法既不变长，又能按需取用红外信息？",
          "notes": "依据：图 2(a)（第 3 页）与附录 D（第 13 页）：RGB 和红外图都缩放到 336×336，用冻结的 CLIP ViT-L/14 编码，14×14 的 patch 得到 576 个 1024 维词元；融合后经线性投影 P 与文字词元拼接，LLM 冻结，只训练 LoRA、P 和融合模块。第 7 页“Baselines”：对比的融合方式是逐词元相加、自适应加权相加（相加前对词元施加可学习权重）和拼接（交错排列词元）。\n计算：第 4 页“Computational Efficiency”：拼接得到 2N 个词元，注意力代价 O((2N)²) = O(4N²)，DualVision 保持 N 个，降为 O(N²)，即 4 倍；图 1 说“约 75%”。本页用 (N+T)² 与 (2N+T)² 之比演示，T 为文字词元数；只计 LLM 注意力的二次项，不含线性层，是理论比值。论文没有报告拼接方案的实测 TFLOPs。\n表 1（第 4 页）：相对约 7B、9.24 TFLOPs 的基础模型，DualVision 增加 0.05B 参数（+0.7%）、0.06 TFLOPs（+0.6%）。注意正文说“substantially reducing TFLOPs”，但表 1 比较的是基础模型，数值是增加，见 EVIDENCE.md。\n各方案的准确率比较见本教程“消融（表 C、D）”页（论文附录表 D）。",
          "componentId": "s6-concat",
          "moduleId": "m6"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "解决：只参考附近",
      "modules": [
        {
          "kind": "module",
          "id": "m7",
          "title": "每个图块只参考红外图中同一位置附近",
          "desc": "在左侧 RGB 图上悬停或拖动（也可用方向键），切换半径",
          "componentId": "s7-neighborhood"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "用 3×3 的小例子，算一遍怎样取红外信息",
          "desc": "点一格选查询位置，切换 RGB 明暗与邻域范围",
          "componentId": "s8-xattn"
        }
      ],
      "scenes": [
        {
          "id": "s7-neighborhood",
          "title": "每个图块只参考红外图中同一位置附近",
          "goal": "两张图事先对齐，所以普通照片里的一块，只需要去红外图里同一位置周围找信息，词元数不会增加。",
          "summary": "半径 r = 1、2、3 时，内部词元分别只看 5、13、29 个红外词元；边缘处更少",
          "interaction": "在左侧 RGB 图上悬停或拖动（也可用方向键），切换半径",
          "next": "选定邻域之后，具体怎样从这些红外词元里取信息？",
          "notes": "依据：公式 (2)（第 3 页）：N_r(u) 是与 RGB 词元 u 的坐标（经 φ 映射到红外网格）欧氏距离不超过 r 的红外词元集合；图 2(c) 画了 r = 1、2 的邻域。网格大小 24×24 由附录 D（336/14）得到。页面上的计数由公式直接计算，含边缘截断；全局交叉注意力 = 576 × 576 = 331,776 对。\n图像：图 2(a)（第 3 页）的 RGB 与红外输入，缩放成编码器的 336×336 正方形输入。\n说明：页面上的圆圈只标出邻域 N_r(u) 的范围；真实模块按式 (3) 对邻域内的红外词元做加权求和。脚注 1：共用编码器时两网格天然对齐，分开编码则需插值对齐。",
          "componentId": "s7-neighborhood",
          "moduleId": "m7"
        },
        {
          "id": "s8-xattn",
          "title": "用 3×3 的小例子，算一遍怎样取红外信息",
          "goal": "普通照片的图块提出“问题”，附近的红外图块提供“答案”；越相关的红外图块，占的权重越大。",
          "summary": "q 与 k 相乘得分数，softmax 变成权重，对 v 加权求和得 o，再加回 RGB 词元",
          "interaction": "点一格选查询位置，切换 RGB 明暗与邻域范围",
          "next": "邻域该多大？论文没有只用一个半径。",
          "notes": "依据：式 (3)（第 4 页）：q_u = z_u^RGB W_Q，K_u = Z^IR_{N_r(u)} W_K，V_u = Z^IR_{N_r(u)} W_V；α_u = softmax(q_u K_uᵀ / √d_k)，o_u = α_u V_u，z̃_u = z_u^RGB + o_u W_O。\n算例数字是本教程设定的，不是论文数据：每个词元只有 1 个数，省略投影矩阵 W，k、v 都取红外读数，d_k = 1，q 明亮时 2、很暗时 0.2。真实模块是学到的 1024 维投影。\n可核对的数学性质：q 接近 0 时 softmax 的输入都接近 0，权重趋于均匀，o 趋于邻域平均。真实 CLIP 特征在暗图上不会恰好为 0。\n比较次数：3×3 上 r = 1 共 33 次（角 3、边 4、中心 5），全图 81 次。",
          "componentId": "s8-xattn",
          "moduleId": "m8"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "解决：参考范围",
      "modules": [
        {
          "kind": "module",
          "id": "m9",
          "title": "三层依次扩大参考范围，既看得准又看得全",
          "desc": "切换三种注意力设计和退化类型",
          "componentId": "s9-multiscale"
        }
      ],
      "scenes": [
        {
          "id": "s9-multiscale",
          "title": "三层依次扩大参考范围，既看得准又看得全",
          "goal": "第一层只看紧挨着的位置（半径 1），后两层把范围扩大到半径 2 和 3。作者比较了三种设置，这种逐层扩大的做法在多数条件下最好。",
          "summary": "多尺度在 13 种条件中赢 8 种（含 1 个并列），优势集中在雾和重度退化；干净图上固定 r = 1 略好",
          "interaction": "切换三种注意力设计和退化类型",
          "next": "结构定好了，还要教模型什么时候该依赖红外。",
          "notes": "依据：公式 (4)（第 4 页）：每个块先 LayerNorm 再做局部交叉注意力并残差相加，然后过 FFN；Z^(0) = Z^RGB，键和值始终取原始 Z^IR；实践中 3 个块，r ∈ [1, 2, 3]。左侧每块的“对数”= 576 个词元的邻域大小之和，由公式 (2) 计算。\n结果：附录表 A（第 12 页），DV-500 准确率 %，三种设计都用 3 个块。胜场：全局 1、固定 r = 1 为 5、多尺度 8（并列都算，暗光·高时全局与多尺度并列 87.58）。附录 A 原文：多尺度在 12 种退化条件中 8 种最好；干净图上 r = 1 为 88.58%，略高于 88.38%。\n解读边界：作者把多尺度解释为“细尺度精确对应、粗尺度看上下文”；本页的逐块邻域图是公式的直接画法，不代表学到的权重分布。",
          "componentId": "s9-multiscale",
          "moduleId": "m9"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "解决：训练方法",
      "modules": [
        {
          "kind": "module",
          "id": "m10",
          "title": "训练时故意把四分之一的照片变暗、加雾或变模糊",
          "desc": "切换 p_d，点“再抽一批”",
          "componentId": "s10-training"
        },
        {
          "kind": "module",
          "id": "m11",
          "title": "每道训练题都注明了答案要从哪种图像中找",
          "desc": "点“看 RGB”或“看红外”，再点“下一题”；勾选“把 RGB 调到最暗”",
          "componentId": "s11-modality-qa"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "红外图没有现成描述，让大模型生成再挑选",
          "desc": "点“第 1 轮 / 第 2 轮 / 第 N 轮 / 汇总”",
          "componentId": "s12-agentic"
        }
      ],
      "scenes": [
        {
          "id": "s10-training",
          "title": "训练时故意把四分之一的照片变暗、加雾或变模糊",
          "goal": "作者在训练时以 25% 的概率随机降低普通照片的画质，让模型学会在照片不可靠时多依靠红外图像。",
          "summary": "按论文规则抽一批 16 张，平均 4 张被退化；去掉这一步，13 种条件全部变差，最重模糊差 6.47 点",
          "interaction": "切换 p_d，点“再抽一批”",
          "next": "光弄坏图还不够，题目本身也得需要红外才能答。",
          "notes": "依据：第 4 页“Data Augmentation”：以概率 p_d = 0.25 从 {模糊, 暗光, 雾} 中选一种、从 4 个强度中选一级施加到 RGB 图上。第 7 页“Training Details”：DV-204K 上训练 2 个 epoch，8 张 A100（80GB），每卡 batch 16，融合模块学习率 1e-4、P 为 1e-5，线性预热加余弦退火，约 1 小时。附录 D：视觉编码器与 LLM 冻结，只更新 LoRA、P 和融合权重。\n左侧 16 张图是按这条规则用固定随机种子做的抽样重放；论文没说类型与强度是否均匀抽取，这里按均匀处理。表 B（第 12 页）只比较了 p_d = 0.25 与不使用，没有其他概率的结果，所以页面只提供这两档。最重模糊 82.57 vs 76.10（+6.47），最重暗光与最重雾各 +4.81。",
          "componentId": "s10-training",
          "moduleId": "m10"
        },
        {
          "id": "s11-modality-qa",
          "title": "每道训练题都注明了答案要从哪种图像中找",
          "goal": "训练数据 DV-204K 中，有的题只能看普通照片回答，有的题只能看红外图像回答，两类各占一半。",
          "summary": "颜色、口罩等外观看 RGB；有没有人、人数、布局、室内外看红外；DV-204K 两类各占一半",
          "interaction": "点“看 RGB”或“看红外”，再点“下一题”；勾选“把 RGB 调到最暗”",
          "next": "红外图几乎没有现成的文字描述，这些题从哪来？",
          "notes": "依据：第 4.1 节“From Captions to QA Pairs”（第 6 页）：每条描述用 Sonnet 3.5 v2 改写成 2–4 个问答，并标注提供关键证据的模态；RGB 问题针对外观（如车的颜色），红外问题针对数量或粗略布局（如有几个人）。第 4.2 节：DV-204K 由约 9.5K 对 HDRT（另留 500 对测试）和约 15K 对 LLVIP 组成，约 25K 对、约 204K 条问答、平均每张 8.1 条，RGB 与红外问题各占一半。\n第 1–6 题与答案取自图 3（第 5 页）；论文没有逐题标出模态，本页按问题出自 RGB 描述还是红外描述归类（推断）。第 7、8 题是第 4.1 节举的例子，没有对应图片和答案。\n“把 RGB 调到最暗”只是示意 RGB 证据丢失，不是论文实验。",
          "componentId": "s11-modality-qa",
          "moduleId": "m11"
        },
        {
          "id": "s12-agentic",
          "title": "红外图没有现成描述，让大模型生成再挑选",
          "goal": "大语言模型看着红外图像提出几种描述，另一个模型给每种描述打分，留下得分高的，再进入下一轮修改。",
          "summary": "高分候选继续细化，低分候选当作反例保留；9 轮后由更强的 LLM 汇总成描述，再改写成问答",
          "interaction": "点“第 1 轮 / 第 2 轮 / 第 N 轮 / 汇总”",
          "next": "训练完了，怎么检验模型真的学会了？",
          "notes": "依据：第 4.1 节（第 5 页）：三阶段——候选生成（Claude Sonnet 3.5 v2）、对比精修（IR LanguageBind 打相似度分，共 9 轮）、最终选择（正文写 Claude Opus，附录 C.1 写 Claude Opus 4）。附录 C.1：低分候选不丢弃，作为显式反例一起放进上下文。共为 LLVIP 与 HDRT 中约 2.5 万张红外图生成描述。\n分数与最终描述逐字取自图 C（第 13 页）；图 C 中的红外图与图 2(a) 的红外输入是同一张。右侧“下一轮的上下文”是按附录描述画的示意，只列出了图中展示的三轮。\n表 2（第 5 页）：在约 1700 对上，用 RGB 参考描述、由另一个 Sonnet 实例评审。准确性：很好 873（51.1%）、好 609（35.6%）、一般 164（9.6%）、差 64（3.7%）；细节：2（0.1%）、807（47.2%）、807（47.2%）、94（5.5%）。",
          "componentId": "s12-agentic",
          "moduleId": "m12"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "检验：效果",
      "modules": [
        {
          "kind": "module",
          "id": "m13",
          "title": "作者设计了 500 道题，在 13 种画质条件下测试模型",
          "desc": "点图 4 样张中的任意一格",
          "componentId": "s13-dv500"
        },
        {
          "kind": "module",
          "id": "m15",
          "title": "去掉红外图，或换成别的融合方式，准确率都会下降",
          "desc": "切换“模态 / 融合方式”和退化类型",
          "componentId": "s16-ablation"
        }
      ],
      "scenes": [
        {
          "id": "s13-dv500",
          "title": "作者设计了 500 道题，在 13 种画质条件下测试模型",
          "goal": "DV-500 测试的是：普通照片在不同程度的暗光、模糊和雾中变差时，模型还能不能答对。",
          "summary": "红外不变，RGB 依次加 3 类 × 4 级退化，加上原图共 13 种条件；只给文字 48.8%，说明题目平衡",
          "interaction": "点图 4 样张中的任意一格",
          "next": "各个模型考得怎样？",
          "notes": "依据：第 4.3 节（第 6 页）：DV-500 有 500 对 HDRT 图和 500 个问答，每题都需要两种模态的信息；开放式问题改写成是非题，按完全匹配算准确率；只对 RGB 施加暗光、模糊、雾三类退化，各 4 级，加干净条件共 13 类。附录 C.2（第 13 页）给出参数。第 5.2 节：只给文字的 LLaVA-1.5 得 48.8%。\n样张：图 4（第 6 页）原图切片。右侧准确率来自表 3（第 8 页）；“未微调中最高”在 7 个未微调模型中按当前条件计算。",
          "componentId": "s13-dv500",
          "moduleId": "m13"
        },
        {
          "id": "s15-main",
          "title": "13 种画质条件中，DualVision 有 11 种最高",
          "goal": "参加比较的模型都同时拿到了普通照片和红外图像，只有 DualVision 没有增加词元数量。",
          "summary": "DualVision 在 13 列中 11 列最高；干净图上 Qwen 系列略好，但重度退化时基线下降远多于它",
          "interaction": "切换退化类型，点模型名查看它的下降幅度",
          "next": "提升来自哪个部分？把 DualVision 拆开看。",
          "notes": "依据：表 3（第 8 页），DV-500 准确率 %，越高越好；所有基线以 336×336 的 RGB 和红外图输入（2N 个视觉词元），DualVision 为 N。第 5.2 节：多数基线在退化下下降 15–20 个百分点；页面上的下降幅度按表 3 逐模型计算（原图减最高强度），从 7 点到 30 多点不等。\n注意：原图列最高的是 Qwen2.5-VL（90.2）；暗光·低最高的是 Qwen2-VL（89.6），论文表中加粗的是 Qwen2.5-VL 的 89.4，疑为排版疏漏。LLaVA 1.5（微调）等同于用 2N 个交错词元在 DV-204K 上微调的拼接方案。\n图 7（第 8 页）：RGB 变暗后，微调 LLaVA-1.5 把绿色垃圾桶答成蓝色，DualVision 答对；这是定性例子。",
          "componentId": "s15-main"
        },
        {
          "id": "s16-ablation",
          "title": "去掉红外图，或换成别的融合方式，准确率都会下降",
          "goal": "把 DualVision 拆开比较：只用一种图像，或把融合方式换成相加、拼接，结果都不如完整的方法。",
          "summary": "单模态都明显更差；四种融合方式在相同训练下比较，DualVision 赢 11/13 种条件",
          "interaction": "切换“模态 / 融合方式”和退化类型",
          "next": "这些结论在什么前提下成立？",
          "notes": "依据：附录表 C、表 D（第 12 页），对应正文图 5、图 6（第 7 页），DV-500 准确率 %。表 C：只用 RGB = 未微调 LLaVA-1.5-7B；只用红外 = 只用红外图在 DV-204K 上微调，只有一个值 77.76；第 5.1 节称红外单模态准确率最低且不随退化变化。表 D：四种方式共用 LLaVA-1.5-7B 和冻结 CLIP 编码器，相同数据、超参数和退化感知训练；拼接等同于微调的 LLaVA-1.5。DualVision 赢 11/13，相加赢 1、自适应赢 2（模糊·低三者并列 84.97 vs 84.77 不算 DualVision 赢；模糊·高自适应 82.77 更高）。\n纵轴不是从 0 开始（点图），切换模态与融合方式时刻度不同，请看刻度数字。",
          "componentId": "s16-ablation",
          "moduleId": "m15"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "前提与总结",
      "modules": [
        {
          "kind": "module",
          "id": "m16",
          "title": "这个方法要求红外图和普通照片的每个位置严格对齐",
          "desc": "拖动半透明红外照片（或用方向键）",
          "componentId": "s17-limits"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "总结：只参考对应位置的红外信息，模型更可靠",
          "desc": "点六个环节",
          "componentId": "s14-chain"
        }
      ],
      "scenes": [
        {
          "id": "s17-limits",
          "title": "这个方法要求红外图和普通照片的每个位置严格对齐",
          "goal": "如果两张图错开了几个图块，“只参考同一位置附近”就可能找错地方。论文没有实际测试错位时的准确率。",
          "summary": "局部邻域只能容忍几格错位；此外退化是合成的、数据来源有限、标注和评审都靠 LLM",
          "interaction": "拖动半透明红外照片（或用方向键）",
          "next": "最后把整条论证串起来。",
          "notes": "依据：公式 (2) 与脚注 1（第 3 页）：方法假设 RGB 与红外空间对齐；分开编码时需插值对齐网格。第 6 节（第 8 页）未来工作：端到端微调、容忍错位的融合、更广的退化基准与真实场景评测。第 4.3 节（第 6 页）：退化只施加在 RGB 上，作者承认这假设了理想的红外稳健性。第 4.2 节：数据来自 HDRT 与 LLVIP；第 4.1 节：描述与问答由 Claude 系列生成，质量由 LLM 评审。\n左侧是按公式 (2) 的几何推演：错位 d 格时，真正的对应位置在 u + d，第 ℓ 块只有在 |d| ≤ r_ℓ 时才“够得着”。这是本教程的解读，论文没有做错位实验，能否真的利用该位置取决于学到的权重。“约 75%”是理论比值，见“拼接”页讲稿。",
          "componentId": "s17-limits",
          "moduleId": "m16"
        },
        {
          "id": "s14-chain",
          "title": "总结：只参考对应位置的红外信息，模型更可靠",
          "goal": "从现象、原因、方法到实验结果，把整篇论文的思路串成一条线。",
          "summary": "论文的论证按这六环展开，每环都有对应的表格或章节",
          "interaction": "点六个环节",
          "next": "",
          "notes": "环节与出处：现象（第 8 页、表 3）；假设（第 1–2 页、第 6 页）；支持实验（表 C、图 5）；方法（第 3–4 节）；部件检验（表 D、A、B）；效果（表 3）。胜场由表格计算，并列都算。\n“只用 RGB 这一行未微调、差距不全来自模态”是本教程的归纳：表 C 的 RGB-only 是未微调 LLaVA-1.5（第 7 页），论文没有报告同样训练的 RGB-only 结果。\n\n原“核对原文”页内容：\n全部为本教程据原文表格的核对（归纳）。\n① 第 4 页、表 1、图 1。② 第 8 页与表 3：7 个未微调基线 × 3 种退化。③ 第 7 页与表 C。④ 第 8 页结论与表 3、D、A。⑤ 表 3 未微调模型 13 列都能写成 k/500；DualVision 13 列都能写成 k/499；微调 LLaVA 12 列能写成 k/498（模糊低级 83.50 例外）。这是由小数位反推的，论文未说明。⑥ 第 6 页。\n\n原“例会问答”页内容：\n各答案出处见页面括注。“提升主要来自哪里”是本教程的归纳：比较表 3 中未微调 LLaVA 1.5、微调 LLaVA 1.5（拼接）与 DualVision。夜视近红外属于背景知识，论文未讨论。",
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
