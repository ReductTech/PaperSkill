import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Grounding-Aware Token Pruning: Recovering from Drastic Performance Drops in Visual Grounding Caused by Pruning",
    "titleZh": "面向定位的 Token 剪枝：修复剪枝造成的视觉定位性能骤降",
    "venue": "",
    "authors": "Tzu-Chun Chien, Chieh-Kai Lin, Shiang-Feng Tsai, Ruei-Chi Lai, Hung-Jen Chen, Min Sun",
    "affiliation": "National Tsing Hua University (NTHU)",
    "domain": "多模态大模型 · 视觉 token 剪枝 · 指代表达理解",
    "coreProblem": "剪掉一半视觉 token，LLaVA 的定位准确率从 56.14 跌到 15.34，问答却几乎不变。",
    "coreInsight": "GAP 只改一处：被剪的 token 照常丢掉，留下的 token 继续使用剪枝前的位置编号；不需要训练，也不多花显存和计算。",
    "keywords": [
      "视觉 token 剪枝",
      "位置编号",
      "旋转位置编码",
      "指代表达理解",
      "GAP"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "标准剪枝：重新连续编号",
      "desc": "剩余 token 从 0 起重新编号",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "GAP：保留原位置编号",
      "desc": "每个 token 沿用剪枝前的编号",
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
          "title": "定位题要求模型画出目标的方框",
          "desc": "拖动预测框，实时计算与真值框的 IoU。",
          "componentId": "s1-rec"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "剪掉一半 token，定位准确率从 56 降到 15",
          "desc": "先预测保留 50% 后的准确率，再对照实测与图 4 曲线。",
          "componentId": "s4-collapse"
        }
      ],
      "scenes": [
        {
          "id": "s1-rec",
          "title": "定位题要求模型画出目标的方框",
          "goal": "问答题只要回答文字；定位题要根据一句描述，写出目标方框的坐标。方框和标准答案重合得够多（IoU ≥ 0.5）才算对。",
          "summary": "定位任务（REC）的输出是目标框坐标；预测框与真值框 IoU ≥ 0.5 记为正确（ACC@0.5）",
          "interaction": "选一句描述，拖动橙色框（或右下角圆点）去框目标；方向键也可移动",
          "next": "同样剪掉一半 token，这两类题会受同样的影响吗？",
          "notes": "依据：第 2 页 §2.2——REC（也称 visual grounding）要定位自然语言指代表达所描述的特定目标；第 1 页 §1 与 §2.2——Shikra、MiniGPTv2 等 MLLM 在 REC 上可与专用模型相当。图 1、图 4 的纵轴为 ACC@0.5。\n背景知识（非本文内容）：ACC@0.5 是 REC 的通行判分方式，预测框与真值框 IoU ≥ 0.5 记为正确；各模型写坐标的格式不同，本页按 0–1 归一化示意。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。",
          "componentId": "s1-rec",
          "moduleId": "m4",
          "thumbnail": "./thumbnails/s1-rec.jpg"
        },
        {
          "id": "s4-collapse",
          "title": "剪掉一半 token，定位准确率从 56 降到 15",
          "goal": "LLaVA-1.5 只保留一半图像 token：问答准确率几乎没变，定位准确率却掉了一大半。先猜一猜，再看实测。",
          "summary": "保留 50% 时 GQA 61.93→60.43，RefCOCO val 56.14→15.34；MiniGPTv2 只剪 1% 定位就从 87.35 跌到 18.58",
          "interaction": "先拖两个滑块预测保留 50% 后的 GQA 与 RefCOCO val 准确率并提交；提交后沿图 4 曲线拖动保留比例",
          "next": "只少了 1% 的 token 定位就崩，问题恐怕不在“信息变少”。先看模型怎样知道每块在哪。",
          "notes": "依据：第 1 页摘要与图 1、第 7 页表 5：LLaVA-v1.5-7B 用 CLS-视觉打分保留 50%，RefCOCO val 56.14→15.34、testA 64.41→17.08、testB 47.52→12.88。第 8 页表 8：同设置 GQA 61.93→60.43。第 3 页表 1：MiniGPTv2 只剪 1%（保留 99%），RefCOCO val 87.35*→18.58，GQA 59.6*→58.77（* 为作者复现；表 5 中同一模型不剪枝为 88.69，两表基线不一致）。第 3 页 §4.2：GQA 上 PruMerge、TRIM 剪掉 75% 掉分也不到 7%；作者据此认为问题特定于定位任务。\n交互说明：读者先预测两项准确率（滑块范围 0 到不剪枝基线），提交后显示实测并给出差值；预测本身不参与任何计算。\n曲线来自第 8 页图 4 的 CLS-visual 线，为读图近似值（±1）；图注未写模型与数据集，50% 处的 17.08 与表 5 的 LLaVA-v1.5-7B testA 一致，故按此标注（教程推断）。图 4 横轴实际画到约 12%–88%，正文写的是 0.2–0.8。左侧网格为示意。",
          "componentId": "s4-collapse",
          "moduleId": "m5",
          "thumbnail": "./thumbnails/s4-collapse.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "背景：位置编号",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "模型先把图片切成小块，每块变成一个 token",
          "desc": "切换输入配置，点选图块，查看 token 数与序列。",
          "componentId": "s2-tokens"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "模型靠位置编号判断每个图块在哪",
          "desc": "点两个图块，查看编号差对应的位置关系。",
          "componentId": "s2b-ids"
        }
      ],
      "scenes": [
        {
          "id": "s2-tokens",
          "title": "模型先把图片切成小块，每块变成一个 token",
          "goal": "LLaVA-1.5 把一张图切成 24×24 = 576 块，每块变成一个 token，再和文字排成一行交给语言模型。",
          "summary": "图像切成小块，每块转换成一串数字（token），排成一行和文字接在一起送进语言模型",
          "interaction": "切换输入配置，点任意图块，看它在序列里的位置",
          "next": "排成一行以后，模型怎样知道哪块在左上、哪块在右下？",
          "notes": "依据：第 2 页 §2.1——主流 MLLM 用视觉编码器把图像编码成视觉 token，作为前缀送入 LLM；§2.3——LLaVA-1.5 把 336×336 编成 576 个 token，672×672 编成 2304 个；MiniGPTv2 把 448×448 编成 256 个（拼接 4 个相邻 token）；Transformer 的复杂度随序列长度平方增长。第 1 页：高分辨率输入可达 2k–8k 个 token。第 3–4 页 §4.2.1：位置编号按 token 的输入顺序分配。\n教学解释：系统提示 40 个、问题 20 个 token 是示意数字。MiniGPTv2 的 32×32→16×16 由“448 像素、拼接 4 个、共 256 个”推得。\n票形标签只是位置编号的图形样式：它表示顺序位置，不携带图像内容。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。",
          "componentId": "s2-tokens",
          "moduleId": "m1",
          "thumbnail": "./thumbnails/s2-tokens.jpg"
        },
        {
          "id": "s2b-ids",
          "title": "模型靠位置编号判断每个图块在哪",
          "goal": "排成一行后，上下左右关系就看不出来了。所以每个 token 按顺序拿到一个编号：编号差 1 是右边一格，差一整行就是正下方一格。",
          "summary": "位置编号按顺序分配：每行 W 块时，编号差 1 是右边一格，编号差 W 是正下方一格",
          "interaction": "依次点两个图块，看它们的编号差和位置关系",
          "next": "token 一多就慢，剪枝就是来解决这个的。",
          "notes": "依据：第 3–4 页 §4.2.1：位置编号按 token 的输入顺序分配。第 5 页图 3(a) 画出文字与视觉 token 依次编号。\n教学解释：“逐行从左到右”是图块展平的常见顺序，3×3 网格、编号差与方向的对应都是按这一规则做的示例，不是论文数据。页面把编号从视觉 token 的第一个算起；实际序列前面还有文字 token（§2.3、图 3）。",
          "componentId": "s2b-ids",
          "moduleId": "m2",
          "thumbnail": "./thumbnails/s2b-ids.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "分析：剪枝做了什么",
      "modules": [
        {
          "kind": "module",
          "id": "m3",
          "title": "剪枝只保留得分最高的 token，让模型算得更快",
          "desc": "调节保留比例与打分方式，观察哪些图块被剪掉。",
          "componentId": "s3-prune"
        },
        {
          "kind": "module",
          "id": "m6",
          "title": "剪枝后重新编号，编号和位置对不上了",
          "desc": "点图块剪掉，观察编号尺与按位置编号排布的图块。",
          "componentId": "s5-renumber"
        }
      ],
      "scenes": [
        {
          "id": "s3-prune",
          "title": "剪枝只保留得分最高的 token，让模型算得更快",
          "goal": "token 越多，模型算得越慢。剪枝先给每个图像 token 打分，只留下得分最高的一部分，其余直接丢掉。",
          "summary": "剪枝给每个视觉 token 打分，取得分最高的 k 个，序列变短、计算变省；被剪的 token 直接丢弃",
          "interaction": "拖动保留比例 r，切换四种打分方式",
          "next": "被剪掉的位置空出来以后，剩下的 token 拿到什么编号？",
          "notes": "依据：第 2–3 页 §3 式 (1)–(3)：k = N × r，I = topk(S, k)，V_pruned = V[I]；r ∈ (0,1] 为保留比例，可预设或自适应。第 5 页 §5.1 式 (4)–(7)：CLS-视觉相似度（沿用 PruMerge 设置）、文本-视觉相似度（与 SparseVLM 思路相近）、随机、空间（按固定间隔采样；原式印作 i = ⌊n·N/r⌋，按文字“按 r 决定的固定间隔”理解为每隔约 1/r 个取一个）。第 2 页 §2.3：PruMerge 平均只保留 6.9% 的视觉 token、减少 88% FLOPs；SparseVLM 把 576 个减到 64 个、减少 84% FLOPs，平均准确率下降 13.1%。\n背景：FastV 等方法也属于这类剪枝（本文未评测）。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。 计算量按 (k+60)²/(N+60)² 粗估，只示意平方关系。",
          "componentId": "s3-prune",
          "moduleId": "m3",
          "thumbnail": "./thumbnails/s3-prune.jpg"
        },
        {
          "id": "s5-renumber",
          "title": "剪枝后重新编号，编号和位置对不上了",
          "goal": "删掉一个 token，它后面所有 token 的编号都往前挪一位。就像电影散场后让剩下的观众重新报座号，报出的座号已经不是他们真正坐的位置。",
          "summary": "删掉一个 token，它后面所有 token 的位置编号都减 1（平移错位）；按得分顺序输入还会造成顺序错位",
          "interaction": "点左图任意图块剪掉/恢复（方向键+回车也可），或用快捷按钮；勾选“按得分顺序送入”",
          "next": "剪枝同时做了两件事：删内容、改编号。到底是哪件惹的祸？",
          "notes": "依据：第 3–4 页 §4.2.1 与图 2(a)：剪枝在分配位置编号之前移除 token，剩下的 token 按新顺序拿到编号。两种错位：①按得分向量 S 的顺序送入，编号却仍是 1…n，造成“顺序错位”（permuted misalignment）；②去掉 v1、v2 后，v3、v4、v5 拿到 p1、p2、p3，造成“平移错位”（shifted misalignment）。原文例子中出现的 v0 疑为笔误。第 5 页图 3(b) 也画出剪枝后编号被重排为连续的 0–6。\n右图“按位置编号排布的图块”：把每个保留的图块画在它的位置编号按剪枝前逐行编号规则所对应的格子里，用来直观显示编号与原位置的偏差；它不是模型的输出，也不代表模型内部的计算。页面上的“编号改变的 token 数”由编号分配规则直接算出。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。",
          "componentId": "s5-renumber",
          "moduleId": "m6",
          "thumbnail": "./thumbnails/s5-renumber.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "分析：少了还是错了",
      "modules": [
        {
          "kind": "module",
          "id": "m7",
          "title": "只打乱编号、不删 token，定位也大幅下降",
          "desc": "先预测只扰乱位置编号的后果，再对照原文图 2(b)。",
          "componentId": "s8-isolate"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "比较四种情况：编号错位的损失远大于信息减少",
          "desc": "点四格，比较图块排布与实测。",
          "componentId": "s8b-matrix"
        }
      ],
      "scenes": [
        {
          "id": "s8-isolate",
          "title": "只打乱编号、不删 token，定位也大幅下降",
          "goal": "为了分清原因，作者保留全部 token，只把编号打乱。结果定位照样大跌，问答几乎不受影响。",
          "summary": "保留全部 token、只制造顺序错位或平移错位：RefCOCO 显著下降，GQA 影响很小",
          "interaction": "先为 RefCOCO 和 GQA 各选一个预测并提交；提交后分别拖动“顺序错位”“平移错位”两个滑块",
          "next": "把所有情况放进一张表，看两个因素各占多少。",
          "notes": "依据：第 4 页 §4.2.1 与第 3 页图 2：为把错位的影响与“剪掉 token 本身”分开，作者在不移除任何视觉 token 的条件下分别制造两种错位（图 2a），结果（图 2b，LLaVA）：两种错位都使 RefCOCO val 显著下降，GQA 几乎不受影响（图注：minimal impact on GQA，significant performance degradation in RefCOCO）。图 2(b) 没有给出数值表；其“不剪枝”RefCOCO 柱高约 64，与表 5 中 LLaVA-v1.5-7B 的 56.14 不一致，所以教程不引用图中读数，只描述柱子的相对高低（顺序错位的柱更低）。\n交互说明：两道预测题的选项都取自图注的两种结论（影响很小 / 显著下降）。滑块是教程设置：“打乱比例”指按得分重排的 token 份额；“平移量”按图 2a(b) 的循环平移方式，论文未给出实验所用的平移量。同时拖动两个滑块是额外示意，论文分别测试。左图为按位置编号排布的图块，不是模型输出。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。",
          "componentId": "s8-isolate",
          "moduleId": "m7",
          "thumbnail": "./thumbnails/s8-isolate.jpg"
        },
        {
          "id": "s8b-matrix",
          "title": "比较四种情况：编号错位的损失远大于信息减少",
          "goal": "把“删不删 token”和“编号对不对”两两组合：只少信息时定位只降 4.7 分，编号错位时降了 40 多分。",
          "summary": "不剪枝 56.14；只扰乱编号显著下降；标准剪枝 15.34；GAP 51.42（LLaVA-v1.5-7B，RefCOCO val）",
          "interaction": "点 2×2 表的四格，看图块排布和对应的实测",
          "next": "编号乱了伤得这么重，难道图块自己不记得位置？",
          "notes": "这张 2×2 表是教程把论文几个实验放在一起整理的（我的整理），论文本身没有这张表。\n依据：第 7 页表 5（LLaVA-v1.5-7B，CLS-视觉保留 50%，RefCOCO val）：不剪枝 56.14，标准剪枝 15.34，加 GAP 51.42。第 3 页图 2(b) 与第 4 页 §4.2.1：不移除 token、只制造错位时 RefCOCO val 显著下降；图中没有数值，不剪枝的柱高约 64，与表 5 的 56.14 不一致，所以这一格只作定性比较。\n我的理解：左边一列 56.14 与 51.42 的差距 4.72 更接近删掉内容本身的损失，论文没有单独归因这部分差距。标题的比较只针对这一模型和数据集，其他模型见第八步。\n左图为按位置编号排布的图块（示意），不是模型输出；“只扰乱编号”一格用整体平移 12 号演示。",
          "componentId": "s8b-matrix",
          "moduleId": "m8",
          "thumbnail": "./thumbnails/s8b-matrix.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "分析：编号为何重要",
      "modules": [
        {
          "kind": "module",
          "id": "m9",
          "title": "图块特征本身几乎不含位置信息，模型只能靠编号",
          "desc": "选择层，看探针还能预测多少图块的位置编号。",
          "componentId": "s7-probe"
        },
        {
          "kind": "module",
          "id": "m10",
          "title": "注意力的计算直接取决于两个 token 的编号差",
          "desc": "拖动 token B，按标准 RoPE 公式实时计算打分。",
          "componentId": "s6-rope"
        }
      ],
      "scenes": [
        {
          "id": "s7-probe",
          "title": "图块特征本身几乎不含位置信息，模型只能靠编号",
          "goal": "作者检查视觉编码器每一层能否读出图块的位置：第 1 层能读对 98%，送进语言模型的第 23 层只剩 3%。",
          "summary": "线性探针从各层特征预测位置编号：第 1 层 98.37%，第 23 层只剩 2.61%；作者认为 LLM 主要依赖自己的位置编号",
          "interaction": "拖动滑块或点柱子，选择探针所在层",
          "next": "既然模型只能靠编号判断位置，编号是怎样进入计算的？",
          "notes": "依据：第 4 页表 2 与 §4.2.2：在 LLaVA 视觉编码器每一层上训练线性模型预测位置编号，top-1 准确率为第 1 层 98.37、第 12 层 61.92、第 17 层 7.30、第 23 层 2.61；第 23 层是送入 LLaVA 语言模型的视觉特征层。作者据此推断：特征到达 LLM 时原始空间信息几乎丢失，LLM 必须依赖自己构造的位置编号，这放大了剪枝错位的危害。\n右图哪些格子猜中是示意分布，只有比例来自表 2（12×12 网格按比例取整）。",
          "componentId": "s7-probe",
          "moduleId": "m9",
          "thumbnail": "./thumbnails/s7-probe.jpg"
        },
        {
          "id": "s6-rope",
          "title": "注意力的计算直接取决于两个 token 的编号差",
          "goal": "语言模型用 RoPE 把位置编号写进注意力计算：两个 token 的编号差一变，它们之间的注意力分数就跟着变。",
          "summary": "标准 RoPE（d = 128，基数 10000）：同样的向量内容，编号差从 12 变成 6，注意力打分随之改变",
          "interaction": "拖动蓝色 B（方向键也可）；切换“原始编号 / 剪掉一半后重新编号”，看打分变化",
          "next": "那修复就从编号入手：别让编号跟着变。",
          "notes": "依据：第 4 页 §4.3——GAP 重建剪枝前的位置编号，并让旋转位置编码（rotary embedding）使用修改后的编号；第 3 页 §4.2——作者认为 LLM 以位置编号为空间信息的主要来源。论文没有展开 RoPE 的公式。\n背景知识（Su 等，RoFormer，2021）：RoPE 把 d 维的查询、键向量分成 d/2 组二维分量，第 i 组按位置编号 m 旋转 m·θᵢ，θᵢ = 10000^(−2i/d)；旋转后 ⟨R(mθ)q, R(nθ)k⟩ = ⟨q, R((n−m)θ)k⟩，打分只依赖编号差 n − m。LLaVA-v1.5 的 Vicuna-7B 每个注意力头 d = 128（LLaMA 架构，背景知识）。\n本页计算：d = 128、θᵢ = 10000^(−2i/128)，并假设 q = k 且每组分量为 (1, 0)（表示两块内容相同、只看位置），于是 s(Δ) = Σᵢ cos(Δ·θᵢ)，页面显示 s/64（Δ = 0 时为 1）。这是 softmax 之前、未除以 √d 的打分；真实向量由模型权重决定，数值会不同，但“只依赖 Δ”的性质相同。表盘显示其中两组频率（i = 0 与 i = 16）的旋转角之差。\n编号差与格子的换算（如“差 12 为正下方一格”）是按剪枝前逐行编号规则做的推算，不是论文结论，也不代表模型内部的解读方式。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。",
          "componentId": "s6-rope",
          "moduleId": "m10",
          "thumbnail": "./thumbnails/s6-rope.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "解决：GAP",
      "modules": [
        {
          "kind": "module",
          "id": "m11",
          "title": "GAP 照常删 token，但保留原来的编号",
          "desc": "同一组保留 token，分别用重新编号与原编号。",
          "componentId": "s9-gap"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "GAP 不需要重新训练，速度和显存也几乎不变",
          "desc": "逐步生成框坐标，对比长度、编号与缓存。",
          "componentId": "s10-impl"
        }
      ],
      "scenes": [
        {
          "id": "s9-gap",
          "title": "GAP 照常删 token，但保留原来的编号",
          "goal": "GAP 只改一处：剪枝时不重新编号，每个留下的 token 继续用剪枝前的编号，就像观众散场后仍坐在原来的座位上。",
          "summary": "同样保留 k 个 token：标准剪枝把编号重排为 0…k−1，GAP 沿用原编号；表 7 给出四种剪枝方法加 GAP 前后的实测",
          "interaction": "拖动保留比例 r，切换打分方式，对照左右两边",
          "next": "这一改要付出多少代价？",
          "notes": "依据：第 4–5 页 §4.3 与图 3：GAP 是剪枝方法的附加步骤；被剪 token 与标准剪枝一样完全丢弃，但位置编号保持剪枝前的原样，旋转位置编码使用修改后的编号，并在生成过程中正确延续。图 3(c)：保留的 token 编号为 0,1,2,4,6,7,8（图中保留 token 按原顺序排列，公式里“下标从小到大排列”据此写出）。适用于任意剪枝方法（图 3 “Any kinds of Pruning Methods”）。\n页面下方的实测来自第 8 页表 7（LLaVA-v1.5-7B，保留比例 0.5，RefCOCO val/testA/testB 平均，相对不剪枝归一化）：CLS-视觉 27.0%→92.2%，文本-视觉 17.9%→68.9%，随机 17.6%→80.3%，空间 15.2%→85.1%。论文只在 0.5 时报告逐方法结果，其他比例只给出 CLS-视觉的图 4。\n左右两幅图为按位置编号排布的图块，不是模型输出。\n本页的示例图像（放映厅观众照）只是一张用于演示 REC 的输入图像，12×12 网格代表 LLaVA-1.5 的 24×24 图块划分；图中得分、目标框均为示意，不是论文数据。",
          "componentId": "s9-gap",
          "moduleId": "m11",
          "thumbnail": "./thumbnails/s9-gap.jpg"
        },
        {
          "id": "s10-impl",
          "title": "GAP 不需要重新训练，速度和显存也几乎不变",
          "goal": "GAP 只改了送进模型的编号数字，序列长度和缓存都和普通剪枝一样；实测首个词的生成时间只多 0.24 毫秒。",
          "summary": "GAP 只改写送入 RoPE 的编号数字，序列长度、KV 缓存与标准剪枝相同；实测首词元延迟 52.22→52.46 ms，显存同为 13.96 GB",
          "interaction": "点“生成下一个词元”，逐步写出框坐标",
          "next": "只在 LLaVA 上管用吗？",
          "notes": "依据：第 4–5 页 §4.3：重建剪枝前的位置编号、让 RoPE 使用修改后的编号、在生成过程中正确应用；第 1 页摘要与贡献：无需额外训练、显存或计算。第 6 页 §5.3 与第 7 页表 6：单张 RTX 4090、batch 1、RefCOCO 上平均，PruMerge+ 自适应比例（约保留 25%）：LLaVA-v1.5 不剪枝 101.29 ms / 14.70 GB；PruMerge+ 52.22 ms / 13.96 GB；+GAP 52.46 ms / 13.96 GB（显存为到首个 token 为止的分配）。\n左侧代码是教程按论文描述写的示意，不是官方实现；o=40、N=144、k=72、T=20 为示意数字。右侧框坐标取自示例图像中目标的真值框。左下两行编号是按原文第 5 页图 3(b)(c) 重画的：(a) 中文字 0–1、视觉 2–6、文字 7–8；剪掉两个视觉 token 后，(b) 标准剪枝编号为 0–6，(c) GAP 为 0,1,2,4,6,7,8。",
          "componentId": "s10-impl",
          "moduleId": "m12",
          "thumbnail": "./thumbnails/s10-impl.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "检验：效果与局限",
      "modules": [
        {
          "kind": "module",
          "id": "m13",
          "title": "五个模型上，GAP 都找回了大部分准确率",
          "desc": "切换模型，查看表 5。",
          "componentId": "s11-models"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "换用别的剪枝方法或保留比例，GAP 同样有效",
          "desc": "切换模型查看表 7，并对照图 4。",
          "componentId": "s12-methods"
        },
        {
          "kind": "module",
          "id": "m15",
          "title": "如果目标所在的图块被删掉，GAP 也补不回来",
          "desc": "拖动剪除区域覆盖目标。",
          "componentId": "s13-boundary"
        }
      ],
      "scenes": [
        {
          "id": "s11-models",
          "title": "五个模型上，GAP 都找回了大部分准确率",
          "goal": "统一保留一半 token：五个模型剪枝后定位都大幅下降，加上 GAP 后大部分都找了回来。",
          "summary": "CLS-视觉打分保留 50%：五个模型剪枝后只剩原性能的 3.7%–63.3%，加 GAP 回到 54.4%–92.5%",
          "interaction": "点选模型，查看 8 个数据集上的三组柱子；点柱组查看数值",
          "next": "换一种剪枝打分、换保留比例呢？",
          "notes": "依据：第 7 页表 5（ACC，越高越好），设置见第 6 页 §5.2：统一使用 CLS-视觉打分（式 4）、固定保留比例 0.5，覆盖 LLaVA-v1.5-7B、LLaVA-v1.6-13B、Llama3-LLaVA-NeXT-8B、MiniGPTv2、Shikra（配置见表 4）。Avg. 列为相对不剪枝的归一化平均：26.8→92.5%、63.3→86.4%、56.0→85.2%、3.7→79.0%、10.1→54.4%。正文：剪枝后所有模型下降超过 40%，GAP 带来 23%–75% 的提升。带 * 的不剪枝基线为作者复现。原表 RefCOCOg 两列标为 val / testA，教程照录。",
          "componentId": "s11-models",
          "moduleId": "m13",
          "thumbnail": "./thumbnails/s11-models.jpg"
        },
        {
          "id": "s12-methods",
          "title": "换用别的剪枝方法或保留比例，GAP 同样有效",
          "goal": "四种打分方法、从约 12% 到 88% 的保留比例，加上 GAP 后定位准确率都更高。",
          "summary": "保留 50% 时四种打分方式加 GAP 都大幅回升；保留比例从约 12% 到 88%，GAP 曲线始终更高",
          "interaction": "点选模型，比较四种剪枝方法的红点与绿点",
          "next": "有没有 GAP 救不回来的情况？",
          "notes": "依据：第 8 页表 7（保留比例 0.5，RefCOCO val/testA/testB，Avg 为相对不剪枝的归一化平均）与第 7 页 §5.4：CLS-视觉、文本-视觉（式 5）、随机（式 6）、空间（式 7）四种剪枝在 LLaVA-v1.5-7b、MiniGPTv2、Shikra 上加 GAP 都有提升。表 7 的 Avg 只用 3 个划分，与表 5 的 8 个划分不同（如 LLaVA 27.0/92.2 vs 26.8/92.5）。\n右图为第 8 页图 4 的重绘，数值为读图近似值；图注未说明模型与数据集，50% 处与表 5 LLaVA-v1.5-7B testA 吻合（教程推断）。正文：保留约 75%–90% 时准确率超过不剪枝基线，与其他工作“轻微减少 token 有时能提升性能”的发现一致。",
          "componentId": "s12-methods",
          "moduleId": "m14",
          "thumbnail": "./thumbnails/s12-methods.jpg"
        },
        {
          "id": "s13-boundary",
          "title": "如果目标所在的图块被删掉，GAP 也补不回来",
          "goal": "GAP 只能纠正编号，不能找回被删掉的内容；保留的 token 很少时，提升也很有限。",
          "summary": "目标图块被剪掉时 GAP 无法补回其内容；保留很少时（TRIM 21%）加 GAP 也只到 17.90；定位只评测了 RefCOCO 系列与五个模型",
          "interaction": "拖动橙色剪除区域（方向键也可），覆盖或避开目标",
          "next": "最后把整条论证串起来。",
          "notes": "依据：第 4 页 §4.3：被剪 token 完全丢弃（fully discarded），GAP 只保留位置编号。第 6 页表 3：LLaVA-v1.5-7B 上 TRIM（保留 21%）RefCOCO val 3.15→17.90、testA 3.69→26.30、testB 3.53→21.05；PruMerge+（保留 25%）3.56→28.70、3.89→30.21、5.63→28.38；不剪枝 56.14/64.41/47.52。两种方法只在 LLaVA-v1.5 上实现，比例自适应。第 8 页表 8：保留 50% 时 LLaVA GQA 60.43→61.44、VizWiz 54.00→53.86、OKVQA 53.41→54.49；MiniGPTv2 GQA 57.38→57.60、VizWiz 55.91→56.15、OKVQA 57.07→57.65；论文称多数情况略有提升。第 8 页 §6：作者把错位表述为假设（hypothesizing），由 §4.2 的实验支持。\n教程归纳（论文未单列局限一节）：GAP 只恢复位置编号，不恢复被丢弃 token 的内容；只在 RefCOCO/RefCOCO+/RefCOCOg 的 REC 上评测定位；5 个模型都按一维顺序分配位置编号，使用二维或多模态位置编码的模型论文未测试。\n左侧为示意：基础剪枝为 CLS-视觉 50%（示意得分），剪除区域内的图块被额外剪掉；页面只统计目标图块还剩几块，不推断模型输出。",
          "componentId": "s13-boundary",
          "moduleId": "m15",
          "thumbnail": "./thumbnails/s13-boundary.jpg"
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
          "id": "m17",
          "title": "总结：主因是编号错位，保留原编号就能恢复",
          "desc": "依次点选六个环节，查看论文证据。",
          "componentId": "s14-summary"
        }
      ],
      "scenes": [
        {
          "id": "s14-summary",
          "title": "总结：主因是编号错位，保留原编号就能恢复",
          "goal": "从反常现象出发，经过对比实验和原因分析，最后用一个不需要训练的小改动解决了问题。",
          "summary": "现象（图 1、表 1）→ 编号错位（§4.2.1）→ 只制造错位的实验（图 2）→ 探针（表 2）→ GAP（图 3、表 6）→ 实验（表 5–8、图 4）",
          "interaction": "依次点选六个环节，查看每一环的论文证据",
          "next": "",
          "notes": "依据：本页逐条复述论文自己的论证链，标题句对应第 1 页 §1 原文“we found that misaligned position IDs are the primary cause of performance drops after pruning”；第 8 页 §6 结论中仍表述为“hypothesizing that the issue stems from the misalignment”。\n各环节出处：①第 1 页图 1、第 3 页表 1、§4.1；②第 3 页 §4.2；③第 3–4 页 §4.2.1、图 2；④第 4 页 §4.2.2、表 2；⑤第 4–5 页 §4.3、图 3、第 7 页表 6；⑥第 7–8 页表 5、表 7、表 8、图 4。各环节中的小图都按原表数值绘制（图 4 曲线为读图近似值），图 2(b) 为原图裁切。\n\n常见追问（原问答页内容）：\n问题一：第 3 页 §4.2 作者认为定位任务对位置编号更敏感；第 7–8 页 §5.5 认为 GAP 的提升取决于数据集对空间关系的要求。论文没有进一步证明。\n问题二：论文没有比较“重新训练模型适应剪枝”的做法，这一点是教程的说明。GAP 的做法见 §4.3，不需要额外训练见摘要与 §1 贡献。\n问题三：第 7 页表 5：Shikra 剪枝后 10.1%，加 GAP 54.4%；第 6 页表 3：TRIM 保留 21% 时 17.90。第 8 页 §6 作者把错位表述为假设。",
          "componentId": "s14-summary",
          "moduleId": "m17",
          "thumbnail": "./thumbnails/s14-summary.jpg"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  }
};
