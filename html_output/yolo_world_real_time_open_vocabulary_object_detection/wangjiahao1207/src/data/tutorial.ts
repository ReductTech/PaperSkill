import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "YOLO-World: Real-Time Open-Vocabulary Object Detection",
    "titleZh": "YOLO-World：把开放词表装进实时检测器",
    "venue": "arXiv 2401.17270v3 · 腾讯 AI Lab / ARC Lab / 华中科技大学",
    "authors": "Tianheng Cheng, Lin Song, Yixiao Ge, Wenyu Liu, Xinggang Wang, Ying Shan",
    "affiliation": "腾讯 AI Lab · ARC Lab（腾讯 PCG）· 华中科技大学电信学院",
    "domain": "开放词表目标检测",
    "coreProblem": "",
    "coreInsight": "能力早就有，缺的是速度：融合搬进 PAN，零样本 35.4 AP / 52 FPS",
    "keywords": [
      "开放词表检测",
      "RepVL-PAN",
      "重参数化",
      "实时推理",
      "小目标漏检"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "闭架取书",
      "desc": "只有三块分类牌，牌子上没写的词，架上就当没有",
      "componentId": "yolo-hero-old"
    },
    "newMethod": {
      "title": "实时照词取书",
      "desc": "词先编码好，边取边看，来一位读者不必重翻目录",
      "componentId": "yolo-hero-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "动机：能力有了，速度没有",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "闭集天花板",
          "desc": "传统 YOLO 的类别在训练时固定，词表外的东西不在检索范围里。",
          "componentId": "yolo-closed-shelf"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "三条路线的位置",
          "desc": "GLIP 与 Grounding DINO 已经证明能照词找物，但都停在 0.1–2 FPS；YOLO-World 要的是同一件事的实时版。",
          "componentId": "yolo-gap"
        }
      ],
      "scenes": [
        {
          "id": "s01",
          "title": "分类牌上没写的，架上就没有",
          "goal": "先说清传统 YOLO 的硬边界：类别在训练时就固定了。",
          "summary": "左边三排书架各挂一块分类牌，右边是读者报的四个词；点「文学」那一排被框出，点「园艺」三排一起变暗。",
          "interaction": "点右侧任意词条：命中分类牌时对应那排被绿框框住并点亮，词表外的词让整架变暗并给出红字。",
          "next": "既然开放词表早有人做，为什么还要再做一个？",
          "notes": "闭集定义见 p1 §1 与 p3 Figure 2(a)；「词表外找不到」是定义的直接推论，本页不引用性能数字。四个词为教学设定。",
          "componentId": "yolo-closed-shelf",
          "moduleId": "1.1"
        },
        {
          "id": "s02",
          "title": "能力早就有，缺的是速度",
          "goal": "把 GLIP、Grounding DINO、YOLO-World 放进同一张速度-精度图，看清动机：不是不会，是太慢。",
          "summary": "横轴 FPS（对数）、纵轴 LVIS 零样本 AP；左侧红区是 0.1–10 FPS，右侧绿区才是实时档。",
          "interaction": "点任意圆点：右侧显示骨干、参数量、FPS 与一句判断；绿色虚线标出 DetCLIP 与 YOLO-World 的同精度、约 20 倍速度差。",
          "next": "要把开放词表塞进 YOLO，需要加什么？",
          "notes": "数值取 Table 2（LVIS minival Fixed AP，单卡 V100、无 TensorRT）：GLIP-T 26.0@0.12、GLIPv2-T 29.0@0.12、GD-T 25.6@1.5、DetCLIP-T 34.4@2.3、YOLO-World-L 35.4@52.0。20× 见 p6 §4.2 正文。",
          "componentId": "yolo-gap",
          "moduleId": "1.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "装进 YOLO 的三件套",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "总装图",
          "desc": "YOLOv8 主干出三层特征，CLIP 只编码一次词表，RepVL-PAN 在每一层各融合一次。",
          "componentId": "yolo-arch"
        }
      ],
      "scenes": [
        {
          "id": "s03",
          "title": "三件套：主干、CLIP、RepVL-PAN",
          "goal": "建立整张装配图：图像走三层特征，词只编码一次，然后在每一层各融合一次。",
          "summary": "左边输入图进主干，分出 X3/X4/X5；右边 W 从顶部经总线送进三层 T-CSPLayer；三层输出汇到 I-Pooling 再回写 W。",
          "interaction": "点任意一层：右侧显示该层 stride、格子数与负责的尺度；开关「文本分支」看退化成普通 YOLO 的样子。",
          "next": "两条方向相反的通路，各自在做什么？",
          "notes": "结构见 p4 Fig.3 与 p5 Fig.4；格子数按 640 输入、stride 8/16/32 推算。离线词表只编码一次；训练时每个 mosaic 仍在线组词表（p4 §3.2）。",
          "componentId": "yolo-arch",
          "moduleId": "2.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "词怎么进到每一层",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "两条通路",
          "desc": "RepVL-PAN 里有两条方向相反的通路：词去改图像特征，图像也回来改词。",
          "componentId": "yolo-two-paths"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "文本引导的 CSPLayer",
          "desc": "把词算成逐位置的门控，乘回多尺度特征，同一套卷积核就能跟着词换取景。",
          "componentId": "yolo-tcsp"
        },
        {
          "kind": "module",
          "id": "3.3",
          "title": "Image-Pooling Attention",
          "desc": "三层特征各池成 3×3，共 27 个 token，用多头注意力把图像信息加回文本嵌入。",
          "componentId": "yolo-ipool"
        }
      ],
      "scenes": [
        {
          "id": "s04",
          "title": "一条把词推进图像，一条把图像推回词",
          "goal": "先分清两条方向相反的通路，再分别拆开看。",
          "summary": "左边一叠词卡、右边三排书脊，中间虚线框是 RepVL-PAN；两条箭头可单独开关。",
          "interaction": "分别开关「文本 → 图像」与「图像 → 文本」：前者让相关书脊被点亮，后者让卡片上的词被改写成更贴合这批书的说法。",
          "next": "「文本 → 图像」具体怎么把词变成权重？",
          "notes": "结构对应 p4 §3.3 与 p5 Fig.4。两条通路的命名沿用论文的 T→I（Text-guided CSPLayer）与 I→T（Image-Pooling Attention）。箭头为示意，不表示具体张量形状。",
          "componentId": "yolo-two-paths",
          "moduleId": "3.1"
        },
        {
          "id": "s05",
          "title": "同一条公式，在三层各算一遍",
          "goal": "看懂 max-sigmoid 门控：词决定每个位置要不要亮，以及为什么要在每一层都算。",
          "summary": "书架前悬挂词卡与一束光，光柱所到之处书脊被提亮；右侧是 13 个位置的门控柱与最大值读数。",
          "interaction": "拖动「词卡位置」扫过书架，门控柱与书脊亮度随之变化；关掉「文本引导」，所有位置权重变回同一个值。",
          "next": "只让词去改图像，词自己会不会跟不上？",
          "notes": "公式与 max-sigmoid 见 p4 Eq.(2) §3.3：X′l = Xl · δ(max_{j∈{1..C}}(XlWjᵀ))ᵀ。门控曲线与亮度为教学示意，不是论文可视化。",
          "componentId": "yolo-tcsp",
          "moduleId": "3.2"
        },
        {
          "id": "s06",
          "title": "先看一圈书架，再回头改卡片",
          "goal": "理解 I-Pooling Attention 为什么需要，以及 27 个 token 从哪来。",
          "summary": "三层书架各盖一个 3×3 取景框，右侧是 27 个方点组成的 token 阵列和一张词卡。",
          "interaction": "点任意一个取景格：该格的图像信息进入注意力，卡片上的词被加上更具体的限定；关掉「图像改写文本」，卡片不再变化。",
          "next": "词和书都准备好了，怎么判断这一框该配哪个词？",
          "notes": "见 p5 Eq.(3) §3.3：三层各 3×3 共 27 个 token，W′ = W + MHA(W, X̃, X̃)。卡片被改写的具体措辞为教学示意。",
          "componentId": "yolo-ipool",
          "moduleId": "3.3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "框和词怎么打分",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "区域-文本打分",
          "desc": "对象嵌入与词嵌入先各自 L2 归一化，点积后再加可学习的缩放与偏移，才是分类用的相似度。",
          "componentId": "yolo-match"
        }
      ],
      "scenes": [
        {
          "id": "s07",
          "title": "框贴住了，名字才配得上",
          "goal": "让学习者感受「框的位置」如何改变它和每个词的相似度。",
          "summary": "桌上三本书，一个绿色取书框可以左右拖动；右侧三根条形是这一框与三个词的分数。",
          "interaction": "拖动绿框到某本书上：框与书重合时对应词的得分最高；框偏离越多，正确词的得分被别的词抢走。",
          "next": "训练完了，部署时这些词还要一直带着吗？",
          "notes": "公式见 p4 Eq.(1)：s=α·L2(e)·L2(w)ᵀ+β，α、β 可学习。页面里的 4 维嵌入与 α=12 是教学设定，不是论文权重。",
          "componentId": "yolo-match",
          "moduleId": "4.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "部署：把词烤进权重",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "离线词表与重参数化",
          "desc": "把用户给的词提前编码好，再把词嵌入重参数化进卷积或线性层，部署时不再需要文本编码器。",
          "componentId": "yolo-reparam"
        }
      ],
      "scenes": [
        {
          "id": "s08",
          "title": "出库前，把词贴到书脊上",
          "goal": "理解 prompt-then-detect 与重参数化带来的部署差异。",
          "summary": "左边一车待出库的书，右边是索引卡与 CLIP 文本编码器；下方是 FPS 与参数两栏读数。",
          "interaction": "点「把词贴到书脊上」：卡片收起、每本书脊出现词条、编码器变灰标注已移除，FPS 与参数同时换成重参数化后的数值。",
          "next": "这么轻的模型，我们自己测下来怎么样？",
          "notes": "p4 §3.3 与 p7 Table 2 表注：重参数化版本去掉文本编码器。52.0 FPS（48M）为结构化版本，17.6 FPS（110M）为原始版本，均在单张 V100、无 TensorRT 下测。换词表仍需重新编码一次。",
          "componentId": "yolo-reparam",
          "moduleId": "5.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "我们自己的对照实验",
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "实验设置",
          "desc": "同一套权重、同一批图、统一阈值 0.25，只换测试组：稀有物体、小目标、大物体。",
          "componentId": "yolo-exp-setup"
        },
        {
          "kind": "module",
          "id": "6.2",
          "title": "三条观察",
          "desc": "推理速度优势明显、大物体稳定、图钉与硬币这类小目标容易漏。",
          "componentId": "yolo-exp-result"
        }
      ],
      "scenes": [
        {
          "id": "s09",
          "title": "我们怎么测：一个阈值，三组样本",
          "goal": "把这次对照实验的条件说清楚：同一套权重、同一批图，只换测试组。",
          "summary": "左侧是统一设置与 0.25 阈值条，右侧三组（稀有物体 / 小目标 / 大物体）的定义与判据。",
          "interaction": "拖动阈值滑块：看 0.25 落在哪、往两边调会往哪个方向偏；按钮可一键回到 0.25。",
          "next": "三组看下来，差别在哪？",
          "notes": "阈值 0.25 为本次实验设定；阈值高低带来的误检/漏检方向是阈值的通用性质，不是实测曲线。三组的定义与判据按本次实验口径写。",
          "componentId": "yolo-exp-setup",
          "moduleId": "6.1"
        },
        {
          "id": "s10",
          "title": "快是真快，大物体稳，小目标会漏",
          "goal": "把三条观察分开说，避免用一句「效果好 / 不好」糊过去。",
          "summary": "三栏：速度（对数条对比）、大物体（框稳定）、小目标（图钉、硬币漏检）；底部一行交代稀有组。",
          "interaction": "静态页；速度一段标注论文口径，观察一段标注为本次定性记录。",
          "next": "小目标为什么会漏？",
          "notes": "速度为论文 Table 2 口径（V100 无 TensorRT），不是本次实测；大物体与小目标为本次定性观察。稀有组只做定性记录，论文侧参考 APr 27.6 对 APf 38.0。本次三组的量化数值尚未记录，页内不代填。",
          "componentId": "yolo-exp-result",
          "moduleId": "6.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "两个猜想",
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "猜想的几何起点",
          "desc": "物体在特征图上的边长等于像素边长除以 stride；到了 P5，图钉常常不到一格。",
          "componentId": "yolo-small-obj"
        },
        {
          "kind": "module",
          "id": "7.2",
          "title": "提示词与文本向量",
          "desc": "同一个物体，换一种说法，w 就变了，s=α·L2(e)·L2(w)ᵀ+β 也跟着变。",
          "componentId": "yolo-prompt"
        }
      ],
      "scenes": [
        {
          "id": "s11",
          "title": "猜想一：高层特征里，它不到一格",
          "goal": "用 stride 的算术解释「为什么可能漏」，同时说清这还只是猜想。",
          "summary": "左边 1:1 输入局部，右边 P3/P4/P5 三排格点，覆盖格数随 stride 下降。",
          "interaction": "拖动「图钉边长」：看它在三层各覆盖几格，什么时候掉到 1 格以下。",
          "next": "除了位置，还有什么会让分数变？",
          "notes": "物体在特征图上的边长 = 像素边长 ÷ stride，这是几何事实；8/16/32 来自 YOLOv8 的下采样倍率。「高层特征辨识度不足导致漏检」是本次猜想，尚无逐层可视化证据。",
          "componentId": "yolo-small-obj",
          "moduleId": "7.1"
        },
        {
          "id": "s12",
          "title": "猜想二：换个说法，分数就变了",
          "goal": "说明提示词如何改变文本向量，从而改变匹配分数。",
          "summary": "左边同一个框与物体，右边三张词卡与条形，0.25 竖线横穿三行。",
          "interaction": "点任意词卡：看分数在阈值两侧跳，以及判定随之翻转。",
          "next": "三条路线各自把词放在哪一步？",
          "notes": "公式见 p4 Eq.(1)；条形数值为示意，用来看排序变化方向，不是实测相似度。「提示词影响匹配」与公式形式一致，本次未做系统实验。",
          "componentId": "yolo-prompt",
          "moduleId": "7.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "三条路线的取舍",
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "机制对照",
          "desc": "GLIP 在 neck 做区域-文本对齐，Grounding DINO 贯穿编解码器做语言引导，YOLO-World 把融合搬进 PAN。",
          "componentId": "yolo-routes"
        },
        {
          "kind": "module",
          "id": "8.2",
          "title": "速度与召回",
          "desc": "速度、开放描述的通用性、小目标召回，三个角不可能同时拿满。",
          "componentId": "yolo-tradeoff"
        }
      ],
      "scenes": [
        {
          "id": "s13",
          "title": "三条路线，差在「词」放在哪一步",
          "goal": "横向对比三条路线的融合位置与词的编码时机，理解速度差的来源。",
          "summary": "三列管线图：GLIP 融合在 neck，Grounding DINO 贯穿编码器与解码器，YOLO-World 在 PAN；下方列检测器、文本编码器、词的时机。",
          "interaction": "点任意一列：高亮该路线，并显示它的强项与短板。",
          "next": "那具体到场景，该怎么选？",
          "notes": "机制据 p2 §2 与各方法原文：GLIP 把检测当短语定位、ATSS + Swin-T；Grounding DINO 把 grounded pre-training 接进 DINO 的 Transformer；YOLO-World 融合在 PAN 并用 CLIP。速度取 Table 2。",
          "componentId": "yolo-routes",
          "moduleId": "8.1"
        },
        {
          "id": "s14",
          "title": "速度、通用性、小目标，三个角拿不满",
          "goal": "把取舍落到场景：什么情况下选谁，以及哪一角我们还没测。",
          "summary": "左侧三角（速度 / 开放描述 / 小目标召回）标出三条路线，小目标一角标为未测；右侧三个场景与推荐。",
          "interaction": "点任意场景：下方给出理由，说明为什么不选另外两条。",
          "next": "那这套方法的边界到底在哪？",
          "notes": "小目标召回一角标注「这次没测」——本次没有做 GLIP / Grounding DINO 的小目标对照，不能替它们下结论。场景建议是工程判断，不是论文结论。",
          "componentId": "yolo-tradeoff",
          "moduleId": "8.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "边界",
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "能力、代价与误读",
          "desc": "实时是真的，小目标弱也是真的；别把 Fixed AP 与普通 AP 混着比。",
          "componentId": "yolo-limits"
        }
      ],
      "scenes": [
        {
          "id": "s15",
          "title": "它能框出你说的，但不保证是你要的",
          "goal": "收束全篇：能力、代价与容易误读的口径。",
          "summary": "三栏列出能做到、要付的代价、别误读的三件事，右侧一张小静物收束主题。",
          "interaction": "无交互，静态页。",
          "next": "回到你自己的场景：什么该先给词表，什么该直接微调？",
          "notes": "数字来自 Table 2/6/7/8 与 p8 §4.4；「别误读」三条指比较口径与本教程的概括，不是论文原句。",
          "componentId": "yolo-limits",
          "moduleId": "9.1"
        }
      ]
    }
  ]
};
