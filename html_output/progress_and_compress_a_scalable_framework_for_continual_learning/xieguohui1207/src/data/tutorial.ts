import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Progress & Compress: A scalable framework for continual learning",
    "titleZh": "Progress & Compress：可扩展的持续学习框架",
    "venue": "ICML 2018 · DeepMind",
    "authors": "Jonathan Schwarz、Jelena Luketina、Wojciech M. Czarnecki、Agnieszka Grabska-Barwinska、Yee Whye Teh、Razvan Pascanu、Raia Hadsell",
    "affiliation": "DeepMind；牛津大学计算机系",
    "domain": "持续学习 · 强化学习 · 监督学习",
    "coreProblem": "顺序学习时，要么忘旧任务，要么学不进新任务；开销还随任务数膨胀。",
    "coreInsight": "把网络拆成受保护的知识库和可自由学习的活动列：白天活动列学新任务并借旧特征，夜里把它蒸馏回知识库，同时用在线 EWC 守住旧能力。",
    "keywords": [
      "持续学习",
      "灾难性遗忘",
      "知识蒸馏",
      "弹性权重巩固",
      "正迁移"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "朴素微调（单一网络）",
      "desc": "同一本本子学新科目，旧页被直接涂改。",
      "componentId": "pc-cover"
    },
    "newMethod": {
      "title": "Progress & Compress",
      "desc": "白天写草稿，夜里蒸馏进受保护的整理本。",
      "componentId": "pc-cover"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 顺序学习的困境",
      "modules": [
        {
          "kind": "module",
          "id": "m-single-book",
          "title": "守护强度与可塑性",
          "desc": "在唯一一本本子上权衡守住旧页与写进新页。",
          "componentId": "pc-c1-single-book"
        },
        {
          "kind": "module",
          "id": "m-desiderata",
          "title": "五种要求与四种方法",
          "desc": "点选方法，对照五项要求看每种做法牺牲了什么。",
          "componentId": "pc-c1-desiderata"
        }
      ],
      "scenes": [
        {
          "id": "c1-single-book",
          "title": "单一网络的守护强度权衡",
          "goal": "拖动守护力度，看旧能力与新能力如何此消彼长。",
          "summary": "只有一套参数时，守住旧页和写进新页互相排斥。",
          "interaction": "拖动 λ 滑块，观察三张旧页的墨迹、新页的书写进度和两条能力曲线",
          "next": "既然单本的任何强度都两难，就该先看清每一种旧方法牺牲了什么",
          "componentId": "pc-c1-single-book",
          "moduleId": "m-single-book",
          "notes": "生活场景：只有一本本子时，用力守护旧页，新页就写不满；松手，旧页被新内容涂改。\n\n论文依据：§1 指出 EWC 的 Fisher 罚项累积会过度约束新任务，朴素微调则会灾难性遗忘——单一网络在两种失败之间摆动。\n\n这里是教学示意：保留比例 λF/(λF+1)、可写能力 1/(1+2.6λ) 以及三页的 F 值都是为了让权衡可见而设的玩具量，不是论文里的公式或测量值。F 的真实含义是对角 Fisher 信息，下一章会以罚项形式正式出现。\n\n让学习者形成的判断：问题不在“调多大”，而在“只有一套参数”。"
        },
        {
          "id": "c1-desiderata",
          "title": "五种要求与四种方法的取舍",
          "goal": "点选一种方法，看它在五项要求上分别满足、部分满足还是不满足。",
          "summary": "没有一种旧方法能同时满足抗遗忘、正迁移、可扩展与少标签。",
          "interaction": "点击右侧方法卡，矩阵中该行高亮，底部给出一句原因和参数量",
          "next": "本文的做法是把“学”和“记”分给两个组件",
          "componentId": "pc-c1-desiderata",
          "moduleId": "m-desiderata",
          "notes": "论文依据：§1 列出五项 desiderata（抗遗忘、正向迁移、可扩展、反向迁移、无任务标签/边界），并逐一点评 EWC 与渐进网络的短板；Table 2 给出参数量（微调 217K、EWC 11,100K、渐进网络 108,000K、P&C 659K）。\n\n判定说明：✓/✗/~ 是对论文叙述的结构化解释，不是论文中的表格。其中“反向迁移”与“无任务标签”两项对四种方法都只到“部分/有条件”：渐进网络冻结旧列因而没有反向迁移；P&C 与在线 EWC 仍需察觉任务边界（§6）。\n\n生活类比：四种方法就是书架上四种本子摆法——一本反复涂改、一本加一叠便签、每科一本越叠越高、两本分工。它帮助记忆取舍，不构成证据。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 两个组件与两个阶段",
      "modules": [
        {
          "kind": "module",
          "id": "m-two-books",
          "title": "进展与压缩的交替",
          "desc": "拖动一天的转盘，看哪一本允许被改动。",
          "componentId": "pc-c2-two-books"
        },
        {
          "kind": "module",
          "id": "m-adaptors",
          "title": "横向适配器与门控 α",
          "desc": "调整逐层借用的比例，观察正迁移与过度依赖的权衡。",
          "componentId": "pc-c2-adaptors"
        }
      ],
      "scenes": [
        {
          "id": "c2-two-books",
          "title": "进展与压缩：两个组件的分工",
          "goal": "拖动一天的转盘，看白天和夜里分别允许改动哪一本本子。",
          "summary": "知识库冻结时活动列自由学习；活动列冻结时知识库才被蒸馏更新。",
          "interaction": "拖动时间转盘或点击六个时刻，观察两本本子的可写/冻结状态、蒸馏箭头与归档页数",
          "next": "白天那一半靠什么把旧经验借过来？",
          "componentId": "pc-c2-two-books",
          "moduleId": "m-two-books",
          "notes": "论文依据：§2 与 Figure 1。进展阶段：知识库固定，活动列不受约束地优化；压缩阶段：活动列蒸馏进知识库并受 EWC 保护。\n\n呈现说明：三天的循环、台灯与书架是生活化的时间轴，不是论文的实验设置。学习者在任一天抽动时间，状态都由 t 直接决定，来回拖动不会累积错误状态。\n\n要让学习者注意的关键点：知识库不是“学习新东西的地方”，而是新东西被“提交归档”的地方；这也是为什么它能被保护而不妨碍新任务。"
        },
        {
          "id": "c2-adaptors",
          "title": "横向适配器与门控 α",
          "goal": "调整每层借用的比例 α，比较相似与不同科目下的收益与风险。",
          "summary": "逐层门控让旧特征加速新任务，但借得过多会让新科目被旧写法带偏。",
          "interaction": "拖动 α 滑块，切换相似/不同科目，观察每层虚线粗细、加速效率与所需练习次数",
          "next": "学完之后，夜里怎么把新行为搬进整理本？",
          "componentId": "pc-c2-adaptors",
          "moduleId": "m-adaptors",
          "notes": "论文依据：§2.1 与 Eq (1)。h_i = σ(W_i h_{i−1} + α_i ⊙ U_i(V_i h^KB_{i−1} + c_i) + b_i)，α_i 是逐单元、可学习的门控向量，初始化自 U(0,0.1)；卷积网络里适配器用 1×1 卷积实现。\n\n重要边界：论文中 α 是由数据学习出来的，不是人工设定；教程里的“效率—练习次数”是把“迁移有帮助、过度复制会干扰”画出来的示意曲线，并非论文的测量。论文对正迁移的直接证据是 Figure 3（迷宫）与 Table 1（Atari）。\n\n类比：每层从整理本对应层夹一张复写纸；α 是这张纸的透明度。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · 压缩：蒸馏与守护",
      "modules": [
        {
          "kind": "module",
          "id": "m-distill",
          "title": "策略蒸馏与温度",
          "desc": "在两条归档路线与不同温度之间比较，理解为什么蒸馏不需要旧数据。",
          "componentId": "pc-c3-distill"
        },
        {
          "kind": "module",
          "id": "m-fisher",
          "title": "按重要性施加二次罚项",
          "desc": "调整守护强度，观察墨重的页与墨轻的页允许的改动幅度。",
          "componentId": "pc-c3-fisher"
        }
      ],
      "scenes": [
        {
          "id": "c3-distill",
          "title": "压缩阶段：从策略蒸馏而非数据回放",
          "goal": "比较抄数据与蒸馏两条路线，并调温度看“软答案”保留了什么。",
          "summary": "蒸馏传递的是三种答案上的分布，不需要保存任何旧数据。",
          "interaction": "点选两条归档路线，拖动温度 τ，观察老师的软分布、学生的分布与两者差距",
          "next": "蒸馏改变了新知识，接下来要确保它不冲掉旧知识",
          "componentId": "pc-c3-distill",
          "moduleId": "m-distill",
          "notes": "论文依据：§2.2 与 Eq (2)。压缩阶段在学生（知识库）与冻结老师（活动列）之间最小化交叉熵/ KL；温度 β 是超参数，附录 C.1 报告 Omniglot 上调到 β = 2.0 最好。论文还指出，在强化学习里蒸馏损失的尺度不依赖奖励尺度，这是它的额外优势。\n\n声明：三条答案的 logits 是为了演示而声明的小例子；KL 与偏差由它计算，不能当作论文的损失数值。\n\n教学重点：温度过低≈只用硬标签，丢掉“次选是什么”；温度过高≈分布被抹平，主次不可分。β=2 的默认值来自论文附录，不是教程选的。"
        },
        {
          "id": "c3-fisher",
          "title": "按 Fisher 重要性施加二次罚项",
          "goal": "调整守护强度，看哪些页几乎不许动、哪些页可以承担改写。",
          "summary": "二次罚项 λF(Δθ)² 让高重要性的参数几乎固定，把改动推给低重要性的参数。",
          "interaction": "拖动 λ，点击三张不同墨重的页，观察每页可改写幅度、曲线上的位置与反馈",
          "next": "每科都留一份罚项会让清单越来越厚，怎么压缩？",
          "componentId": "pc-c3-fisher",
          "moduleId": "m-fisher",
          "notes": "论文依据：Eq (2) 的保护项 (λ/2)·Σ F^{k−1}(θ − θ*_{k−1})²；F 是对角 Fisher 信息，在旧解处评估，作为负对数似然 Hessian 的正半定替代。\n\n推导关系：预算 = (λ/2)·F·(Δθ)² ⇒ |Δθ| ≤ √(2·预算/(λF))。教程把预算固定为 1、把“新科目需要的最小改动”设为 0.60，并给三页取名“猫 / 雨 / 周末”——这些是教学玩具，不是论文数据。\n\n要点：重要性不是“哪一页更重要”的语义判断，而是 Fisher 曲率——用得多、预测对它敏感的参数，F 就大。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 在线 EWC 与可控遗忘",
      "modules": [
        {
          "kind": "module",
          "id": "m-online",
          "title": "常数存储的累计近似",
          "desc": "拖动任务数，比较每任务一份记录与一份累计清单的开销。",
          "componentId": "pc-c4-online"
        },
        {
          "kind": "module",
          "id": "m-gamma",
          "title": "遗忘系数 γ",
          "desc": "调整 γ 与任务进度，观察旧任务权重的衰减与让出的空间。",
          "componentId": "pc-c4-gamma"
        }
      ],
      "scenes": [
        {
          "id": "c4-online",
          "title": "在线 EWC：常数存储的累计近似",
          "goal": "拖动任务数，看逐任务记录如何线性膨胀，而累计清单保持不变。",
          "summary": "在线 EWC 只保留最近一次的解和一份累计 Fisher，把开销从 O(k) 压到 O(1)。",
          "interaction": "拖动 k 滑块，观察便签堆、记录份数条形图与两种方法的存储说明",
          "next": "累计清单永不衰减，学到很多科之后会怎样？",
          "componentId": "pc-c4-online",
          "moduleId": "m-online",
          "notes": "论文依据：§4 指出原版 EWC 每个任务都要保存均值和 Fisher，计算量随任务数线性增长；在线 EWC 对整个后验做 Laplace 近似，只需最近一次 MAP 参数与一份累计（归一化）Fisher，见 Eq (7)(9)。Table 2 的实际参数量为 EWC 11,100K、在线 EWC 446K、P&C 659K。\n\n界面里的“份数”是结构示意；论文没有把存储写成参数个数，参数量的对比才是有出处的数字。\n\n注意：在线 EWC 存的不是一个标量，而是一份均值向量加一份 Fisher 向量。"
        },
        {
          "id": "c4-gamma",
          "title": "遗忘系数 γ 与可控遗忘",
          "goal": "调整 γ 与任务进度，看旧任务的守护权重如何衰减、让出多少空间。",
          "summary": "γ<1 让旧任务的重要性按比例褪色，避免固定容量被历史占满。",
          "interaction": "拖动 γ 与 k 两个滑块，观察 8 个任务的权重条、新科目页的书写余量与让出的空间",
          "next": "这些机制在真实基准上换来了什么？",
          "componentId": "pc-c4-gamma",
          "moduleId": "m-gamma",
          "notes": "论文依据：Eq (8)(9)，F_i = γF_{i−1} + F_i，γ<1 是对旧近似项的有意降权；论文明确说这是一种“体面、可控”的遗忘，并且因为按任务等价处理，不再需要任务 id，只需察觉分布变化。Omniglot 上 P&C 用 γ=0.99，在线 EWC 用 γ=0.95（Table 2）。\n\n失败—修复：γ=1 时“历史让出的空间”为 0，新科目页写不进字；把 γ 调到 0.9 左右，旧页让出空间，新科目恢复可写。这正是本教程的“失败再修复”交互。\n\n“历史让出的空间”用 1−γ^(k−1) 表示，是教学示意；论文的论断是容量固定，因此必须允许某种遗忘（§4）。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 已验证的结果",
      "modules": [
        {
          "kind": "module",
          "id": "m-omniglot",
          "title": "Omniglot 准确率与参数代价",
          "desc": "在通过次数与参数–准确率两个视角间切换，核对 Table 2。",
          "componentId": "pc-c5-omniglot"
        },
        {
          "kind": "module",
          "id": "m-atari",
          "title": "Atari 正迁移与活动列重开",
          "desc": "开关重开活动列，比较 Table 1 中五条曲线。",
          "componentId": "pc-c5-atari"
        }
      ],
      "scenes": [
        {
          "id": "c5-omniglot",
          "title": "Omniglot：准确率与参数代价",
          "goal": "切换两种视角，读清 P&C 赢了谁、输给谁、用了多少参数。",
          "summary": "P&C 第 5 次通过 82.84%，接近逐任务模型的 88.34%，参数只有零头。",
          "interaction": "切换“通过次数 / 参数–准确率”，悬停图例强调一条曲线",
          "next": "换到任务差异更大的 Atari，结论还成立吗？",
          "componentId": "pc-c5-omniglot",
          "moduleId": "m-omniglot",
          "notes": "数据：Table 2（p6）。50 个字母表的顺序分类，最多 5 次通过，每次训练到收敛，固定顺序；数值为任务排列上的均值，标准差见论文（例如 P&C 82.84 ± 1.4）。\n\n关键读法：逐任务模型 88.34%（5,680K）是上限而非同类方法；渐进网络 86.50%（108,000K）准确率更高但参数大两个数量级；在线 EWC 79.15%（446K）与 P&C 82.84%（659K）接近。\n\n边界：这不是 few-shot 协议，不能与已发表的 Omniglot few-shot 数字比较（论文 p5 脚注 1）。图中省略误差棒以便阅读，标准差在讲稿里保留。\n\nP&C 在这里并没有击败逐任务模型——它用固定参数做到了接近。"
        },
        {
          "id": "c5-atari",
          "title": "Atari：正迁移与活动列重开",
          "goal": "开关“重开的草稿本”，比较五条曲线与 100% 基准线。",
          "summary": "任务差异大时，重开活动列让 P&C 保持 125–129%，不重开则滑到 101%；EWC 掉到 50% 附近。",
          "interaction": "点击开关显示/隐藏 P&C 重开曲线，悬停图例强调一条曲线",
          "next": "把条件与边界收拢成一张判断图",
          "componentId": "pc-c5-atari",
          "moduleId": "m-atari",
          "notes": "数据：Table 1（p5–6）。六个 Atari 游戏各访问五次，纵轴是相对“为每个任务单独训练”的性能百分比（越高越好），4 个随机种子。\n\nP&C（重开）127/129/125/129/128；P&C（不重开）131/127/114/106/101；微调 117/125/117/105/98；EWC 55/53/53/50/54；在线 EWC 53/53/49/50/57。\n\n论文原话：EWC 两个版本都出现显著负迁移，最终性能平均下降 40% 以上；不重开活动列时 P&C 的初始正迁移会消失（§5.2）。因此“重开”是针对任务多样性的条件性设计选择，不是普遍改进。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "06 · 适用条件与边界",
      "modules": [
        {
          "kind": "module",
          "id": "m-choose",
          "title": "按相似度选择方法",
          "desc": "拖动相似度游标，看不同条件下的推荐方法与前提清单。",
          "componentId": "pc-c6-choose"
        }
      ],
      "scenes": [
        {
          "id": "c6-choose",
          "title": "P&C 的适用条件与边界",
          "goal": "拖动相似度游标，判断什么时候两本本子值得，什么时候一本够用。",
          "summary": "有可迁移共性时 P&C 优势最大；任务几无共性时在线 EWC 也有竞争力。",
          "interaction": "拖动相似度游标与“是否必须保住旧能力”开关，观察推荐卡、地图位置与前提清单",
          "next": "",
          "componentId": "pc-c6-choose",
          "moduleId": "m-choose",
          "notes": "论文依据：§5.3 与 §6。P&C 最适合“允许一定正迁移、因而能明显优于只为抗遗忘设计的方法”的领域；当迁移不存在（如 Omniglot 的字母表）时，单独使用在线 EWC 也有竞争力。§6 明确承认方法假设学习者知道任务分布何时改变。\n\n地图上的横轴位置（迷宫 0.8、Atari 0.42、字母表 0.18）与分界线是解释性示意，不是论文的相图；三个领域标记帮助我们回想证据，而不是新的测量。\n\n两条硬前提：不保存旧数据仍能继续；容量固定，因此需要 γ 控制遗忘。反向迁移不是本文的主要目标。\n\n收束判断：P&C 的价值取决于任务之间是否真有可借的结构；它的代价是仍需察觉任务边界，并且旧任务会被有意地逐渐淡化。"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "c1-single-book": "./thumbnails/c1-single-book.jpg",
    "c1-desiderata": "./thumbnails/c1-desiderata.jpg",
    "c2-two-books": "./thumbnails/c2-two-books.jpg",
    "c2-adaptors": "./thumbnails/c2-adaptors.jpg",
    "c3-distill": "./thumbnails/c3-distill.jpg",
    "c3-fisher": "./thumbnails/c3-fisher.jpg",
    "c4-online": "./thumbnails/c4-online.jpg",
    "c4-gamma": "./thumbnails/c4-gamma.jpg",
    "c5-omniglot": "./thumbnails/c5-omniglot.jpg",
    "c5-atari": "./thumbnails/c5-atari.jpg",
    "c6-choose": "./thumbnails/c6-choose.jpg"
  }
};
