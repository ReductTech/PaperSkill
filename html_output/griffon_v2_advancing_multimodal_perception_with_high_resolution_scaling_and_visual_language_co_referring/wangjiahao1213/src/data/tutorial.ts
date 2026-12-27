import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Griffon v2: Advancing Multimodal Perception with High-Resolution Scaling and Visual-Language Co-Referring",
    "titleZh": "把框写成一句话：生成式定位的三条主线",
    "venue": "ICCV 2025 · 中科院自动化所 / 国科大 / 鹏城实验室 等",
    "authors": "Yufei Zhan, Shurong Zheng, Yousong Zhu, Hongyin Zhao, Fan Yang, Ming Tang, Jinqiao Wang",
    "affiliation": "中国科学院自动化研究所 等",
    "domain": "多模态视觉语言 · 生成式目标定位",
    "coreProblem": "",
    "coreInsight": "检测器吐向量，生成式吐句子。三条主线：坐标用什么尺子、框数谁来定、分数从哪来——Griffon v2 是这三条线的样本。",
    "keywords": [
      "坐标表示",
      "相对与绝对",
      "无检测头",
      "免训练打分",
      "误差分类"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "预排 N 个槽位",
      "desc": "检测头先把 N 个 query 摆好，再逐个填框、打分、丢掉多余的",
      "componentId": "gv-hero-classic"
    },
    "newMethod": {
      "title": "把框念成一句话",
      "desc": "自回归一个一个念，用 & 串起来，念几个是几个，念完就停",
      "componentId": "gv-hero-sentence"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "坐标怎么被说出口",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "锚点：v1 的写法",
          "desc": "归一化的三位小数、用 & 串成一句、句子里没有分数。整篇都从这条写法长出来。",
          "componentId": "gv-v1-anchor"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "三种记法",
          "desc": "百分比、真实像素、专用坐标 token：从零结构改动到连词表都改。",
          "componentId": "gv-coord-ways"
        },
        {
          "kind": "module",
          "id": "1.3",
          "title": "相对 vs 绝对",
          "desc": "相对扛缩放但不知道真实尺寸，绝对精度高但一缩放就失效。",
          "componentId": "gv-abs-rel"
        },
        {
          "kind": "module",
          "id": "1.4",
          "title": "v2 增量：固定网格",
          "desc": "不管原图多大都先缩到 1022，相对坐标才落在一个稳定的格子上。",
          "componentId": "gv-token-math"
        }
      ],
      "scenes": [
        {
          "id": "s01",
          "title": "v1 的写法：一句话就是一个框",
          "goal": "整篇的锚点：坐标是怎么被写进句子的",
          "summary": "归一化的三位小数、& 当分隔符、整串里没有一个分数——三条约定各有代价。",
          "interaction": "点三张卡片，看少掉这一条约定的后果",
          "next": "换一种记法，代价换在哪里",
          "notes": "锚点页。写法出自 Griffon（ECCV 2024, arXiv 2311.14552）§3.2 的统一表示与 §3.4 的免训练打分；v2 在 Suppl §3 明确 building upon the framework introduced in Griffon-13B，输出格式未变，只新增 REG 与计数。串里的坐标逐字取自本文 Fig.1 的客厅场景（potted plant / tv / chair / person），但这一串是 v2 的输出，不是 v1 的原始结果——锚点讲的是写法，不是某一版的成绩。三位小数在 Suppl §3 写作 normalized 3-precision coordinates。",
          "componentId": "gv-v1-anchor",
          "moduleId": "1.1"
        },
        {
          "id": "s02",
          "title": "三种记法，三种代价",
          "goal": "百分比、像素、专用 token 的轻重轴",
          "summary": "格里芬写比例、千问写像素、优图把坐标做成 token：改动量从左到右递增。",
          "interaction": "点卡片或轴上的点，看这条路要动哪里",
          "next": "先挑最要命的差别：缩放",
          "notes": "三条记法对照。格里芬：Fig.1 / Fig.7 的 expr-[x1,y1,x2,y2]，Suppl §3 写明 normalized 3-precision coordinates；no special tokens or specialized heads 见 §3.1 与 Abstract。千问 2.5-VL：绝对像素 + <|box_start|> / <|box_end|> 边界符，出自其技术报告与官方实现，本文只在 Table 2 / 3 / 4 把它当对手、不描述其输出格式。优图系按课堂口径记录，本次未核到可公开引用的原文，页面已标示意，不作论文证据。",
          "componentId": "gv-coord-ways",
          "moduleId": "1.2"
        },
        {
          "id": "s03",
          "title": "相对扛缩放，绝对扛精度",
          "goal": "为什么鱼与熊掌不可兼得",
          "summary": "画布一缩放，相对坐标纹丝不动，绝对坐标就滑走了；但相对坐标永远不知道这张纸印了多大。",
          "interaction": "拖缩放滑块，看两个框各自怎么变",
          "next": "v2 怎么把这条短板补上一截",
          "notes": "相对/绝对的权衡是本页的教学模型，不是论文实验。论文只在 §3.1 说坐标以文本数值输出、Suppl §3 说坐标是归一化三位小数；不知道真实尺寸、换分辨率失效属于推论，页面用缩放演示，不冒充论文结论。1 px / 8 px 是 0.001 × 边长的算术（1022 与 8000）。",
          "componentId": "gv-abs-rel",
          "moduleId": "1.3"
        },
        {
          "id": "s04",
          "title": "把相对坐标钉在固定网格上",
          "goal": "v2 用 1022 → 1369 token 换一个稳定的坐标系",
          "summary": "不管原图多大都先缩到 1022：73 格按 2 并格剩 37 格，37² = 1369；不并格就是 5329，越过 4096。",
          "interaction": "拖边长、切换并格步长，看网格与 token 数一起变",
          "next": "坐标系定了，接下来是框数",
          "notes": "公式出自 §3.2 Eq.(1) 与 §4.1：token 数与输入尺寸、步长二次相关；1022 → 1369 token、1024(patch16) → 1024 token 均为原文数值。固定坐标系是本页的推论：图先被缩到 1022，所以 0.561 总落在同一格——论文没有这样表述，但这是相对坐标在 v2 里能稳定工作的前提。",
          "componentId": "gv-token-math",
          "moduleId": "1.4"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "不数框，念到停",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "槽位 vs 句子",
          "desc": "检测器先定 N 个 query，生成式念一句算一个：框数由内容决定，不由结构决定。",
          "componentId": "gv-no-head"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "v2 增量：四种指法",
          "desc": "说名字、报坐标、递截图、拿别处的样品，共用同一条输出句子。",
          "componentId": "gv-four-refers"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "v2 增量：样品一个 token",
          "desc": "截图进 CLIP 只取 [CLS]：代表这一类，而不是这一块像素。",
          "componentId": "gv-region-token"
        }
      ],
      "scenes": [
        {
          "id": "s05",
          "title": "不数框：念到停为止",
          "goal": "生成式为什么不需要预设 N 个 query",
          "summary": "槽位是“先有位置再找内容”，句子是“找到内容才写位置”；前者要 N，后者念完就停。",
          "interaction": "拖 N 看漏检与空转；点按钮让句子一个一个长出来",
          "next": "指代怎么塞进同一条句子",
          "notes": "免检测头出自 §3.1（eschews the use of special tokens and specialized heads）与 Abstract；& 串接出自 Suppl §3。N 个 query 是 DETR 系检测器的常识，本文不做这项对比实验，左侧只是对照示意、不是论文数据；右侧 6 个框的坐标取自 Fig.1 的客厅串（取了其中 6 个），同样是教学设定。Table 2 里 Pix2Seq 300 轮、DETR 500 轮可作“检测写成序列”的旁证。",
          "componentId": "gv-no-head",
          "moduleId": "2.1"
        },
        {
          "id": "s06",
          "title": "四种指法，同一套输出",
          "goal": "v2 把四种指代都塞进同一条句子",
          "summary": "说名字、报门牌、递样品、拿别处的样品，区别只在 <region> 里塞的是什么。",
          "interaction": "点四种指法，看它的输入句子与输出",
          "next": "样品到底塞几个向量",
          "notes": "四种问法的例句与输出格式取自 Fig.1 与 Fig.2(b)、Fig.7；报门牌的坐标与答案取自 Fig.4 的 REG 示例（[0.349,0.209,0.546,0.744] → an orange container...），不另造句子。报门牌最准但坐标是人给的，是本页判断；论文只说明支持坐标输入。",
          "componentId": "gv-four-refers",
          "moduleId": "2.2"
        },
        {
          "id": "s07",
          "title": "样品只留一个 token",
          "goal": "为什么只取 [CLS]，不把整块 patch 塞进去",
          "summary": "16×16 个 patch 只留 1 个 [CLS]：类别级指代更稳，也给指令与输出省下位置。",
          "interaction": "切换“只取 [CLS]”与“全部 patch”，看序列长度与后果",
          "next": "框念出来了，可它没有分数",
          "notes": "region encoder 为 EVA-CLIP-L/14@224（§3.3），224/14=16 即 16×16 patch；只取 [CLS] 的理由与类别级指代原话出自 §3.3。256 与 1 是论文的结构事实，序列总长度的估算为教学示意。",
          "componentId": "gv-region-token",
          "moduleId": "2.3"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "分数从念字的笃定度里来",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "免训练打分",
          "desc": "没有置信度头，就把标签与坐标的 token 概率连乘，再取几何平均。",
          "componentId": "gv-score"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "v2 增量：看得清",
          "desc": "分辨率决定一块细节能活到模型里多少像素；v2 的补法是把整张看全。",
          "componentId": "gv-ceiling"
        },
        {
          "kind": "module",
          "id": "3.3",
          "title": "v2 增量：缩印机",
          "desc": "插值编码器 + 3×3 步长 2 卷积 + 5120→5120 线性层，一步把 5329 格压到 1369 token。",
          "componentId": "gv-projector"
        },
        {
          "kind": "module",
          "id": "3.4",
          "title": "v2 增量：换压法",
          "desc": "同样压到固定长度，resampler 9.6 mAP、步长卷积 28.4。",
          "componentId": "gv-resampler"
        }
      ],
      "scenes": [
        {
          "id": "s08",
          "title": "没有置信度，就把念字的概率拼起来",
          "goal": "免训练打分的公式与它防的那件事",
          "summary": "标签分与定位分各自连乘，再取几何平均；一项高一项低时，几何平均掉得更狠。",
          "interaction": "拖两个分数滑块，看总分与两种平均的差别",
          "next": "分数要可信，得先看得清",
          "notes": "打分公式出自 Griffon v1 §3.4（Eq.2–4，q=0.5 的几何平均）；v2 §4.2 只有一句 calculate the confidence score for each prediction following [53]，没有自己的打分消融。+2.3 是 v1 Table 5 的数：无评分 20.9、只用定位分 22.2、两项都用 23.2，设定是 v1 的 COCO 检测，不是 v2。两个连乘长度不同（标签若干 token、坐标固定四个），分数不是校准概率、只能排序——这是本页的提醒，论文未讨论。",
          "componentId": "gv-score",
          "moduleId": "3.1"
        },
        {
          "id": "s09",
          "title": "看得清，才念得准",
          "goal": "分辨率如何把细节挡在模型外面",
          "summary": "整张图边长翻一倍，token 数翻四倍；所以不是想多大就多大，输入长度只给到 4096。",
          "interaction": "拖动滑块改输入边长，看局部像素数与整图 token 数一起变",
          "next": "那这台缩印机长什么样",
          "notes": "左侧局部占比 6% 是本页的教学设定，用来说明几何关系；论文 §1 点名的三种失败是区域问答无依据、字符任务小字认错、密集计数偏。token 数按 patch 14、步长 2 的真实公式计算：448→256、1022→1369，与 §4.1 的 1369 一致。三条补救路（784 / 762 / 896、4096 上限）出自 §3.2，本页不再单开一页。",
          "componentId": "gv-ceiling",
          "moduleId": "3.2"
        },
        {
          "id": "s10",
          "title": "缩印机的三个部件",
          "goal": "整张图是怎么变成 1369 个词的",
          "summary": "编码器出 73×73×1024，卷积按步长 2 并格并升到 5120 通道，线性层再投到 5120 维词空间。",
          "interaction": "点三块中的任意一块，看这一步的输入输出与作用",
          "next": "为什么不用现成的 resampler",
          "notes": "Table 10 明确：Convolution 卷积 kernel 3 / stride 2 / padding 1 / 1024→5120，Linear 5120→5120。位置嵌入插值出自 §3.1。缩印有损是本页补充的判断，论文未展开——这也是第 1 章“绝对坐标知道真实尺寸、相对坐标不知道”的另一面。",
          "componentId": "gv-projector",
          "moduleId": "3.3"
        },
        {
          "id": "s11",
          "title": "换一种压法，差 18.8 个点",
          "goal": "投影器的选择为什么不是小事",
          "summary": "Flamingo 式 resampler 9.6 mAP、显存 416G；步长卷积 28.4 mAP、显存 461M。",
          "interaction": "点柱子切换两种投影器，读它的精度、显存与原因",
          "next": "分数有了，可它只有一根轴",
          "notes": "数值取自 Table 7（Resampler 9.6/416G，ours 28.4/461M），该表在只训 COCO train2017 的设置下测得，与 Table 2 的 38.5 不是同一口径。416G 与 461M 单位不同，页面已标出，不可直接相除。",
          "componentId": "gv-resampler",
          "moduleId": "3.4"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "我的质疑：分数能不能拆",
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "两把尺子",
          "desc": "总分相同，病因可能相反：类别错还是位置偏，能不能分开量。",
          "componentId": "gv-split-score"
        }
      ],
      "scenes": [
        {
          "id": "s12",
          "title": "总分之外：能不能拆成两把尺子",
          "goal": "把 label 分与定位分分开看，指向误差分类",
          "summary": "A(0.86, 0.31) 与 B(0.31, 0.86) 总分都是 0.52，但一个该查坐标、一个该查类别。",
          "interaction": "点散点看单项分、总分与病因判定",
          "next": "回到 v2 的工程面",
          "notes": "这一页是延伸问题：论文没有做标签分/定位分的拆分，也没有误差分类实验。散点与数值是示意，不是实测。可查的只有 §4.2 的打分方式（following [53]）与 §5 之后未展开的失败分析。若要做下去，最小实验是按子集统计两项分的分布，看小目标/罕见类各自掉在哪一轴。",
          "componentId": "gv-split-score",
          "moduleId": "4.1"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "v2 的工程面 · 支撑材料",
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "三阶段训练",
          "desc": "先只训缩印机，再整机开练，最后只调听话的部分。",
          "componentId": "gv-stages"
        },
        {
          "kind": "module",
          "id": "5.2",
          "title": "12M 从哪来",
          "desc": "五组数据拼成预训练集；12M 与分项 7.9M 是两套口径。",
          "componentId": "gv-data-mix"
        },
        {
          "kind": "module",
          "id": "5.3",
          "title": "三条战线（选读）",
          "desc": "检测 38.5、计数 20.3、指代 42.0/90.0：下周再深入的结果部分。",
          "componentId": "gv-detect"
        },
        {
          "kind": "module",
          "id": "5.4",
          "title": "代价与边界（选读）",
          "desc": "小目标没赢、MERGE-BOXES 不是第一、训练 40 张 A800 天、两处口径差异。",
          "componentId": "gv-limits"
        }
      ],
      "scenes": [
        {
          "id": "s13",
          "title": "三阶段，冻不同的东西",
          "goal": "v2 的训练是怎么排的",
          "summary": "I 只训投影器；II 训练全网络但冻结区域编码器；III 冻结两个编码器，只训 LLM 与投影器。",
          "interaction": "点任意一个阶段，看这一阶段在训什么、冻什么",
          "next": "这些数据是从哪凑出来的",
          "notes": "三阶段数据量与冻结范围出自 §3.4：558K 图文对只训 down-sampling projector；12M 多任务训练全网络、region encoder 冻结；900K 指令冻结视觉编码器与 region encoder、训 LLM 与 projectors。这一页是支撑材料：主线里讲的相对坐标、四种指法、免训练打分，都在这里被固定下来。",
          "componentId": "gv-stages",
          "moduleId": "5.1"
        },
        {
          "id": "s14",
          "title": "五组数据凑出预训练集",
          "goal": "数据构成与两处口径差异",
          "summary": "Visual Genome 3.6M 占大头；计数用截图做视觉指代，另有非存在判断教它说“没有”。",
          "interaction": "点左侧任意一组，看这一组下的数据集与用途",
          "next": "训完之后到底能打多少（选读）",
          "notes": "各数据集数量逐条取自 Table 8（p12）。原文正文称六类定位任务（REC 与 REG 分开计），Table 8 按五个任务族列出，页面按表分组。原文称近 12M，而表内分项相加约 7.9M，本页已标出这一口径差异，不做换算。计数数据领域数正文写 10、附录写 11，本页不引用具体域数。",
          "componentId": "gv-data-mix",
          "moduleId": "5.2"
        },
        {
          "id": "s15",
          "title": "三条战线①：检测 38.5（选读）",
          "goal": "同分辨率、同轮次下它到底强多少",
          "summary": "38.5 mAP 只训 1 轮：FPN 37.9（12 轮）、C4 35.6、DAB-DETR 38.0；但 Pix2Seq 43.0、DETR 42.0 更高。",
          "interaction": "点任意一行，看这一行的分辨率、轮次与说明",
          "next": "换个任务：密集计数",
          "notes": "全部数值取自 Table 2（p6）。正文称 fewer training epochs and lower input resolution：轮次成立，但 Faster RCNN-FPN 同为 1022，lower resolution 只对 1333 的 DAB-DETR 成立。Pix2Seq 43.0 与 DETR 42.0 正文未点名，页面以虚线标出。APS：Griffon 19.4、FPN 20.4。",
          "componentId": "gv-detect",
          "moduleId": "5.3"
        },
        {
          "id": "s16",
          "title": "三条战线②：计数 20.3（选读）",
          "goal": "开放词表模型怎么在计数上赢专用模型",
          "summary": "MAE 20.3、NAE 0.5，对 Counting-DETR 的 23.5 / 0.6；LLM 对手 28.5–33.0。",
          "interaction": "点任意一行，看它的 MAE、NAE 与说明",
          "next": "再回到指代任务",
          "notes": "Table 3：FamNet 68.5/2.3、FSDetView 29.0/0.8、Counting-DETR 23.5/0.6、Qwen2.5-VL-7B 33.0/0.9、InternVL2.5-8B 28.5/0.9、Griffon v2 20.3/0.5。视觉指代由随机选一个样例框截图构造。选读理由：这里的赢面主要来自高分辨率与视觉指代两条设计，等主线吃透再回来看数。",
          "componentId": "gv-count",
          "moduleId": "5.3"
        },
        {
          "id": "s17",
          "title": "三条战线③：指代 42.0 与 90.0（选读）",
          "goal": "ODINW 的平均与分项为什么给出两种印象",
          "summary": "平均 42.0 比 Qwen 高 5.0，但 13 个子集里 6 个落后；Mushrooms 一项就贡献 +56.7。",
          "interaction": "点任意一个子集，看两边的值与差值",
          "next": "它到底付出了什么",
          "notes": "Table 4（p7）逐列对齐后：Rabbits 75.1/73.5、Mushrooms 63.7/7.0、PascalVOC 62.0/49.8、Packages 62.1/57.6、Shellfish 44.1/42.7、thermal 43.1/38.0、Vehicles 57.6/56.3 领先；AerialDrone 5.4/7.8、Aquarium 18.2/20.3、EgoHands 25.7/32.2、pistols 43.1/48.5、pothole 6.4/7.4、Raccoon 39.8/40.1 落后。7 领先 / 6 落后，13 个差值求和 65.1，除以 13 正是 +5.0。REC 90.0 与 G-DINO-L 52.4 出自同表。",
          "componentId": "gv-ground",
          "moduleId": "5.3"
        },
        {
          "id": "s18",
          "title": "代价写在表里（选读）",
          "goal": "哪些结论成立，哪些要打折",
          "summary": "APS 19.4 不如 FPN 20.4；MERGE-BOXES 83.1 低于 Ferret 84.8；训练约 40 张 A800 天。",
          "interaction": "点任意一条，看它的证据位置与具体数值",
          "next": "",
          "notes": "四条均有表或章节定位（页码为 PDF 页）：APS 见 Table 2（p6），MERGE-BOXES 见 Table 12（p14），训练成本见 §4 Implementation（p14），12M 与分项合计、10/11 个领域见 Table 8（p12）、§3.4 与 §1.1。训练成本原文是 about 40 NVIDIA A800 days similar to 100 patch-based Monkey with more data，未说明 100 指什么，页面不再换算成倍数。第四条措辞是要留意，不替作者判定为错误。",
          "componentId": "gv-limits",
          "moduleId": "5.4"
        }
      ]
    }
  ]
};
