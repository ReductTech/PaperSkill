import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "affiliation": "Queensland University of Technology；University of Sydney",
    "authors": "Alex Bewley, Zongyuan Ge, Lionel Ott, Fabio Ramos, Ben Upcroft",
    "coreInsight": "SORT：先用卡尔曼滤波按匀速模型预测每条轨迹的下一位置，再以 IoU 为成本用匈牙利算法做全局最优一对一指派——只用边界框的几何信息，关联速度达到 260 Hz。",
    "coreProblem": "检测器每帧只给出一堆没有身份的边界框；怎样在线、实时地把它们连成一条条带编号的轨迹？",
    "domain": "计算机视觉 · 多目标跟踪",
    "keywords": [
      "多目标跟踪",
      "卡尔曼滤波",
      "匈牙利算法",
      "IoU",
      "数据关联",
      "轨迹管理"
    ],
    "titleEn": "Simple Online and Realtime Tracking",
    "titleZh": "简单在线实时跟踪（SORT）",
    "venue": "ICIP 2016"
  },
  "hero": {
    "newMethod": {
      "componentId": "sort-cover",
      "desc": "只用框的位置与大小：预测每条轨迹的落点，再做一对一指派。两只狗交叉而过，编号纹丝不乱——关联快到 260 Hz。",
      "title": "SORT：卡尔曼预测 + IoU 匈牙利指派"
    },
    "oldMethod": {
      "componentId": "sort-cover",
      "desc": "逐个目标记外貌、保留多种假设慢慢裁决：精度不差，却慢到跟不上实时画面，交叉后还容易认错。",
      "title": "复杂关联：外观建模与多假设裁决"
    }
  },
  "chapters": [
    {
      "id": "chap-1",
      "kind": "chapter",
      "modules": [
        {
          "componentId": "sort-problem",
          "desc": "翻看三帧监控快照，在标签消失后猜身份，体会只靠框无法确定谁是谁。",
          "id": "1.1",
          "kind": "module",
          "title": "照片里的身份问题"
        },
        {
          "componentId": "sort-pipeline",
          "desc": "在同一只狗身上走完一帧的四步：预测、计算 IoU、匈牙利指派、更新与管理。",
          "id": "1.2",
          "kind": "module",
          "title": "一帧之内的四步"
        }
      ],
      "scenes": [
        {
          "componentId": "sort-problem",
          "goal": "翻看三帧快照并在标签消失后猜一次身份，体会检测框本身不带身份。",
          "id": "sort-problem",
          "interaction": "点「下一帧」推进快照；第 3 帧点「狗 A / 狗 B」猜高亮框的身份，立即得到对错反馈。",
          "moduleId": "1.1",
          "next": "把猜身份这件事变成算法：一帧之内的四步",
          "notes": "出处：论文 §1——检测器逐帧给出边界框，跟踪的本质是数据关联；论文明确只用框的位置与大小、不用外貌。类比边界：学习者猜身份时其实偷用了花色与走向记忆，SORT 没有这些信息；反馈中已点明。两只狗的位置为教学排布，非论文数据。",
          "summary": "检测框没有身份，交叉之后认错人",
          "title": "检测框没有身份：数据关联问题"
        },
        {
          "componentId": "sort-pipeline",
          "goal": "按顺序走完一帧的四步处理，并说出每一步的输入与输出。",
          "id": "sort-pipeline",
          "interaction": "点步骤条或「下一步」，观察预测框、IoU 交叠、配对连线与校正标记依次出现。",
          "moduleId": "1.2",
          "next": "第一步的细节：匀速模型怎样预测",
          "notes": "出处：论文 §3 总览与 §3.2–§3.4——检测、状态传播、数据关联、轨迹寿命管理是 SORT 的四个组成部分。IoU = 0.72 由图中两框几何实际算得（等大框水平错位 20 像素）。单狗简化了关联场景；多目标指派在第 3 章展开。",
          "summary": "预测 → IoU → 指派 → 更新/管理",
          "title": "一帧之内的四步：SORT 的处理流程"
        }
      ],
      "title": "01 · 问题与框架"
    },
    {
      "id": "chap-2",
      "kind": "chapter",
      "modules": [
        {
          "componentId": "sort-predict",
          "desc": "调速度、逐帧外推，看预测框与真实位置的误差；打开转弯开关看匀速模型怎样失效。",
          "id": "2.1",
          "kind": "module",
          "title": "卡尔曼预测：按匀速模型外推"
        },
        {
          "componentId": "sort-state",
          "desc": "逐个点选七维状态的分量并调整它，观察当前框与下一帧框怎样随之改变。",
          "id": "2.2",
          "kind": "module",
          "title": "七维状态向量"
        }
      ],
      "scenes": [
        {
          "componentId": "sort-predict",
          "goal": "用「新位置 = 当前位置 + 速度」亲手外推三帧，并说出匀速假设失效的条件。",
          "id": "sort-predict",
          "interaction": "拖动 u̇、v̇ 滑块，点「预测下一帧」逐帧外推；打开「突然转弯」开关后对比误差变化。",
          "moduleId": "2.1",
          "next": "把状态写全：七维向量里每一项管什么",
          "notes": "出处：论文 §3.2——线性匀速模型 + 卡尔曼滤波；没配上检测时只预测、配上时校正。玩具模型用精确算术演示预测-校正循环，真实滤波还维护协方差，本页未模拟。转弯时误差数值由页面几何算得，是教学演示而非论文数据；「匀速模型是较差的预测器」是论文 §3.4 的原话。",
          "summary": "预测 = 位置 + 速度；转弯时立刻露馅",
          "title": "匀速预测：卡尔曼滤波怎样给出下一帧的框"
        },
        {
          "componentId": "sort-state",
          "goal": "说清七个分量各自的含义，并解释为什么状态是 7 维而不是 8 维。",
          "id": "sort-state",
          "interaction": "点选分量行，用滑块调整它，观察当前框与下一帧预测框的变化；r 的滑块被锁定并给出原因。",
          "moduleId": "2.2",
          "next": "有了预测框，怎样和检测框配对：IoU 成本矩阵",
          "notes": "出处：论文 §3.2 的状态方程 x = [u, v, s, r, u̇, v̇, ṡ]ᵀ，宽高比视为恒定。面积 s 在页面中以等比缩放的框面积表示，ṡ 以每帧面积变化百分比演示，均为教学化呈现；分量定义与「无 ṙ」严格按论文。",
          "summary": "位置四项 + 速度三项，宽高比恒定所以没有 ṙ",
          "title": "七维状态向量：一条轨迹要记什么"
        }
      ],
      "title": "02 · 运动模型与预测"
    },
    {
      "id": "chap-3",
      "kind": "chapter",
      "modules": [
        {
          "componentId": "sort-iou",
          "desc": "拖动检测框改变重叠，实时算出成本矩阵的每个 IoU，并用 IOU_min 门槛作废低重叠配对。",
          "id": "3.1",
          "kind": "module",
          "title": "IoU 成本矩阵"
        },
        {
          "componentId": "sort-hungarian",
          "desc": "在 3×3 矩阵上亲手配对并与贪心、匈牙利两种选法比总和，理解全局最优指派。",
          "id": "3.2",
          "kind": "module",
          "title": "匈牙利指派：全局最优"
        }
      ],
      "scenes": [
        {
          "componentId": "sort-iou",
          "goal": "亲手算出成本矩阵的一列 IoU，并说明门槛 IOU_min 起什么作用。",
          "id": "sort-iou",
          "interaction": "拖动绿色检测框 D 在两个预测框之间移动，观察矩阵数值与有效配对实时变化；再拖动 IOU_min 滑块看哪些格子被作废。",
          "moduleId": "3.1",
          "next": "有了矩阵，怎样一次选出整套最优配对",
          "notes": "出处：论文 §3.3——成本为检测框与所有预测框之间的 IoU 距离，并设最低 IoU 门槛 IOU_min 拒绝低重叠指派。页面中 IoU 由框几何精确计算；IOU_min 的数值 0.3 是论文链接的官方开源实现默认值，论文正文只给出了符号 IOU_min，已在符号提示中注明。",
          "summary": "成本就是重叠程度，低于门槛的配对直接作废",
          "title": "IoU 成本矩阵：配对的代价怎么算"
        },
        {
          "componentId": "sort-hungarian",
          "goal": "构造一例贪心次优的指派，并说出匈牙利算法「最优」的确切含义。",
          "id": "sort-hungarian",
          "interaction": "点矩阵格子逐对配对（每行每列最多一对），与「贪心选法」「匈牙利最优」两个预设对比总 IoU。",
          "moduleId": "3.2",
          "next": "配不上的框和等不到框的轨迹怎么办：轨迹管理",
          "notes": "出处：论文 §3.3——指派由匈牙利算法最优求解。3×3 矩阵的数值为教学示例（已在本页说明规则），贪心总和 1.82 与最优总和 2.24 由矩阵数值直接算得；算法、门槛与一对一约束均为论文机制。左侧连线图为示意，不与矩阵数值做几何对应。",
          "summary": "贪心总和 1.82，全局最优 2.24",
          "title": "匈牙利指派：为什么要全局最优"
        }
      ],
      "title": "03 · 数据关联"
    },
    {
      "id": "chap-4",
      "kind": "chapter",
      "modules": [
        {
          "componentId": "sort-birth",
          "desc": "逐帧看小狗通过三帧试用期拿到编号，而一帧的误检响动被丢弃。",
          "id": "4.1",
          "kind": "module",
          "title": "新建轨迹与试用期"
        },
        {
          "componentId": "sort-death",
          "desc": "让狗在灌木丛后丢一帧，观察 T_Lost = 1 如何删除轨迹并使重现目标换上新身份。",
          "id": "4.2",
          "kind": "module",
          "title": "删除轨迹与身份更换"
        }
      ],
      "scenes": [
        {
          "componentId": "sort-birth",
          "goal": "说清新轨迹被确认输出的条件，以及试用期挡住的是什么。",
          "id": "sort-birth",
          "interaction": "点「下一帧」逐帧推进，观察小狗的连续命中计数、编号发放与误检框的消失。",
          "moduleId": "4.1",
          "next": "轨迹的另一端：丢失一帧会被删除",
          "notes": "出处：论文 §3.4——与已有轨迹重叠低于 IOU_min 的检测用于初始化新轨迹（速度置零、速度协方差取大值），新轨迹经历试用期以积累证据、防止追踪误检。论文正文对试用期只作定性描述；「连续 3 帧」是论文链接的官方开源实现默认值 min_hits = 3，本页按该默认值演示，校验时请注意这一来源差别。",
          "summary": "连续命中 3 帧才发编号，一闪而过的误检被挡下",
          "title": "新轨迹的诞生：试用期"
        },
        {
          "componentId": "sort-death",
          "goal": "说清 T_Lost = 1 的删除规则、它的两个理由，以及目标重现时换新身份的后果。",
          "id": "sort-death",
          "interaction": "逐帧让狗钻进灌木丛丢失一帧，观察轨迹删除与新轨迹建立；再切换 T_Lost = 2 的教学演示做对照。",
          "moduleId": "4.2",
          "next": "机制讲完，看证据：精度先取决于检测器",
          "notes": "出处：论文 §3.4——轨迹连续 T_Lost 帧未被检测到即终止，全部实验 T_Lost = 1；理由是匀速模型预测能力差、本文不处理重识别，且早删有利于效率；目标重现时以新身份恢复跟踪。T_Lost = 2 的分支明确标注为教学演示、非论文设置。页面时序按「丢失当帧计数即达上限」呈现。",
          "summary": "丢 1 帧即删，重现时已是「新狗」",
          "title": "轨迹的消亡：T_Lost = 1 与身份更换"
        }
      ],
      "title": "04 · 轨迹管理"
    },
    {
      "id": "chap-5",
      "kind": "chapter",
      "modules": [],
      "scenes": [
        {
          "componentId": "sort-detector",
          "goal": "用同一跟踪器换三种检测器的对照，说明检测质量如何决定跟踪上限。",
          "id": "sort-detector",
          "interaction": "点选 ACF / Faster R-CNN(ZF) / Faster R-CNN(VGG16)，观察 SORT 与 MDP 的 MOTA 条形变化与差值读数。",
          "next": "把 SORT 放进全体跟踪器里：精度与速度的位置",
          "notes": "出处：论文 Table 1 及 §3.1、§4 开头——验证集（同 [12] 的划分），检测器为 ACF 与 FrRCNN 两种骨干，只保留置信度 > 50% 的行人框；MOTA 越高越好。SORT 三档 15.1/24.0/34.0、MDP 三档 24.0/22.6/33.5 均按原表；+18.9 与摘要「up to 18.9%」一致。本页为证据页，无核心方法模块。",
          "summary": "跟踪器不变，MOTA 随检测器从 15.1 涨到 34.0",
          "title": "检测器决定上限：只换检测器的对照实验"
        },
        {
          "componentId": "sort-results",
          "goal": "在精度与速度两个维度上给 SORT 定位，并说清 260 Hz 的口径。",
          "id": "sort-results",
          "interaction": "点「开始比较」让 MOTA 条形生长到原表数值；对照左侧论文图 1 的散点读 SORT 的位置。",
          "next": "最后一章：这套极简机制在哪里会失败",
          "notes": "出处：论文 Table 2（MOTChallenge 2015 测试集，11 条序列，真值不公开；检测器为 FrRCNN(VGG16)）、§4.2 与 §4.3、图 1。条形仅取表中在线方法与最接近的批处理方法 NOMT；完整数值（含 MOTP 72.1、FP 7318、FN 32615、ID sw 1001、Frag 1764）见原表。260 Hz 为跟踪环节在单核 i7 2.5 GHz、16 GB 内存上的速度，不含检测器，摘要称比其他先进跟踪器快 20 倍以上。图 1 为原图裁剪，保留了坐标轴、图例与图注。",
          "summary": "在线方法 MOTA 最高，关联速度 260 Hz",
          "title": "精度与速度：SORT 站在什么位置"
        }
      ],
      "title": "05 · 实验与证据"
    },
    {
      "id": "chap-6",
      "kind": "chapter",
      "modules": [
        {
          "componentId": "sort-limits",
          "desc": "逐帧看两只狗斜向交叉、编号随位置互换，归纳 SORT 的三条边界与论文给出的改进方向。",
          "id": "6.1",
          "kind": "module",
          "title": "遮挡交叉与身份互换"
        }
      ],
      "scenes": [
        {
          "componentId": "sort-limits",
          "goal": "用交叉场景解释 ID switch 的成因，并说出 SORT 的三条边界各来自论文哪处。",
          "id": "sort-limits",
          "interaction": "点「下一帧」让两只狗斜向交叉，观察交叉帧的 IoU 比较与交叉后编号互换；右侧对照三条边界。",
          "moduleId": "6.1",
          "next": "",
          "notes": "出处：论文 §1（只用框几何、不用外貌，遮挡处理被有意省略）、§3.3（IoU 在短时遮挡下的行为）、§3.4（重现换新身份）、§5（未来工作：重识别与检测-跟踪紧耦合）、表 2（ID sw 1001）。交叉帧的 IoU 数值 0.62/0.55 为教学示意，已在页面文案中标注；互换机制（指派只依据 IoU）与失败模式本身均有论文依据。结尾判断句为本教程的归纳，非论文原话。",
          "summary": "编号跟着位置走，交叉之后互换身份",
          "title": "局限：只看位置的代价"
        }
      ],
      "title": "06 · 局限与边界"
    }
  ]
};
