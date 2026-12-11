import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "PaLoRA: Paced Low-Rank Adaptation for Continual Learning",
    "titleZh": "PaLoRA：面向持续学习的按秩节律低秩适配",
    "venue": "arXiv 2610.04226 · 2026",
    "authors": "Yuxuan Li, Fanhu Zeng, Hao Tang",
    "affiliation": "北京大学 · 中国科学院自动化研究所",
    "domain": "视觉持续学习 / 参数高效微调",
    "coreProblem": "沿用固定小学习率的低秩持续学习，为什么任务越多越吃亏？",
    "coreInsight": "历史知识的有效秩 R 会不断变大；更新幅度限制应按 s* = √(R/c) 随 R 增长，并与秩压缩、零空间投影一起使用。",
    "keywords": [
      "持续学习",
      "LoRA",
      "有效秩",
      "零空间投影",
      "节律"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "固定幅度限制",
      "desc": "每季都是同样的水量：老枝被一点点挤占，新梢也长不壮。",
      "componentId": "hero-orchard"
    },
    "newMethod": {
      "title": "PaLoRA 按秩调节制",
      "desc": "先修出骨架、把新枝牵进空隙；树冠越大，浇水越要收着来。",
      "componentId": "hero-orchard"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 稳定性与可塑性的长时程矛盾",
      "modules": [
        {
          "kind": "module",
          "id": "season-drift",
          "title": "长时程退化与固定幅度限制",
          "desc": "拖动已学季数，观察老枝存活率与新梢长势同时变差。",
          "componentId": "s1-fixed"
        },
        {
          "kind": "module",
          "id": "leakage",
          "title": "有限精度泄漏",
          "desc": "调节分母与有效秩，观察泄漏如何穿透旧子空间。",
          "componentId": "s2-leak"
        }
      ],
      "scenes": [
        {
          "id": "s1-fixed",
          "title": "固定幅度限制在长时程下失效",
          "goal": "拖动「已学季数」，看老枝与新梢同时变差——这就是固定幅度限制的困境。",
          "summary": "固定水量在一季后够用，十季后既保不住老枝，也养不壮新梢。",
          "interaction": "拖动季数滑块，观察树冠枯黄程度、旧果和右侧两条曲线",
          "next": "把「老枝为什么被挤占」拆成泄漏",
          "notes": "生活类比页。果园里同一棵树经历连续几季：老枝=历史任务的解，新梢=当前任务的更新，水量=更新幅度（学习率）。示意数值按 s 固定、R 随季增长的玩具模型计算，只用于表达「固定幅度限制会随累积任务变差」，不是论文实验数据。论文对应表述见 p.1 Abstract 与 p.4 §3.1：固定小学习率只能减弱泄漏，不能阻止随有效秩增长的遗忘。",
          "componentId": "s1-fixed",
          "moduleId": "season-drift"
        },
        {
          "id": "s2-leak",
          "title": "有限精度泄漏：零空间之外的残留更新",
          "goal": "调分母 s 与有效秩 R，看蓝色更新如何在旧子空间上留下红色泄漏。",
          "summary": "方向约束挡不住有限精度泄漏；放大分母能压住泄漏，但会拖慢进度。",
          "interaction": "分别拖动分母与有效秩滑块，观察泄漏带厚度、旧枝损伤与两条曲线",
          "next": "用按能量截断把历史压成骨架",
          "notes": "技术页。左图把 d 维参数空间压成二维示意：横轴是历史子空间 S（R 个奇异方向），纵轴是零空间。红色泄漏带厚度按 E[ΔL] = η²RΓ²/(2s²) 归一化绘制（取 η=Γ=1），蓝色进度按 −ΔL ≈ ηG²/s 归一化绘制；这是论文式 (1)(2) 的玩具呈现，不是实测。s 是步长分母，实际步长因子 η/s：s 越大遗忘按 1/s² 降、进度按 1/s 降，两者方向相反，需按 R 一起定（见 p.5 式(1)(2)）。",
          "componentId": "s2-leak",
          "moduleId": "leakage"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 压缩、投影与节律",
      "modules": [
        {
          "kind": "module",
          "id": "rank-compress",
          "title": "自适应秩压缩",
          "desc": "拖动能量阈值τ，观察保留的主方向数与被剪掉的细枝。",
          "componentId": "s3-rank"
        },
        {
          "kind": "module",
          "id": "nullspace",
          "title": "零空间投影",
          "desc": "开关投影并转动新任务方向，观察旧子空间分量如何被抹掉。",
          "componentId": "s4-null"
        },
        {
          "kind": "module",
          "id": "pacing",
          "title": "按秩定分母",
          "desc": "调节有效秩与分母，找到预算约束下的最优工作点。",
          "componentId": "s5-pacing"
        }
      ],
      "scenes": [
        {
          "id": "s3-rank",
          "title": "自适应秩压缩：按奇异值累计占比选有效秩",
          "goal": "拖动阈值 τ，看保留几个奇异方向、累计占比多少，以及细枝被剪掉的比例。",
          "summary": "τ 决定历史被压成几根骨架；默认 0.99 是压缩与精度的折中（按 σ 累计占比，不是平方）。",
          "interaction": "拖动能量阈值滑块，观察绿色保留柱、灰色丢弃柱与剪掉的细枝",
          "next": "把新枝牵进零空间",
          "notes": "论文 Stage I（p.6 §3.3）：对累积更新做 SVD，取奇异值累计占比达到 τ 的最小秩 R（作者实现为 cumsum(σ)/sum(σ)，不是 σ²），重建 ΔW̃ = U[:R]Σ[:R]V[:R]ᵀ，其余方向留给新任务。实现默认 τ = 0.99（p.17 §B.1）。这里的 12 个奇异值是示意，不是论文实测谱。论文的秩统计见附录 B.4 表 8（PDF 第 19 页）：τ=0.99 时 CIFAR-100 50 任务平均最终秩 159.8；τ=0.95 时秩 39.6、精度 84.16%；τ=0.999 时秩 390.8、精度 88.74%。",
          "componentId": "s3-rank",
          "moduleId": "rank-compress"
        },
        {
          "id": "s4-null",
          "title": "零空间投影：抑制历史子空间干扰",
          "goal": "开关投影、转动新任务方向，看旧子空间分量被压到多小。",
          "summary": "投影只留下零空间分量，其大小随新任务方向角变化。",
          "interaction": "点击投影开关，再拖动方向角，观察投影前后旧分量与零空间分量",
          "next": "用按秩节律决定走多大步",
          "notes": "论文用历史累积更新张成的零空间约束更新方向（p.4 §3.2）：V⊥ 张成 Ct−1 行空间的正交补，理想情况下 Δt x_old = 0。但有限精度与不完美投影仍留下泄漏（p.1 Abstract）。图上按示意比例保留约 8% 的残余泄漏，提醒「投影 ≠ 完全免疫」；真实泄漏强度由式(1) 的 Γ 决定，本页只做定性示意。",
          "componentId": "s4-null",
          "moduleId": "nullspace"
        },
        {
          "id": "s5-pacing",
          "title": "按秩定分母：s* = √(R/c)",
          "goal": "调大有效秩，看最优分母如何变大；再拖分母 s，判断是否超出遗忘预算。",
          "summary": "历史越厚，最优分母越大、实际步长越小；最优点是满足预算的最小分母。",
          "interaction": "拖动有效秩滑块与分母滑块，观察预算线、遗忘曲线与反馈",
          "next": "把三步合成一季训练循环",
          "notes": "论文 Lemma 3.1 与式(3)（p.5）：在每步遗忘预算 ε0 = c·η²Γ²/2 下，最优尺度 s* = √(R/c)，且是唯一 Pareto 最优点。s 是步长分母，实际步长因子为 η/s；s 越大，遗忘按 1/s² 降、进度按 1/s 降。性质：代入式(1) 后每步遗忘恰好等于预算，与秩内具体方向无关。图中纵轴是「遗忘 / 预算」的比值，预算线为 1（对应 ε0 = c·η²Γ²/2），曲线在 s* 处穿过预算线。理论用 c，实现用大写 C（默认 4）。注意结论只在这套线性模型与预算约束下成立（p.10 §5）。",
          "componentId": "s5-pacing",
          "moduleId": "pacing"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · 单任务训练循环",
      "modules": [
        {
          "kind": "module",
          "id": "season-loop",
          "title": "单任务四步",
          "desc": "逐步走完合并、分解、压缩求零空间、投影并按秩缩放。",
          "componentId": "s6-loop"
        }
      ],
      "scenes": [
        {
          "id": "s6-loop",
          "title": "PaLoRA 单任务循环：压缩、投影、缩放",
          "goal": "点击推进这一季的四个步骤，看有效秩 R 如何决定下一季的分母。",
          "summary": "每季都先整理历史，再用新的 R 决定这一季的放行幅度。",
          "interaction": "连续点击「下一阶段」，走完四季（每季四步），观察 R 的增长",
          "next": "看 50 任务上的实测结果",
          "notes": "对应论文 Figure 2 与 §3.3 的两阶段流程：Stage I 合并 B_{t−1}A_{t−1}/‖A_{t−1}‖、SVD、按奇异值累计占比 τ=0.99 选 R、重建压缩更新并取零空间 P；Stage II 用 P 投影 A 的梯度、用乘子 1/√(R/C) 缩放 B 的梯度（分母 s=√(R/C)，C=4）。本页 R 按每季 +4 的示意增长，真实增长见附录 B.4 表 8：τ=0.99 时 50 任务平均最终秩 159.8，并非线性增长。",
          "componentId": "s6-loop",
          "moduleId": "season-loop"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 证据与适用边界",
      "modules": [
        {
          "kind": "module",
          "id": "decade",
          "title": "长时程预算实验",
          "desc": "拖动预算系数 c，比较固定分母与按秩分母在二十季后的果园。",
          "componentId": "s9-decade"
        }
      ],
      "scenes": [
        {
          "id": "s7-results",
          "title": "50 任务最终精度（ACC₅₀）与基线对比",
          "goal": "比较三个数据集在 50 任务设置下的最终准确率。",
          "summary": "五个随机种子下 PaLoRA 在三个数据集都领先，ImageNet-R/A 领先约 4 个百分点。",
          "interaction": "读图：比较四组柱、标准差标注与标注的百分点差",
          "next": "看消融，确认收益来自哪一部分",
          "notes": "数值取自论文表 1–3（ACC₅₀，50 任务最终准确率：学完第 50 个任务后在所有任务上的平均准确率；5 个随机种子 0–4 均值±标准差，ViT-B/16-IN21K）：ImageNet-R 76.56±0.23 对 LoRA-DRS 72.47±0.56；CIFAR-100 88.96±0.14 对 87.02±0.15；ImageNet-A 60.90±0.28 对 56.91±0.23。Sequence 指无任何机制的顺序 LoRA 微调，代表完全可塑但严重遗忘。柱高按 0–100 纵轴，未截断；柱顶数字保留两位小数，± 为五个种子的标准差。",
          "componentId": "s7-results"
        },
        {
          "id": "s8-boundary",
          "title": "消融结果与适用边界",
          "goal": "从消融确认主要收益来自投影加节律，并说清结论的适用条件。",
          "summary": "正则只是辅助；pacing law 的结论只在单层线性模型与预算约束下成立。",
          "interaction": "读图与条目：区分「论文证实的」「论文只是近似的」「尚未覆盖的」",
          "next": "把这个节律用到一个更长的场景里",
          "notes": "消融数值取自论文表 6（CIFAR-100，50 任务，ACC₅₀，点估计）：Sequence 81.72、Sequence+triplet 80.00、PaLoRA w/o triplet 88.23、PaLoRA 88.86。注意这里的 88.86 是消融点估计，第 8 页的 88.96±0.14 是表 2 的五种子主结果，两处各保留原表数值。组件消融见 Figure 4（ImageNet-A）。边界见 §5：单层线性 + 各向异性泄漏 + 局部二次敏感；深度 ViT 只是近似缩放原则；评测仅图像分类；triplet 不在 Pareto 最优性覆盖内。ImageNet-R 的 BWT 略低于 LoRA-DRS（表 4，50 任务，点估计，越高越好：−5.20 对 −4.92），但最终精度更高。",
          "componentId": "s8-boundary"
        },
        {
          "id": "s9-decade",
          "title": "长时程预算：按秩分母与固定分母的对照",
          "goal": "拖动预算系数，比较固定分母与按秩分母在长时程后的老枝与新梢。",
          "summary": "节律让每步遗忘恰好等于预算，c 决定稳定与可塑的分配。",
          "interaction": "拖动预算系数 c，观察两棵树的累计遗忘指数与新枝长势",
          "next": "回到目录，选下一步功能",
          "notes": "应用页，沿用果园类比做长时程示意：按 s* = √(R/c) 时每步遗忘 ≈ c·η²Γ²/2，与 R 无关；固定分母 s=1 时每步遗忘随 R 线性增长。图中两个「累计遗忘指数」都以固定分母为 100 的基准（20 季、R 从 6 增长到 30），不是论文实验。论文的 50 任务实测见表 1–3；C 的敏感性见表 7（CIFAR-100、50 任务、τ=0.99、ACC₅₀ 点估计：C = 2.25 / 4.00 / 6.25 → 88.92 / 88.86 / 88.70%）。",
          "componentId": "s9-decade",
          "moduleId": "decade"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.png",
    "s1-fixed": "./thumbnails/s1-fixed.png",
    "s2-leak": "./thumbnails/s2-leak.png",
    "s3-rank": "./thumbnails/s3-rank.png",
    "s4-null": "./thumbnails/s4-null.png",
    "s5-pacing": "./thumbnails/s5-pacing.png",
    "s6-loop": "./thumbnails/s6-loop.png",
    "s7-results": "./thumbnails/s7-results.png",
    "s8-boundary": "./thumbnails/s8-boundary.png",
    "s9-decade": "./thumbnails/s9-decade.png"
  }
};
