import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale",
    "titleZh": "一张图值 16×16 个词：面向大规模图像识别的 Transformer",
    "venue": "ICLR 2021 · Google Research, Brain Team",
    "authors": "Alexey Dosovitskiy, Lucas Beyer, Alexander Kolesnikov, Dirk Weissenborn, Xiaohua Zhai, Thomas Unterthiner, Mostafa Dehghani, Matthias Minderer, Georg Heigold, Sylvain Gelly, Jakob Uszkoreit, Neil Houlsby",
    "affiliation": "Google Research, Brain Team",
    "domain": "计算机视觉",
    "coreProblem": "视觉识别依赖卷积的局部先验；已有的纯注意力模型靠专用注意力模式，难以在现代加速器上扩展。",
    "coreInsight": "把图像切成固定大小的块、当作词送进标准 Transformer 编码器；预训练规模足够大时，从数据里学到的模式可以胜过人工注入的二维先验。",
    "keywords": [
      "Vision Transformer",
      "ViT",
      "patch embedding",
      "inductive bias",
      "大规模预训练"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "卷积式局部参照",
      "desc": "只能问邻座：每块只参照手边已贴好的邻居，越贴越偏",
      "componentId": "cover-tiles"
    },
    "newMethod": {
      "title": "ViT：全局参照",
      "desc": "全场对图：每块都直接对照样图上自己的位置",
      "componentId": "cover-tiles"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "第 1 章 · 局部性的代价",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "感受野与全局自注意力",
          "desc": "拖动卷积层数，看视野多久才能横穿整面墙。",
          "componentId": "s02-receptive"
        }
      ],
      "scenes": [
        {
          "id": "s02-receptive",
          "title": "感受野与全局自注意力",
          "goal": "看清卷积要堆多少层才能覆盖整张图，而自注意力一层就够。",
          "summary": "3×3 卷积每层只把视野扩大 2 格，覆盖 14×14 要 7 层；ViT 的自注意力层本身就是全局的。",
          "interaction": "拖动「卷积层数」滑块，点击网格里任意一块改变观察点。",
          "next": "既然一层就能看全图，图像该怎样进入 Transformer？",
          "notes": "依据 page 4 §3.1 Inductive bias：CNN 的局部性、二维邻域结构与平移等变被写进每一层，而 ViT 里只有 MLP 层是局部且平移等变的，自注意力层是全局的。页面上的 r = 2L + 1 是 3×3、步长 1 的理想卷积示意计算，忽略下采样、空洞卷积与池化，因此不是论文测量值；它只用来对比「堆层」与「一层全局」两种结构。",
          "componentId": "s02-receptive",
          "moduleId": "1.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "第 2 章 · 图像即 patch 序列",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "切块与 patch embedding",
          "desc": "四步走完从像素到 token：切块、展平、投影、插入 class。",
          "componentId": "s03-patch-embed"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "class token",
          "desc": "一个没有像素对应的向量，如何汇总整图。",
          "componentId": "s04-class-token"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "位置编码：Transformer vs ViT",
          "desc": "两个模态的位置做法差异，以及 class 为何也要加。",
          "componentId": "s05-pos-embed"
        }
      ],
      "scenes": [
        {
          "id": "s03-patch-embed",
          "title": "一张图怎样变成 196 个 token",
          "goal": "跟着四步走完 224×224 → 197×768：切块、展平、投影、插入 class。",
          "summary": "224÷16=14，得 14×14=196 块；每块 16×16×3=768 个数，展平后乘可学习矩阵 E 变成 D=768 维 patch embedding。",
          "interaction": "在「切块 / 展平 / 线性投影 / 插入 class」四步间切换，切换 P=16/32，点任意一块看它的像素。",
          "next": "那第 0 位腾出来的空位，到底用来干什么？",
          "notes": "依据 page 3–4 §3.1 与 Eq.1：把 x∈R^(H×W×C) reshape 成 x_p∈R^(N×(P²·C))，N=HW/P² 同时是有效序列长度；再把每块 flatten 后乘可学习线性投影映射到 D，输出即 patch embedding；随后 prepend class token；位置嵌入最后相加。数值：224/16=14、14²=196、16×16×3=768、D=768（Table 1）。「序列长度与 P² 成反比、小 patch 更贵」见 page 5 §4.1。页面按 Eq.1 的顺序演示，四步不是并列而是串联：class token 在投影之后插入，不经过 E。「E 等价于 kernel=stride=P 的卷积」属实现层面的等价，论文正文未强调；页面把这条等价放在第 ③ 步矩阵式旁，作为旁注而非主线步骤，严格成立的前提是「不重叠、无 padding」，卷积核权重摊平后形状 (D, 3, P, P)。",
          "componentId": "s03-patch-embed"
        },
        {
          "id": "s04-class-token",
          "title": "class token：一位没有照片的主持人",
          "goal": "搞清 class token 是什么、站在哪、凭什么能把全图信息汇总成一个向量。",
          "summary": "它是与 patch 同维的可学习向量，插在序列第 0 位；每层自注意力让它对全部位置做加权和，最终 y = LN(z_L⁰) 就是整图表示。",
          "interaction": "拖动层数滑块，看它对 10 个 patch 的注意力覆盖如何从局部铺到全图。",
          "next": "块与块之间没有先后，模型怎么知道谁在谁旁边？",
          "notes": "依据 page 3 §3.1 与 Eq.1/4：z0 = [x_class; x_p^1E; …; x_p^NE]，z_0^0 = x_class，与 patch embedding 同维、prepend 在第 0 位、不经过 E；编码器输出 z_L^0 经 LN 作为图像表示 y，接分类头（预训练单隐层 MLP + tanh，微调单线性层）。「Similar to BERT’s [class] token」说明它是从 NLP 沿用的设计。附录 D.3：最初用 patch embedding + GAP + 线性分类器效果很差，但作者查明原因既非额外 token 也非 GAP，而是学习率不匹配（Figure 9：CLS 8e-4、GAP 3e-4）。页面箭头粗细与百分比是示意：论文只给「注意力距离随深度增加」的趋势（§4.5），没有 class token 的逐层注意力读数。",
          "componentId": "s04-class-token"
        },
        {
          "id": "s05-pos-embed",
          "title": "位置：Transformer 与 ViT 在这里分道",
          "goal": "对照两个模态的做法差异，并说清 class token 为什么也要一份位置嵌入。",
          "summary": "文本用固定正弦、长度可变；ViT 用可学习的 (N+1)×D 表、长度固定。去掉位置嵌入，5-shot 从 0.64206 掉到 0.61382。",
          "interaction": "在「不加 / 1D / 2D / 相对」四种方案间切换，看 Table 8 的实测差别。",
          "next": "序列进入编码器后，整图信息怎样一层层汇成一个向量？",
          "notes": "对照依据 page 3 §3.1：ViT 用「standard learnable 1D position embeddings」，因为 2D-aware 版本没有显著增益（附录 D.4）；文本侧的固定正弦编码出自原 Transformer（Vaswani et al. 2017 §3.5），本页只作对照。Table 8（page 17，ViT-B/16，ImageNet 5-shot linear）：无位置 0.61382、1D 0.64206、2D 0.64001、相对 0.64032；1D 的 Every Layer 为 0.63964、Every Layer-Shared 为 0.64292。class token 的位置嵌入：Eq.1 中 E_pos ∈ R^(N+1)×D，第 0 行对应 class；论文未单独讨论这一行，也未做「只给 patch 加」的消融，因此页面对「固定身份偏置」的表述标注为对设计的解读，而非实验结论。附录 D.4 没有比较固定正弦与可学习表，不能声称二者等价。相对位置一项：Table 8 里 0.64032 低于 1D 的 0.64206，即本文相对位置没有收益；相对位置偏置成为常规做法是后续视觉 Transformer（如 Swin）的工作，不能记在 ViT 头上。",
          "componentId": "s05-pos-embed",
          "moduleId": "2.3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "第 3 章 · Transformer 编码器",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "编码器块与深度",
          "desc": "点块内组件看形状，拖动层数看 class token 如何吸收全图。",
          "componentId": "s06-encoder"
        }
      ],
      "scenes": [
        {
          "id": "s06-encoder",
          "title": "编码器块与深度：y = LN(z_L⁰)",
          "goal": "理解 pre-LN 加残差的结构，以及为什么 class token 一层就能拿到全图信息。",
          "summary": "每层是 LN→MSA→残差、LN→MLP→残差，形状始终 (N+1)×D；class token 的输出经 LN 作为图像表示。",
          "interaction": "点击 LayerNorm / MSA / MLP / 残差查看说明；拖动层数滑块观察收敛。",
          "next": "这个模型内部到底在看什么？",
          "notes": "依据 page 4 Eq.2–4：z′ℓ = MSA(LN(zℓ−1)) + zℓ−1，zℓ = MLP(LN(z′ℓ)) + z′ℓ，y = LN(z0L)；page 3 §3.1 指出 LN 在每个子层之前、残差在每个子层之后，MLP 两层带 GELU。ViT-B 是 12 层、D=768、MLP 3072、12 头（Table 1）。右侧收敛曲线是示意模型（每层向整图平均色混合 25%），只用来表达「全局混合一层即达」，真实各层注意力权重并不均匀。Pre-LN：§3.1 原文「Layernorm is applied before every block」，与原始 Transformer 把 LN 放在残差相加之后（Post-LN）相反；图上两个 LN 都画在子层之前，左上角有 Pre-LN 旁注。「Pre-LN 更深层更好训、对 warmup 不敏感」是结构层面的通用结论，论文未做 Pre/Post 对照实验。",
          "componentId": "s06-encoder",
          "moduleId": "3.1"
        },
        {
          "id": "s07-attention-inspect",
          "title": "模型自己学出了二维拓扑",
          "goal": "用位置嵌入相似度说明二维结构是从数据里长出来的，不是手工设计的。",
          "summary": "位置嵌入的余弦相似度呈行列结构：同一行/列更相似，相邻 patch 更相似 —— 这也解释了手工 2-D 编码为何没有额外收益。",
          "interaction": "点底部折叠附录，查看 Figure 7 的左右两图（投影滤波器、注意力距离）。",
          "next": "换分辨率、换输入前端，序列会怎么变？",
          "notes": "原图 page 9 Figure 7（中）。左图（28 个主成分）与右图（ViT-L/16 注意力距离）属拓展证据，已收进页面底部折叠附录，主线不展示。§4.5 的结论：部分头在最低层就覆盖大部分图像，注意力距离随深度增加；hybrid 里低层局部性更弱。论文只给趋势，未给逐层逐头读数，页面不显示具体数值。",
          "componentId": "s07-attention-inspect"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "第 4 章 · 分辨率、微调与混合架构",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "分辨率与位置插值",
          "desc": "拖动分辨率与块边长，看序列长度和位置表的变化。",
          "componentId": "s08-resolution"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "混合架构",
          "desc": "切换输入前端，看 token 数、算力与精度的实测关系。",
          "componentId": "s09-hybrid"
        }
      ],
      "scenes": [
        {
          "id": "s08-resolution",
          "title": "提高分辨率与位置嵌入插值",
          "goal": "理解微调时提高分辨率为什么会拉长序列，以及位置表为什么必须插值。",
          "summary": "patch 边长不变时分辨率越高 token 越多；预训练位置表按原图坐标做 2D 双线性插值后再相加。",
          "interaction": "拖动分辨率滑块（224→384），切换「保持 16 / 放大到 32」。",
          "next": "如果输入前端不是原始像素呢？",
          "notes": "依据 page 4 §3.2：微调时移除预训练头，接零初始化 D×K 线性层；提高分辨率时保持 patch 大小，序列变长，预训练位置嵌入按原图位置做 2D 插值，并指出分辨率调整与切块是仅有的人工注入 2D 结构之处。page 14 Table 4：微调默认 384 分辨率、batch 512、cosine 衰减；ImageNet 结果用的是 512/518（§4.1）。384/32=12 → 144 个 token，这解释了为什么「放大块」并不等于保持序列长度。",
          "componentId": "s08-resolution",
          "moduleId": "4.1"
        },
        {
          "id": "s09-hybrid",
          "title": "混合架构：卷积特征图当序列",
          "goal": "看清卷积前端带来多少收益，以及在什么规模下这个收益消失。",
          "summary": "把 ResNet 特征图按 1×1 取块进 Transformer，小算力时略优，模型放大后与纯 ViT 无差别。",
          "interaction": "在纯 ViT / R50+B16 / R50+B32 之间切换，观察 token 数与散点位置。",
          "next": "那到底需要多少数据才能撑起这种「几乎没有先验」的模型？",
          "notes": "依据 page 4 §3.1 Hybrid Architecture：输入序列可由 CNN 特征图构成，patch 可为 1×1（即展平特征图空间维）。实测取自 page 16 Table 6：R50+ViT-B/32 84.90 @106 exaFLOPs，R50+ViT-B/16 85.58 @274，纯 ViT-B/16 84.15 @224；三点都是 JFT-300M 预训练、ImageNet 微调后 top-1。§4.4 的总结是 hybrid 在小预算略优、大模型时差距消失。hybrid 名称末尾数字是 ResNet 总下采样率，不是 patch 边长。",
          "componentId": "s09-hybrid",
          "moduleId": "4.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "第 5 章 · 规模决定成败",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "预训练数据量",
          "desc": "切换三个预训练集，看大模型何时开始占优。",
          "componentId": "s10-data-scale"
        },
        {
          "kind": "module",
          "id": "5.2",
          "title": "算力与精度：只留两条结论",
          "desc": "用三个关键配置判断同等算力下谁更划算。",
          "componentId": "s11-compute-curve"
        }
      ],
      "scenes": [
        {
          "id": "s10-data-scale",
          "title": "预训练数据量与模型规模",
          "goal": "看懂「规模压过先验」这句话的定量前提。",
          "summary": "同一族的 B/16 与 L/16：1.3M 上大模型低 1.38 分，14M 上高 1.18 分，303M 上高 2.97 分。",
          "interaction": "在 ImageNet / ImageNet-21k / JFT-300M 之间切换。",
          "next": "除了数据，算力投入的回报怎么衡量？",
          "notes": "数值取自 page 15 Table 5（对应正文 Figure 3）：384 分辨率微调后的 ImageNet top-1。ImageNet 预训练：B/16 77.91、L/16 76.53；ImageNet-21k：83.97、85.15；JFT-300M：84.15、87.12。Table 5 里 ViT-L/32 在 ImageNet-21k 上只有 80.99（同族 B/32 是 81.28）：patch 32 本身在 I21k 上就退化，页面因此只画 B/16 与 L/16 这一对同族模型。JFT-300M 是内部数据集，外部无法复现。正文 §4.3 的结论是：小数据上卷积先验更有用，大数据上学出来的模式足够甚至更好。",
          "componentId": "s10-data-scale",
          "moduleId": "5.1"
        },
        {
          "id": "s11-compute-curve",
          "title": "算力与精度：只留两条结论",
          "goal": "用三个关键配置判断同等算力下谁更划算。",
          "summary": "从 18 个配置里只留 3 个点：同精度下 ViT 少用约 2.5× 算力；小预算时 hybrid 略优。",
          "interaction": "点右侧两条结论，看散点上对应的高亮。",
          "next": "这些优势在主结果表里是什么量级？",
          "notes": "全部点取自 page 15 Table 6（JFT-300M 预训练 7 epoch，ImageNet top-1，单位 exaFLOPs）：ViT-B/16 84.15 @224、R50+ViT-B/16 85.58 @274、ResNet152x2 84.97 @563。按「只留关键对比」删去其余配置；§4.4 的 2–4× 是 5 个数据集平均，hybrid 优势只在 1000 exaFLOPs 以内成立。ViT-H/14（88.08 @4262）超出横轴范围，未画。",
          "componentId": "s11-compute-curve",
          "moduleId": "5.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "第 6 章 · 结果与边界",
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "什么条件下该用 ViT",
          "desc": "按数据量与算力点选，得到该场景下的选型结论与依据。",
          "componentId": "s13-choose"
        }
      ],
      "scenes": [
        {
          "id": "s12-results",
          "title": "与同期 SOTA：三条对照",
          "goal": "在同一协议下同时读精度与预训练算力。",
          "summary": "ViT-H/14 88.55，预训练 2.5k core-days；BiT-L 87.54 要 9.9k，Noisy Student 88.4/88.5 要 12.3k。",
          "interaction": "看右侧三条对照，注意精度与算力是两个轴。",
          "next": "这些结论在什么条件下成立？",
          "notes": "数值取自 page 6 Table 2（微调后 top-1，三次 run 均值）；ImageNet 用 512/518 分辨率并做 Polyak 平均 0.9999。按「压缩参数」要求，只保留 ImageNet 一列与三个模型，不再罗列 5 模型 × 4 数据集的整表。Noisy Student 原文写 88.4/88.5，页面照原样保留，未合并成单值。",
          "componentId": "s12-results"
        },
        {
          "id": "s13-choose",
          "title": "什么条件下该用 ViT",
          "goal": "把论文结论转成可复用的选型判断，并记住它的边界。",
          "summary": "数据少先用 ResNet；数据多、算力大时 ViT 最划算；小预算下 hybrid 略优。",
          "interaction": "在「数据量 × 算力」2×2 网格里点选一格，读取对应结论与依据。",
          "next": "",
          "notes": "结论全部由已核对数字推出：小数据行引 Table 5（77.91 vs 76.53）；小预算行引 Table 6（84.90 vs 80.73）；大数据大算力行引 Table 2（88.55 / 2.5k core-days）。正则设置见 Table 3（ImageNet 行：weight decay 0.3、dropout 0.1）；§4.3 另提到扫过 label smoothing，但全文未给数值。边界：论文只做图像分类，检测/分割未验证（§5 明确列为 future work），自监督仅初步（79.9%，比从头高 2 点、比监督低 4 点，§4.6）。「数据少」两格下方的旁注补充：论文摘要把结论限定在「without strong regularization」，配合 CutMix / MixUp / AugReg 一类强增广，ImageNet 规模的 ViT 也能站住（DeiT、AugReg 等后续工作），只是小数据上卷积的局部先验天然更占优势 —— 旁注不是论文实验，而是对结论边界的说明。",
          "componentId": "s13-choose",
          "moduleId": "6.1"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "s02-receptive": "./thumbnails/s02-receptive.jpg",
    "s05-pos-embed": "./thumbnails/s05-pos-embed.jpg",
    "s06-encoder": "./thumbnails/s06-encoder.jpg",
    "s07-attention-inspect": "./thumbnails/s07-attention-inspect.jpg",
    "s08-resolution": "./thumbnails/s08-resolution.jpg",
    "s09-hybrid": "./thumbnails/s09-hybrid.jpg",
    "s10-data-scale": "./thumbnails/s10-data-scale.jpg",
    "s11-compute-curve": "./thumbnails/s11-compute-curve.jpg",
    "s12-results": "./thumbnails/s12-results.jpg",
    "s13-choose": "./thumbnails/s13-choose.jpg",
    "s03-patch-embed": "./thumbnails/s03-patch-embed.jpg",
    "s04-class-token": "./thumbnails/s04-class-token.jpg"
  }
};
