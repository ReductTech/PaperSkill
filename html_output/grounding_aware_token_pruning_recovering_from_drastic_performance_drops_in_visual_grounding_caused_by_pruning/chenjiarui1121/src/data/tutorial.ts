import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Grounding-Aware Token Pruning: Recovering from Drastic Performance Drops in Visual Grounding Caused by Pruning",
    "titleZh": "GAP：一行位置编号修正，挽救视觉 Token 剪枝导致的定位雪崩",
    "venue": "arXiv 2506.21873 · National Tsing Hua University",
    "authors": "Tzu-Chun Chien, Chieh-Kai Lin, Shiang-Feng Tsai, Ruei-Chi Lai, Hung-Jen Chen, Min Sun",
    "affiliation": "National Tsing Hua University (NTHU)",
    "domain": "多模态大模型 · 视觉 Token 剪枝 · 指代定位（REC）",
    "coreProblem": "剪掉一半视觉 token 后，LLaVA 的常规问答几乎不受影响，但指代定位（REC）准确率却从 56.14 暴跌至 15.34。",
    "coreInsight": "定位雪崩的主因不是信息变少，而是剪枝后重新连续编号破坏了空间位置；GAP 只需让保留的 token 沿用剪枝前的 position ID，零训练、零额外显存即可恢复九成以上精度。",
    "keywords": [
      "视觉 Token 剪枝",
      "Position ID",
      "RoPE",
      "指代定位 REC",
      "GAP"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "标准剪枝：重排连续编号",
      "desc": "删掉低分 token 后，剩余 token 从 0 起重新连续编号，空间坐标彻底错位。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "GAP：保留原始位置编号",
      "desc": "照常丢弃被剪 token，只让保留的 token 沿用剪枝前的原始 position ID。",
      "componentId": "cover-compare"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "一、反常悬案",
      "modules": [
        {
          "kind": "module",
          "id": "m4",
          "title": "先明确任务：指代定位（REC）要求输出精确的目标框",
          "desc": "拖动预测框，实时体验 IoU ≥ 0.5（ACC@0.5）的判对标准。",
          "componentId": "s1-rec"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "反常雪崩：只剪 1% token，定位准确率竟从 87 跌到 18",
          "desc": "先猜保留 50% token 后的跌幅，再揭晓实测与全比例曲线。",
          "componentId": "s4-collapse"
        }
      ],
      "scenes": [
        {
          "id": "s1-rec",
          "title": "先明确任务：指代定位（REC）要求输出精确的目标框",
          "goal": "视觉问答只需答对语义文字，而指代定位（REC）要按自然语言描述框出唯一目标，预测框与真值框 IoU ≥ 0.5 才算答对。",
          "summary": "REC 输出目标框坐标，以 IoU ≥ 0.5（ACC@0.5）判对",
          "interaction": "选一句描述，拖动橙色预测框去套住目标，观察实时 IoU",
          "next": "同样剪掉一半视觉 token，问答和定位的反应为何天差地别？",
          "notes": "出处：§1、§2.2、图 1 与图 4（纵轴 ACC@0.5）。示例图（放映厅观众照）与 12×12 网格用于直观演示，代表 LLaVA-1.5 的 24×24 划分。",
          "componentId": "s1-rec",
          "moduleId": "m4",
          "thumbnail": "./thumbnails/s1-rec.jpg"
        },
        {
          "id": "s4-collapse",
          "title": "反常雪崩：只剪 1% token，定位准确率竟从 87 跌到 18",
          "goal": "LLaVA-1.5 剪掉一半 token，GQA 问答几乎不掉分，RefCOCO 定位却腰斩再腰斩；MiniGPTv2 甚至只剪 1% 就从 87.35 崩到 18.58。",
          "summary": "保留 50% 时 GQA 61.93→60.43，RefCOCO 56.14→15.34；MiniGPTv2 剪 1% 即崩",
          "interaction": "先拖动两个滑块盲猜保留 50% 后的得分，提交后沿图 4 曲线拖动保留比例",
          "next": "只丢 1% 的视觉内容绝不至于让模型瞎掉——真正的元凶一定藏在别处。",
          "notes": "出处：摘要、图 1、表 1（MiniGPTv2 剪 1%：RefCOCO 87.35*→18.58，GQA 59.6*→58.77）、表 5（LLaVA-v1.5-7B 保留 50%：val 56.14→15.34）、表 8（GQA 61.93→60.43）与图 4 曲线。",
          "componentId": "s4-collapse",
          "moduleId": "m5",
          "thumbnail": "./thumbnails/s4-collapse.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "二、排查真凶：内容还是编号？",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "图像切片序列化：24×24 图块被拉直成 576 个视觉 token",
          "desc": "切换输入分辨率配置，点击图块查看它在序列中的位置。",
          "componentId": "s2-tokens"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "空间靠序号维系：编号差 1 是右邻，差一整行是正下方",
          "desc": "依次点击两个图块，查看编号差如何编码二维相对位置。",
          "componentId": "s2b-ids"
        },
        {
          "kind": "module",
          "id": "m3",
          "title": "剪枝提速的常规操作：按重要性打分，直接丢弃低分图块",
          "desc": "调节保留比例 r 与四种打分策略，观察留下的图块分布。",
          "componentId": "s3-prune"
        },
        {
          "kind": "module",
          "id": "m6",
          "title": "找到嫌疑人：删掉图块后重新连续编号，空间网格瞬间错位",
          "desc": "手动点击剪除图块或勾选按得分排序，看按编号还原的画面如何扭曲。",
          "componentId": "s5-renumber"
        },
        {
          "kind": "module",
          "id": "m7",
          "title": "控制变量实验：一个 token 都不删，只打乱编号定位照样崩",
          "desc": "先预测只扰乱编号的后果，再拖动滑块对照原文图 2(b)。",
          "componentId": "s8-isolate"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "四象限结案：编号错位扣了 36+ 分，少信息本身只扣 4.7 分",
          "desc": "点击 2×2 对照矩阵，定量拆解“信息减少”与“编号错位”的各自代价。",
          "componentId": "s8b-matrix"
        }
      ],
      "scenes": [
        {
          "id": "s2-tokens",
          "title": "图像切片序列化：24×24 图块被拉直成 576 个视觉 token",
          "goal": "主流 MLLM 先把图像切成二维网格（如 LLaVA-1.5 为 576 块），再逐行展平成一维序列，与文本 token 拼接送入 LLM。",
          "summary": "二维图像被展平成一维 visual token 序列，计算量随长度平方增长",
          "interaction": "切换分辨率配置，点击任意图块查看其一维序列索引",
          "next": "画面拉成一条直线后，语言模型凭什么知道哪块在左上、哪块在右下？",
          "notes": "出处：§2.1、§2.3（LLaVA-1.5 336×336→576 token，672×672→2304 token；MiniGPTv2 448×448→256 token）、§4.2.1。",
          "componentId": "s2-tokens",
          "moduleId": "m1",
          "thumbnail": "./thumbnails/s2-tokens.jpg"
        },
        {
          "id": "s2b-ids",
          "title": "空间靠序号维系：编号差 1 是右邻，差一整行是正下方",
          "goal": "展平之后，每个 token 按输入顺序拿到递增的 position ID：每行 W 格时，差 1 代表右邻，差 W 代表正下方一格。",
          "summary": "位置编号差隐式承载了二维网格的上下左右拓扑关系",
          "interaction": "依次点选两个图块，查看它们的编号差与空间方向对应",
          "next": "为了加速推理，剪枝会删掉大量低分 token——这时编号会发生什么？",
          "notes": "出处：§4.2.1 与图 3(a)：位置编号按输入顺序分配。3×3 网格为逐行展平规则的教学演示。",
          "componentId": "s2b-ids",
          "moduleId": "m2",
          "thumbnail": "./thumbnails/s2b-ids.jpg"
        },
        {
          "id": "s3-prune",
          "title": "剪枝提速的常规操作：按重要性打分，直接丢弃低分图块",
          "goal": "视觉 token 动辄数千，Transformer 注意力呈平方开销；剪枝通过打分只留 top-k 个重要 token，直接砍掉冗余计算。",
          "summary": "按 CLS/文本相似度、随机或空间间隔保留 top-k 个视觉 token 以降低 FLOPs",
          "interaction": "拖动保留比例 r，切换四种打分策略观察保留图块",
          "next": "被剪掉的空位一收缩，剩下 token 的位置编号全乱了。",
          "notes": "出处：§3 式 (1)–(3)、§5.1 式 (4)–(7)、§2.3（PruMerge 保留 6.9% 降 88% FLOPs；SparseVLM 576→64 降 84% FLOPs）。",
          "componentId": "s3-prune",
          "moduleId": "m3",
          "thumbnail": "./thumbnails/s3-prune.jpg"
        },
        {
          "id": "s5-renumber",
          "title": "找到嫌疑人：删掉图块后重新连续编号，空间网格瞬间错位",
          "goal": "标准剪枝在分配 position ID 之前删 token：每删 1 个，后面所有编号整体前移（平移错位）；按得分重排还会引发顺序错位。",
          "summary": "剪枝后重排连续编号会引发平移错位与顺序错位，彻底扭曲二维布局",
          "interaction": "点击左图任意图块剪除/恢复，或勾选“按得分顺序送入”看右图变形",
          "next": "剪枝同时做了“删内容”和“乱编号”两件事——怎么证明真正致命的是编号？",
          "notes": "出处：§4.2.1、图 2(a) 与图 3(b)：定义 permuted misalignment（顺序错位）与 shifted misalignment（平移错位）。右图按编号还原位置以直观展示错位。",
          "componentId": "s5-renumber",
          "moduleId": "m6",
          "thumbnail": "./thumbnails/s5-renumber.jpg"
        },
        {
          "id": "s8-isolate",
          "title": "控制变量实验：一个 token 都不删，只打乱编号定位照样崩",
          "goal": "作者做了干净的对照实验：保留 100% 视觉 token，只人为制造顺序错位或平移错位——结果 RefCOCO 定位暴跌，GQA 问答纹丝不动。",
          "summary": "不删任何信息、仅制造编号错位即可复现定位雪崩而问答无损",
          "interaction": "先预测两项任务的变化趋势，提交后分别拖动“顺序错位”与“平移错位”滑块",
          "next": "把四个实验放进同一张 2×2 矩阵，就能定量算出两者的各自权重。",
          "notes": "出处：§4.2.1 与图 2(a)(b)（LLaVA）：两种错位均导致 RefCOCO val 显著下降、GQA 影响极小；顺序错位跌幅大于平移错位。",
          "componentId": "s8-isolate",
          "moduleId": "m7",
          "thumbnail": "./thumbnails/s8-isolate.jpg"
        },
        {
          "id": "s8b-matrix",
          "title": "四象限结案：编号错位扣了 36+ 分，少信息本身只扣 4.7 分",
          "goal": "在 2×2 对照矩阵里，同样砍掉一半视觉信息：编号正确时仅跌 4.72 分（56.14→51.42），编号错位时直接暴跌 40.8 分（→15.34）。",
          "summary": "LLaVA-v1.5-7B RefCOCO val：不剪枝 56.14 / GAP 51.42 / 标准剪枝 15.34",
          "interaction": "点击 2×2 矩阵四格，直观对比图块排布与实测得分",
          "next": "为什么 MLLM 对位置编号如此脆弱，难道视觉特征本身不记得自己在哪吗？",
          "notes": "出处：表 5（LLaVA-v1.5-7B，CLS 保留 50%，RefCOCO val：56.14 / 15.34 / 51.42）与图 2(b) 定性对比。",
          "componentId": "s8b-matrix",
          "moduleId": "m8",
          "thumbnail": "./thumbnails/s8b-matrix.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "三、底层机制溯源",
      "modules": [
        {
          "kind": "module",
          "id": "m9",
          "title": "线性探针揭秘：越往深层，视觉特征里的空间信息几乎归零",
          "desc": "滑动层数，看探针预测图块位置编号的准确率从 98% 断崖跌到 2.6%。",
          "componentId": "s7-probe"
        },
        {
          "kind": "module",
          "id": "m10",
          "title": "RoPE 放大器：注意力打分直接取决于两个 token 的编号差",
          "desc": "拖动 token B 并切换重排编号，按标准 RoPE 公式实时计算注意力打分。",
          "componentId": "s6-rope"
        }
      ],
      "scenes": [
        {
          "id": "s7-probe",
          "title": "线性探针揭秘：越往深层，视觉特征里的空间信息几乎归零",
          "goal": "在 LLaVA 视觉编码器各层训练线性探针预测位置编号：第 1 层高达 98.37%，到了送入 LLM 的第 23 层骤降至 2.61%。",
          "summary": "深层视觉特征偏重高层语义而丢失空间位置，LLM 只能依赖 position ID",
          "interaction": "拖动层数滑块或点击柱子，观察各层空间位置的可读出比例",
          "next": "既然 LLM 只能靠 position ID 认路，编号错位又是怎样在注意力里引爆的？",
          "notes": "出处：§4.2.2 与表 2（LLaVA 视觉编码器线性探针 top-1 准确率：L1 98.37%、L12 61.92%、L17 7.30%、L23 2.61%）。",
          "componentId": "s7-probe",
          "moduleId": "m9",
          "thumbnail": "./thumbnails/s7-probe.jpg"
        },
        {
          "id": "s6-rope",
          "title": "RoPE 放大器：注意力打分直接取决于两个 token 的编号差",
          "goal": "LLM 通过旋转位置编码（RoPE）把 position ID 注入注意力内积；编号差 Δ 一旦因重排被压缩，注意力权重瞬间失真。",
          "summary": "RoPE 内积只依赖相对编号差 Δ，剪枝重排会直接扭曲空间注意力打分",
          "interaction": "拖动蓝色 token B，切换“原始编号 / 剪枝重排编号”观察实时打分与旋转角",
          "next": "病因彻底查清，解法也水落石出——简单到只需改一行编号逻辑。",
          "notes": "出处：§4.2–4.3 说明 RoPE 使用修改后的位置编号；页面按标准 RoFormer 公式（d=128，base=10000）实时计算位置相关打分。",
          "componentId": "s6-rope",
          "moduleId": "m10",
          "thumbnail": "./thumbnails/s6-rope.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "四、零成本修复：GAP",
      "modules": [
        {
          "kind": "module",
          "id": "m11",
          "title": "GAP 方案：照常丢弃剪除 token，但保留原始 position ID",
          "desc": "同一组保留图块，左右实时对比“重排编号”与“GAP 原编号”。",
          "componentId": "s9-gap"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "工程代价几乎为零：免训练、KV cache 不增、首词延迟仅 +0.24 ms",
          "desc": "逐步生成坐标 token，对比序列长度、位置编号与显存占用。",
          "componentId": "s10-impl"
        }
      ],
      "scenes": [
        {
          "id": "s9-gap",
          "title": "GAP 方案：照常丢弃剪除 token，但保留原始 position ID",
          "goal": "GAP 作为任意剪枝方法的即插即用补丁，只改一件事：保留的 token 按原序沿用剪枝前的位置编号，让 RoPE 恢复准确相对距离。",
          "summary": "即插即用、兼容任意剪枝打分策略，恢复原编号即可重建空间对齐",
          "interaction": "拖动保留比例 r，切换四种打分方法，对照左右排布与表 7 实测",
          "next": "这个几乎只有一行改动的补丁，在推理速度和显存上要付出多少代价？",
          "notes": "出处：§4.3 与图 3(c)（保留编号 0,1,2,4,6,7,8）；表 7（LLaVA-v1.5-7B，r=0.5 归一化平均：CLS 27.0%→92.2%，Text 17.9%→68.9%，Random 17.6%→80.3%，Spatial 15.2%→85.1%）。",
          "componentId": "s9-gap",
          "moduleId": "m11",
          "thumbnail": "./thumbnails/s9-gap.jpg"
        },
        {
          "id": "s10-impl",
          "title": "工程代价几乎为零：免训练、KV cache 不增、首词延迟仅 +0.24 ms",
          "goal": "GAP 只改写送入 RoPE 的索引数组，不恢复被删 token，因此序列长度与 KV cache 完全不变，单卡 4090 首词延迟仅多 0.24 ms。",
          "summary": "零训练、零额外显存（同为 13.96 GB）、TTFT 52.22 → 52.46 ms",
          "interaction": "点击“生成下一个词元”，逐步观察自回归生成时编号的无缝延续",
          "next": "这么轻量的改动，换到其他模型、其他剪枝策略上都同样管用吗？",
          "notes": "出处：§4.3、§5.3 与表 6（单卡 RTX 4090、batch 1、PruMerge+ 约保留 25%：不剪枝 101.29 ms / 14.70 GB；PruMerge+ 52.22 ms / 13.96 GB；+GAP 52.46 ms / 13.96 GB）。",
          "componentId": "s10-impl",
          "moduleId": "m12",
          "thumbnail": "./thumbnails/s10-impl.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "五、验证、边界与复盘",
      "modules": [
        {
          "kind": "module",
          "id": "m13",
          "title": "跨五款 MLLM 验证：GAP 普遍挽回 23%–75% 定位性能",
          "desc": "切换 5 款模型，点击 8 个数据集柱组查看逐项恢复幅度。",
          "componentId": "s11-models"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "跨策略与全保留比例：四种打分法、12%–88% 曲线全面领先",
          "desc": "切换模型对照表 7，并查看图 4 全比例恢复曲线。",
          "componentId": "s12-methods"
        },
        {
          "kind": "module",
          "id": "m15",
          "title": "失效边界：目标图块真被删光时，GAP 也无力回天",
          "desc": "拖动剪除区域覆盖目标，观察“编号修复”无法弥补内容缺失的上限。",
          "componentId": "s13-boundary"
        },
        {
          "kind": "module",
          "id": "m17",
          "title": "破案复盘：六环论证链与两题随堂直觉自测",
          "desc": "点选六环证据链，或切换随堂自测检验核心理解。",
          "componentId": "s14-summary"
        }
      ],
      "scenes": [
        {
          "id": "s11-models",
          "title": "跨五款 MLLM 验证：GAP 普遍挽回 23%–75% 定位性能",
          "goal": "统一保留 50% token：五款模型剪枝后仅剩原性能的 3.7%–63.3%，加上 GAP 后跃升回 54.4%–92.5%（MiniGPTv2 狂涨 75.3 点）。",
          "summary": "五款 MLLM（LLaVA 系列、MiniGPTv2、Shikra）全部显著恢复",
          "interaction": "切换模型标签，点击 8 个子集柱组查看精确恢复差值",
          "next": "换用其他剪枝打分方法和不同保留比例，结论依然稳健吗？",
          "notes": "出处：表 4、表 5（CLS 保留 50%，8 划分归一化均值）：LLaVA-1.5-7B 26.8→92.5%、LLaVA-1.6-13B 63.3→86.4%、LLaVA-NeXT-8B 56.0→85.2%、MiniGPTv2 3.7→79.0%、Shikra 10.1→54.4%。",
          "componentId": "s11-models",
          "moduleId": "m13",
          "thumbnail": "./thumbnails/s11-models.jpg"
        },
        {
          "id": "s12-methods",
          "title": "跨策略与全保留比例：四种打分法、12%–88% 曲线全面领先",
          "goal": "不论 CLS、文本相似度、随机还是空间采样，也不论保留比例从 12% 到 88%，加 GAP 的曲线始终稳压标准剪枝一头。",
          "summary": "四种剪枝策略与全保留比例区间一致受益；75%–90% 保留时甚至略超不剪枝",
          "interaction": "切换模型对比四种策略，对照右侧全比例恢复曲线",
          "next": "GAP 如此简单有效，它的物理上限和失效边界在哪里？",
          "notes": "出处：表 7（r=0.5，RefCOCO 3 划分均值）、§5.4 与图 4 全比例曲线（75%–90% 保留时略超不剪枝基线）。",
          "componentId": "s12-methods",
          "moduleId": "m14",
          "thumbnail": "./thumbnails/s12-methods.jpg"
        },
        {
          "id": "s13-boundary",
          "title": "失效边界：目标图块真被删光时，GAP 也无力回天",
          "goal": "GAP 只修 position ID、不找回被删内容：当保留比例极低（如 TRIM 21%）或关键前景图块被误删时，精度上限仍受限于残存信息。",
          "summary": "内容缺失不可逆（TRIM 21% 仅恢复至 17.90）；且未评测 2D/多模态位置编码模型",
          "interaction": "拖动橙色剪除框覆盖目标，实时观察目标图块残存数量",
          "next": "最后用六环论证链收束全篇，并做两道直觉小测验。",
          "notes": "出处：§4.3、表 3（TRIM 21%：3.15→17.90；PruMerge+ 25%：3.56→28.70）、表 8（VQA 变化 ≤1 分）、§6（作者仍将其表述为有实验支持的假设）。",
          "componentId": "s13-boundary",
          "moduleId": "m15",
          "thumbnail": "./thumbnails/s13-boundary.jpg"
        },
        {
          "id": "s14-summary",
          "title": "破案复盘：六环论证链与两题随堂直觉自测",
          "goal": "从“剪 1% 就崩”的悬案出发，经控制变量与线性探针锁死真凶，最终用一行零成本改动破局；右侧可切换随堂自测。",
          "summary": "六环破案证据链 + 两题直觉自测",
          "interaction": "依次点选六环证据，或切换“随堂自测”答题",
          "next": "",
          "notes": "出处汇总：①图 1/表 1；②§4.2；③图 2；④表 2；⑤图 3/表 6；⑥表 5/7/8 与图 4。作者在 §6 仍严谨地将其称为有实验支持的假设。",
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
