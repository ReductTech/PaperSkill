import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  },
  "meta": {
    "titleEn": "Grounding Everything in Tokens for Multimodal Large Language Models",
    "titleZh": "GETok：用二维空间词表，让多模态大模型原生理解图像位置",
    "venue": "arXiv 2512.10554 · CVPR 2026",
    "authors": "Xiangxuan Ren, Zhongdao Wang, Liping Hou, Pin Tang, Guoqing Wang, Chao Ma",
    "affiliation": "上海交通大学 · 华为中央研究院",
    "domain": "多模态大模型 · 视觉定位与分割",
    "coreProblem": "自回归 MLLM 依赖逐位数字或一维编号输出坐标，不仅 token 冗长，还破坏了二维空间的拓扑连续性。",
    "coreInsight": "不改模型架构，只在词表中扩展 32×32 个 grid token 和 10 个 offset/<DELETE> token：先粗定位，再迭代自修正，兼顾精度与效率。",
    "keywords": [
      "Grid Token",
      "Offset Token",
      "二维空间词表",
      "迭代自修正",
      "GRPO 强化学习",
      "指代分割"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "常规做法：逐位数字坐标",
      "desc": "坐标拆成十几个字符输出，错一位就可能偏移半张图。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "GETok：Grid Token + Offset 精修",
      "desc": "先用二维网格词元粗定位，再用偏移词元微调或删除错点。",
      "componentId": "cover-compare"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "一、坐标表示的失真",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "为什么 MLLM 定位别扭：四种空间编码方案对比",
          "desc": "切换四种空间表示，对比序列长度与结构短板",
          "componentId": "g01-ways"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "数字分词悖论：199 写成 200 错三位，写成 999 却只错一位",
          "desc": "拖动预测值，实时对比真实空间距离与逐位交叉熵惩罚",
          "componentId": "g02-digits"
        }
      ],
      "scenes": [
        {
          "id": "g01-ways",
          "title": "为什么 MLLM 定位别扭：四种空间编码方案对比",
          "goal": "同样表示一个目标框，纯文本坐标要耗费约 13 个 token，而 GETok 的二维 grid token 只需 2 个，且原生保留二维拓扑。",
          "summary": "对比文本坐标、图块索引、一维分格与二维网格词元的长度与拓扑保留度",
          "interaction": "切换四种空间表示方案，对比示例输出与 token 消耗",
          "next": "纯文本坐标最常见，但它隐藏着一个致命的训练误差悖论。",
          "notes": "出处：§1 第 2 段与图 2：(a) 文本坐标（Qwen2.5-VL）约 13 token；(b) Patch 索引（ClawMachine）约 9 token，受编码器网格束缚且纹理与几何纠缠；(c) 1D bin（Pix2Seq）4 token，一维索引难以平滑反映二维拓扑；(d) GETok 2D grid token 仅 2 token。",
          "componentId": "g01-ways",
          "moduleId": "m1",
          "thumbnail": "./thumbnails/g01-ways.jpg"
        },
        {
          "id": "g02-digits",
          "title": "数字分词悖论：199 写成 200 错三位，写成 999 却只错一位",
          "goal": "逐位预测数字时，交叉熵只看字符匹不匹配，完全不懂几何距离——离真值只差 1 像素反而比差 800 像素罚得更重。",
          "summary": "文本坐标的逐位损失与真实欧氏距离严重背离",
          "interaction": "拖动预测值滑块或点击快捷数值，对比空间距离与错位数",
          "next": "要彻底消除分词失真，就要让词表本身自带二维坐标结构。",
          "notes": "出处：图 2(a)：真值 x1=199，x2=200，x3=999，交叉熵 L(x3−x1) < L(x2−x1)，与真实空间距离完全相反；§1 指出文本坐标存在语法开销与分词偏差。",
          "componentId": "g02-digits",
          "moduleId": "m2",
          "thumbnail": "./thumbnails/g02-digits.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "二、二维网格词表",
      "modules": [
        {
          "kind": "module",
          "id": "m3",
          "title": "Grid Token：在词表中直接嵌入 n × n 二维空间锚点",
          "desc": "点击画布任意网格，观察四邻域索引与拓扑对应关系",
          "componentId": "g03-grid"
        },
        {
          "kind": "module",
          "id": "m4",
          "title": "一套词表通吃四类任务：点、框、折线与掩码分割",
          "desc": "切换四种定位格式，查看对应的 token 序列与画布渲染",
          "componentId": "g04-formats"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "免训练数据转换：贪心算法将掩码压缩成最少 grid token",
          "desc": "逐步尝试候选格点，观察 IoU 增长曲线与筛选逻辑",
          "componentId": "g05-greedy"
        }
      ],
      "scenes": [
        {
          "id": "g03-grid",
          "title": "Grid Token：在词表中直接嵌入 n × n 二维空间锚点",
          "goal": "GETok 不修改自回归架构，只在词表中扩展 n × n 个可学习词元 <grid i,j>，让每个词天然携带行列位置与邻域关系。",
          "summary": "32×32 网格词元直接把二维空间嵌入语言词表",
          "interaction": "点击左图任意格子，查看对应的 grid token 及其上下左右邻域",
          "next": "有了原生二维空间词元，各种异构定位任务就能统一成同一种语法。",
          "notes": "出处：§3.1：T_grid = {<grid i,j> | i, j ∈ {0,…,n−1}}；§4.1 默认 n=32（1024 个新词元）；§1 强调无需修改自回归框架。演示图采用 16×16 以便交互点选。",
          "componentId": "g03-grid",
          "moduleId": "m3",
          "thumbnail": "./thumbnails/g03-grid.jpg"
        },
        {
          "id": "g04-formats",
          "title": "一套词表通吃四类任务：点、框、折线与掩码分割",
          "goal": "点是 1 个格点，框是左上+右下 2 个格点，折线按序排列，分割则输出少量关键格点再交由现成 SAM 还原精细掩码。",
          "summary": "单一空间词表统一 Point / Box / Polyline / Mask 四种输出",
          "interaction": "切换四种定位格式，观察输出序列长度与可视化几何",
          "next": "分割标注原本是像素级掩码，训练前怎样自动转成几个 grid token？",
          "notes": "出处：图 1(a)、图 3（<box>、<pl>、<seg> 语法）；§3.3.1 与图 7 说明由 SAM 将预测点/框转为掩码；表 1 确认 GETok 不训练专用 Mask Decoder。",
          "componentId": "g04-formats",
          "moduleId": "m4",
          "thumbnail": "./thumbnails/g04-formats.jpg"
        },
        {
          "id": "g05-greedy",
          "title": "免训练数据转换：贪心算法将掩码压缩成最少 grid token",
          "goal": "先用格点提示 SAM 生成候选区域，再按与真值掩码的 IoU 降序贪心合并——只有能推高并集 IoU 的格点才被保留。",
          "summary": "免训练贪心筛选，自动把海量分割掩码转为精简 grid token 序列",
          "interaction": "逐步点击“试下一块”，同时观察右侧 IoU 阶梯爬升曲线",
          "next": "32×32 网格虽然紧凑，但颗粒度偏粗；直接加密网格又会让词表暴涨，怎么破？",
          "notes": "出处：§3.2.1、图 5、式 (1)：以 n² 格点提示 SAM 得到候选掩码，按 IoU 降序贪心加入直至并集满足阈值。全自动、无需训练。演示在 100×100 栅格上实时计算并集 IoU。",
          "componentId": "g05-greedy",
          "moduleId": "m5",
          "thumbnail": "./thumbnails/g05-greedy.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "三、偏移精修与两阶段 GRPO",
      "modules": [
        {
          "kind": "module",
          "id": "m6",
          "title": "用 10 个 Offset Token 撬动 4 倍有效分辨率",
          "desc": "操作 3×3 方向盘与删除键，体验局部半格微调与词表节省",
          "componentId": "g06-offset"
        },
        {
          "kind": "module",
          "id": "m7",
          "title": "Propose-and-Refine：第二轮回看自己的预测并自我纠错",
          "desc": "切换两轮预测，点击任意格点查看对应的偏移或删除指令",
          "componentId": "g07-refine"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "偏移监督构造：按离边界远近划分四类空间区域",
          "desc": "点击任意格点或开启全图热力分层，查看四类区域的真值标签",
          "componentId": "g08-regions"
        },
        {
          "kind": "module",
          "id": "m9",
          "title": "两阶段 GRPO：先学落点准确，再专门奖励“改得更好”",
          "desc": "切换两个 RL 阶段；拖动关键点数 mp 观察密度奖励曲线",
          "componentId": "g09-rl"
        }
      ],
      "scenes": [
        {
          "id": "g06-offset",
          "title": "用 10 个 Offset Token 撬动 4 倍有效分辨率",
          "goal": "与其把词表从 1024 暴增到 4096（64×64），不如只新增 9 个半格偏移词元加 1 个 <DELETE>——用 10 个词换来等效 64×64 精度。",
          "summary": "1024 + 10 个词元即可达到 64×64 有效精度，省下 3062 个词表槽位",
          "interaction": "点击右侧 3×3 偏移方向键或 <DELETE>，观察红点如何精修",
          "next": "这 10 个偏移词元不仅提升分辨率，还解锁了多轮自修正能力。",
          "notes": "出处：§3.1：T_offset = {<OFF δu,δv>} ∪ {<DELETE>}，δu,δv ∈ {−1,0,1}；§1 与 §4.1 说明 32² 网格配 10 个偏移词元达到 64² 有效精度。",
          "componentId": "g06-offset",
          "moduleId": "m6",
          "thumbnail": "./thumbnails/g06-offset.jpg"
        },
        {
          "id": "g07-refine",
          "title": "Propose-and-Refine：第二轮回看自己的预测并自我纠错",
          "goal": "第一轮用 grid token 给出粗略提议，第二轮让模型检视上轮输出，用 offset token 把边缘点拉进目标、用 <DELETE> 剔除错点。",
          "summary": "把一次性盲猜升级为“粗提议 → 自我纠错”的两轮迭代推理",
          "interaction": "切换两轮视图，或直接点击图上任意红/绿点查看单个点的修正指令",
          "next": "模型怎么学会哪些点该挪、哪些点该直接删掉？关键在四类训练区域的划分。",
          "notes": "出处：图 1(b)、图 4、图 7：红点为 grid token 提议，蓝线为 offset 偏移，绿点为精修结果；§1 指出 <DELETE> 支持迭代剔除错误预测。",
          "componentId": "g07-refine",
          "moduleId": "m7",
          "thumbnail": "./thumbnails/g07-refine.jpg"
        },
        {
          "id": "g08-regions",
          "title": "偏移监督构造：按离边界远近划分四类空间区域",
          "goal": "作者按与目标边界的相对位置把格点分为 Inside、Ring、Far 与 Hard-Delete 四类，分别绑定静止、向内偏移或删除标签。",
          "summary": "四类边界区域构建清晰偏移监督，采样重点向边界环带倾斜",
          "interaction": "点击左图任意格子或勾选全图分层热力图，查看对应偏移真值",
          "next": "冷启动 SFT 打好底子后，作者进一步引入两阶段 GRPO 强化学习。",
          "notes": "出处：§3.2.2：Inside → <OFF0,0>；Ring（边界外环）→ 非零偏移；Far 与 Hard-Delete → <DELETE>；采样偏向 Inside 与 Ring。虫子旁难删点为教学示意。",
          "componentId": "g08-regions",
          "moduleId": "m8",
          "thumbnail": "./thumbnails/g08-regions.jpg"
        },
        {
          "id": "g09-rl",
          "title": "两阶段 GRPO：先学落点准确，再专门奖励“改得更好”",
          "goal": "阶段一用格式、不重复、掩码、框和点数密度奖励优化落点；阶段二专门奖励修正后的 IoU 净增益，防止模型偷懒躺平不挪点。",
          "summary": "双阶段几何感知 GRPO，将落点探索与迭代精修解耦优化",
          "interaction": "切换两个阶段；在阶段一拖动关键点数量 mp 观察奖励峰值",
          "next": "整套“二维词表 + 偏移精修 + 两阶段 GRPO”在基准测试上究竟赢了多少？",
          "notes": "出处：§3.3 与图 6：从 SFT 冷启动开始两阶段 GRPO。阶段一奖励含格式、不重复、SAM 掩码分段奖励、框 IoU/L1、点数平衡项 (1−e^(−m_p/5) − 0.02m_p)；阶段二含格式、逐点 +1/0/−1、框与掩码 IoU 增益，仅训 200 步（§4.1）。",
          "componentId": "g09-rl",
          "moduleId": "m9",
          "thumbnail": "./thumbnails/g09-rl.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "四、实验验证与帕累托优势",
      "modules": [
        {
          "kind": "module",
          "id": "m10",
          "title": "指代分割（RES）：GETok-R1 均分 72.7，登顶同类方法",
          "desc": "切换 SFT 与 RL 组，点击模型行展开 5 个子集详细得分",
          "componentId": "g10-res"
        },
        {
          "kind": "module",
          "id": "m11",
          "title": "指代定位（REC）：标准越严优势越大，Acc@0.8 领先 1.9",
          "desc": "切换 Acc@0.5 与 Acc@0.8，看偏移词元在高精度下的拉分效应",
          "componentId": "g11-rec"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "帕累托前沿：32×32 + 偏移词在精度与 token 成本上完胜 64×64",
          "desc": "点击散点气泡，直观比较四种分辨率配置的精度、词表与序列长度",
          "componentId": "g12-resolution"
        },
        {
          "kind": "module",
          "id": "m13",
          "title": "自动驾驶落地：7 项视觉理解全线涨点，车道线召回大幅提升",
          "desc": "点击 7 项任务哑铃图中的任意行，同时对照车道线 F1 提升",
          "componentId": "g13-drive"
        },
        {
          "kind": "module",
          "id": "m14",
          "title": "全篇复盘：五步闭环与两题随堂直觉自测",
          "desc": "点选五步链路或切换随堂自测，检验对 GETok 的核心理解",
          "componentId": "g14-summary"
        }
      ],
      "scenes": [
        {
          "id": "g10-res",
          "title": "指代分割（RES）：GETok-R1 均分 72.7，登顶同类方法",
          "goal": "无论 SFT 还是 RL，GETok 均领先底座与同类强基线；且加入偏移精修后，两组分别再稳涨 +1.0 与 +1.5。",
          "summary": "SFT 均分 68.2，RL 均分 72.7；偏移精修稳定贡献 +1.0 / +1.5",
          "interaction": "切换 SFT / RL 分组，点击左侧任意模型查看各基准拆分得分",
          "next": "分割表现突出，再看纯方框定位任务（REC）在严格阈值下的差距。",
          "notes": "出处：表 1（SFT 组 10 列平均，RL 组 5 列平均）：SFT 组 Qwen2.5-VL 65.7 → GETok-SFT-grid 67.2 → GETok-SFT 68.2；RL 组 VisionReasoner 70.7 → GETok-R1-grid 71.2 → GETok-R1 72.7。",
          "componentId": "g10-res",
          "moduleId": "m10",
          "thumbnail": "./thumbnails/g10-res.jpg"
        },
        {
          "id": "g11-rec",
          "title": "指代定位（REC）：标准越严优势越大，Acc@0.8 领先 1.9",
          "goal": "在宽松的 Acc@0.5 下各模型咬得很紧；一旦切到要求高精度的 Acc@0.8，GETok 领先底座 1.9 分，其中偏移词元独揽 +1.0。",
          "summary": "RefCOCO 系列 8 划分均值：Acc@0.5 +1.6，严格标准 Acc@0.8 +1.9",
          "interaction": "切换宽松（IoU≥0.5）与严格（IoU≥0.8）标准，对比涨幅变化",
          "next": "为什么选 32×32 配偏移词，而不是直接把网格切到 64×64？看帕累托散点。",
          "notes": "出处：表 2（RefCOCO/+/g 8 划分均值）：Acc@0.5 Qwen2.5-VL-7B 86.6 → GETok-SFT 88.2；Acc@0.8 70.9 → GETok-grid 71.8 → GETok-SFT 72.8。",
          "componentId": "g11-rec",
          "moduleId": "m11",
          "thumbnail": "./thumbnails/g11-rec.jpg"
        },
        {
          "id": "g12-resolution",
          "title": "帕累托前沿：32×32 + 偏移词在精度与 token 成本上完胜 64×64",
          "goal": "把四种网格方案画在“每掩码 token 数 × 严格定位精度”二维平面上：32×32 + 10 偏移词以四分之一的词表、更短序列拿下了最高精度。",
          "summary": "32×32 + 偏移词以 1034 词表、9.2 token/掩码击败 64×64（4096 词表、14.6 token）",
          "interaction": "点击散点图中的任意气泡，对比词表开销、序列长度与双任务精度",
          "next": "走出通用学术基准，这套空间词表放到真实自动驾驶场景好不好用？",
          "notes": "出处：表 3：16×16（256 词 / 5.2 token / REC 68.9 / RES 66.2）；32×32（1024 / 8.7 / 70.9 / 67.2）；64×64（4096 / 14.6 / 71.2 / 67.1）；32×32+offset（1034 / 9.2 / 72.6 / 68.2）。",
          "componentId": "g12-resolution",
          "moduleId": "m12",
          "thumbnail": "./thumbnails/g12-resolution.jpg"
        },
        {
          "id": "g13-drive",
          "title": "自动驾驶落地：7 项视觉理解全线涨点，车道线召回大幅提升",
          "goal": "在自动驾驶内部评测中，用 GETok 词元替代画框视觉提示，7 项理解任务全部提升（交通标志颜色 +12.24），车道线召回从 0.47 跃至 0.65。",
          "summary": "7 项驾驶理解任务全面领先，车道线折线检测 F1 从 0.48 升至 0.58",
          "interaction": "在左侧 7 项任务哑铃图上点击任意行，右侧同步对照车道线指标",
          "next": "最后用五步闭环收束全篇，并可做两题随堂自测。",
          "notes": "出处：§4.4、表 4 与表 5（作者内部驾驶数据集）：交通标志颜色 71.43→83.67（+12.24），静态障碍物分类 81.69→89.64；车道线 P/R/F1 从 0.49/0.47/0.48 提升至 0.52/0.65/0.58。",
          "componentId": "g13-drive",
          "moduleId": "m13",
          "thumbnail": "./thumbnails/g13-drive.jpg"
        },
        {
          "id": "g14-summary",
          "title": "全篇复盘：五步闭环与两题随堂直觉自测",
          "goal": "回顾 GETok 如何用“二维网格词表 + 偏移自修正 + 两阶段 GRPO”打通统一空间定位，右侧可切换两道直觉小测验。",
          "summary": "五步核心脉络 + 使用边界 + 两题随堂自测",
          "interaction": "点击左侧五步闭环或切换“随堂自测”答题",
          "next": "",
          "notes": "使用边界归纳：精细掩码仍依赖现成 SAM（图 7a）；RL 仅在 REC/RES/推理分割上验证（§4.1）；驾驶测试集为内部数据（§4.4）。",
          "componentId": "g14-summary",
          "moduleId": "m14",
          "thumbnail": "./thumbnails/g14-summary.jpg"
        }
      ]
    }
  ]
};
