import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Trainable Nonlinear Reaction Diffusion",
    "titleZh": "可训练非线性反应扩散",
    "venue": "IEEE TPAMI · 2016 在线 / 2017 卷期",
    "authors": "Yunjin Chen、Thomas Pock",
    "affiliation": "格拉茨工业大学、奥地利技术研究院",
    "domain": "图像复原",
    "coreProblem": "怎样去掉随机起伏，同时保留有意义的边缘和纹理？",
    "coreInsight": "TNRD 在每个阶段都计算扩散和反应两项修正。沿着五个阶段读懂它如何去噪，最后用真实 RAW 实验检验它的迁移表现。",
    "keywords": [
      "方向滤波",
      "影响函数",
      "逐阶段更新",
      "真实 RAW 评测"
    ]
  },
  "hero": {
    "terms": [
      {
        "term": "扩散（Diffusion）",
        "definition": "根据当前图像里相邻像素的明暗变化做局部修正。TNRD 学到的规则可以压低一些起伏，也可以增强某些边缘。"
      },
      {
        "term": "反应（Reaction）",
        "definition": "在高斯去噪中，把当前估计的像素值朝原始带噪图中对应的像素值拉回一些，让每次更新都有同一个参照。"
      }
    ],
    "oldMethod": {
      "desc": "看刮片扫过整块陶板，比较表面颗粒和拱形刻线的变化。",
      "componentId": "hero-old",
      "conclusion": "均匀平滑能削弱颗粒，也会让想保留的刻线变浅。"
    },
    "newMethod": {
      "desc": "看软垫沿拱形刻线移动，留意周围的颗粒和刻线轮廓。",
      "componentId": "hero-new",
      "conclusion": "这个类比展示了按局部结构调整修正的思路。颗粒起伏减弱时，刻线轮廓仍然清晰。"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "噪声与边缘",
      "badge": "inf",
      "badgeLabel": "推理",
      "bridge": "低照度图像里，随机起伏和真实边缘都可能表现为邻域灰度差。用同一种平滑操作处理它们，再看哪里出现问题。",
      "analogy": {
        "title": "同样用力刮过一道刻线",
        "text": "看刮片从陶板一侧扫到另一侧，留意颗粒和刻线的变化。",
        "componentId": "clay-scene",
        "conclusion": "同样的刮削会同时磨平颗粒和刻线，对应图像平滑时噪声和边缘一起减弱。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "加大平滑，什么一起消失？",
          "desc": "拖动「平滑次数」。图中的橙线标出取样行，下方曲线画出这一行的灰度。样本和数值用于教学演算。",
          "componentId": "uniform-smoothing",
          "conclusion": "在这张图里，平滑使平坦区的灰度起伏变小，也让边缘附近的灰度台阶变矮。"
        }
      ],
      "takeaways": [
        {
          "icon": "◐",
          "title": "平坦区也在跳动",
          "desc": "一连串小幅灰度起伏可能来自噪声。"
        },
        {
          "icon": "⌁",
          "title": "边缘有方向",
          "desc": "图像中的灰度台阶可以对应真实结构。"
        },
        {
          "icon": "↗",
          "title": "平滑有代价",
          "desc": "在减少起伏的同时，跨边缘的灰度差可能缩小。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "用方向滤波读出边缘",
      "badge": "inf",
      "badgeLabel": "推理",
      "bridge": "上一步看到平滑也会压低边缘。现在用两套权重读同一块图，看看模型在做修正前能测到什么。",
      "analogy": {
        "title": "沿不同方向拓印",
        "text": "看印模压向陶板，留意印模上的凸棱沿哪个方向延伸。",
        "componentId": "clay-scene",
        "conclusion": "横跨凸棱和沿着凸棱取样，读到的局部变化不同。滤波器的方向决定它对哪些边缘更敏感。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "在同一处换一个滤波方向",
          "desc": "切换「左右差分」和「上下差分」。蓝框和橙框分别标出负、正权重的取样像素，白框标出要计算响应的位置。图中数值用于教学演算。",
          "componentId": "directional-stencil",
          "conclusion": "左右差分跨过竖直边缘，响应为 +0.24。上下差分沿边缘取样，响应为 +0.02。滤波方向会改变同一位置的响应。"
        }
      ],
      "formula": {
        "lead": "一个方向的线性滤波先把邻域加权成响应。下标 i 区分滤波通道（§ II-A，式 5）。",
        "unicode": "zᵢᵗ = Kᵢᵗ uₜ₋₁",
        "symbols": [
          {
            "sym": "zᵢᵗ",
            "desc": "该滤波通道的响应图"
          },
          {
            "sym": "Kᵢᵗ",
            "desc": "第 t 阶段的第 i 个线性滤波算子"
          },
          {
            "sym": "uₜ₋₁",
            "desc": "本阶段开始时的图像"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "↔",
          "title": "方向由权重决定",
          "desc": "左右差分跨过竖直边缘，上下差分沿着它取样。"
        },
        {
          "icon": "◫",
          "title": "卷积产生响应",
          "desc": "同一位置换权重，响应的幅度和符号都可能改变。"
        },
        {
          "icon": "◎",
          "title": "滤波器可以学习",
          "desc": "原文训练出不同方向与尺度的滤波器（图 10）。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "看响应决定平滑或增强",
      "badge": "inf",
      "badgeLabel": "推理",
      "bridge": "方向滤波给出了局部读数。影响函数接下来决定该怎样使用这些读数，同一个通道也可能对弱变化和强变化作出不同处理。",
      "analogy": {
        "title": "控制一次按压",
        "text": "看软垫朝陶板凸起压下，想一想同一次修整可以用多大的力。",
        "componentId": "clay-scene",
        "conclusion": "按压的方向和力道类比影响函数给出的修正。修正写回像素之后，局部起伏才会改变。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "拖动响应点，观察起伏变化",
          "desc": "横轴 z 是写回前的滤波响应，纵轴 φ(z) 是影响函数给出的值。蓝线画出 z 与 φ(z) 的对应关系，拖动橙点可以读取一组值。右侧剖面的蓝色虚线表示原有起伏，实线表示写回后的起伏。教学曲线取意于原文图 5(b)。",
          "componentId": "influence-curve",
          "conclusion": "在这个两点演算中，写回后用同一个滤波器重测，得到 z′ = z − φ(z)。比较 |z′| 和 |z|，就能判断这次修正使局部起伏减弱还是增强。"
        }
      ],
      "formula": {
        "lead": "先把影响值写回图像，再用同一个核重新测量。在这个两采样演算中，KKᵀ=1。",
        "unicode": "u′ = u − Kᵀφ(z)，z′ = z − φ(z)",
        "symbols": [
          {
            "sym": "z",
            "desc": "写回前的滤波响应 Ku"
          },
          {
            "sym": "φ(z)",
            "desc": "影响函数逐点处理后的值"
          },
          {
            "sym": "Kᵀ",
            "desc": "把处理结果写回到图像采样的伴随算子"
          },
          {
            "sym": "z′",
            "desc": "写回后重新计算的响应 Ku′"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "⌁",
          "title": "非线性区分响应",
          "desc": "同一条曲线可对不同强度的响应作不同修正。"
        },
        {
          "icon": "↕",
          "title": "看写回后的幅度",
          "desc": "响应幅度减弱或增大，要比较 |z| 和 |z′|。"
        },
        {
          "icon": "◉",
          "title": "例子有适用范围",
          "desc": "原文学习出多种曲线，图 5(b) 只是其中一类。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "扩散与反应如何更新图像",
      "badge": "both",
      "badgeLabel": "训练与推理",
      "bridge": "<b>扩散项</b>先用方向滤波器检测邻域变化，再用影响函数决定修正的方向和幅度，并把结果写回像素。<br><b>反应项</b>取当前估计与原始带噪图的逐像素差，再乘以本阶段的反应权重。单看反应修正，估计比观测亮就往暗调，比观测暗就往亮调。<br>两项都从更新前的图像计算。下面先比较单独使用各项和合用两项的结果，再调节反应权重。",
      "analogy": {
        "title": "沿基准线修边",
        "text": "看刻刀沿陶板边缘横移，留意刀尖贴着哪条刻线。",
        "componentId": "clay-scene",
        "conclusion": "修边要顾及局部起伏和基准位置。阶段更新同样会把局部结构修正与观测约束一起考虑。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "切换修正项，比较同一次更新",
          "desc": "切换「仅扩散」「仅反应」和「合并两项」，看表示更新结果的实线如何移动。蓝色虚线是固定的带噪观测。这里从某个后续阶段开始演算。",
          "componentId": "stage-update",
          "conclusion": "第三个像素仅用扩散时上升到 0.935，仅用反应时下降到 0.858。两项部分抵消，合并后为 0.893。"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "调节反应权重",
          "desc": "固定扩散项，拖动反应权重 λᵗ。看橙色剖面的肩部能否达到 0.59，同时让平坦区读数保持在 0.33 以内。",
          "componentId": "observation-anchor",
          "conclusion": "这组剖面在 λᵗ 为 0.6 到 1.0 时同时达标。权重继续加大，平坦区读数会超标，因为反应项也会把带噪观测中的起伏拉回来。"
        }
      ],
      "formula": {
        "lead": "高斯去噪取步长 1，两项修正都用更新前的图像计算。参见原文式（15）。",
        "unicode": "uₜ = uₜ₋₁ − (Dₜ + Rₜ)<br>Rₜ = λᵗ(uₜ₋₁ − f)",
        "symbols": [
          {
            "sym": "uₜ",
            "desc": "第 t 阶段更新后的图像。"
          },
          {
            "sym": "Dₜ",
            "desc": "扩散项 Σᵢ(Kᵢᵗ)ᵀφᵢᵗ(Kᵢᵗuₜ₋₁)。"
          },
          {
            "sym": "Rₜ",
            "desc": "第 t 阶段的反应项，由当前估计与观测的差决定。"
          },
          {
            "sym": "λᵗ",
            "desc": "该阶段学习得到的正权重。"
          },
          {
            "sym": "uₜ₋₁",
            "desc": "当前图像估计。"
          },
          {
            "sym": "f",
            "desc": "含噪观测，各阶段都使用同一幅输入。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "∑",
          "title": "先算两项再更新",
          "desc": "扩散和反应共用当前图像，两项修正在某些像素上可能相互抵消。"
        },
        {
          "icon": "⚖️",
          "title": "观测本身带噪",
          "desc": "增大反应权重可以拉回结构，也可能把观测中的噪声带回来。"
        },
        {
          "icon": "🔍",
          "title": "首步抵消",
          "desc": "高斯去噪令 u₀=f，因此第 1 阶段的反应项为零。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "逐阶段去噪",
      "badge": "inf",
      "badgeLabel": "推理",
      "bridge": "每一步都读取上一步的输出，再计算扩散和反应修正。滤波器、影响函数和反应权重可以随阶段改变，反应项始终参照同一幅原始带噪图。",
      "analogy": {
        "title": "沿陶板打磨一遍",
        "text": "看砂块横向磨过陶面，留意粗颗粒怎样逐渐变浅。",
        "componentId": "clay-scene",
        "conclusion": "下一轮接着上一轮留下的表面。TNRD 也把前一阶段的输出交给下一阶段继续修正。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "每个阶段都在做什么？",
          "desc": "从「带噪输入」点到「阶段 5」。先读当前阶段的说明，再切换左图参照，与右侧输出对比。左右图和修正量来自教学演算，按钮上的 PSNR 来自原文图 4 的 σ = 25 高斯去噪示例。 <a href=\"https://arxiv.org/pdf/1508.02848#page=7\" target=\"_blank\" rel=\"noreferrer\">查看原文图 4</a>",
          "componentId": "denoising-steps",
          "conclusion": "第一阶段的输入就是原观测，反应项为零。后续阶段接着上一阶段的结果更新，并始终参照同一幅带噪图。原文图 4 的第三阶段 PSNR 比第二阶段低 0.22 dB，阶段增加时分数可能回落。"
        }
      ],
      "formula": {
        "lead": "每个阶段从当前图和最初观测计算一幅更新后的图。",
        "unicode": "u₀ = f，uₜ = Fₜ(uₜ₋₁, f)，t = 1, …, T",
        "symbols": [
          {
            "sym": "u₀",
            "desc": "第零阶段，等于带噪观测。"
          },
          {
            "sym": "Fₜ",
            "desc": "第 t 阶段的反应扩散更新。"
          },
          {
            "sym": "uₜ₋₁",
            "desc": "前一阶段输出。"
          },
          {
            "sym": "f",
            "desc": "贯穿各阶段的固定带噪图。"
          },
          {
            "sym": "T",
            "desc": "预先选定的阶段数。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "◐",
          "title": "初始状态",
          "desc": "高斯去噪从带噪观测起步。"
        },
        {
          "icon": "⇢",
          "title": "阶段串接",
          "desc": "后一级接收当前图，以及固定的原始观测。"
        },
        {
          "icon": "⌁",
          "title": "结果波动",
          "desc": "原文图 4 的第三阶段比第二阶段低 0.22 dB。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "先逐阶段训练，再联合微调",
      "badge": "trn",
      "badgeLabel": "训练",
      "bridge": "上一节把多次更新串起来得到最终输出。现在反过来看，训练时该在哪一阶段比较输出，又允许哪些参数随损失一起更新？",
      "analogy": {
        "title": "用卡尺测量边界",
        "text": "看卡尺下降并贴近陶板轮廓，想一想在哪道工序之后测量。",
        "componentId": "clay-scene",
        "conclusion": "中途读数可以用来调整当前工序，最后的读数可以用来回查整条工序。这对应逐阶段训练和联合训练的不同监督位置。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "同一阶段，两种训练目标",
          "desc": "点选第 1 到第 3 阶段。看蓝线连接哪一级输出，紫线怎样把梯度传到所选阶段。三阶段用于教学示意。",
          "componentId": "training-objectives",
          "conclusion": "逐阶段训练用当前阶段的输出计算损失，只更新该阶段。联合训练用最后一级的输出计算损失，梯度沿链路传回所有阶段。"
        }
      ],
      "insight": "监督用同一份干净参考时，损失放在哪一步仍会改变参数更新的范围。",
      "formula": {
        "lead": "两种训练都用二次损失，逐阶段训练取当前输出，联合训练取最终输出。参见论文 §III.A 式（8）–（11）。",
        "unicode": "ℓ(uₜ, u_gt) = ½ ‖uₜ − u_gt‖₂²",
        "symbols": [
          {
            "sym": "ℓ",
            "desc": "一对输出和目标图像的二次误差，训练时对样本求和。"
          },
          {
            "sym": "uₜ",
            "desc": "第 t 阶段输出，联合训练时取最后阶段的输出。"
          },
          {
            "sym": "u_gt",
            "desc": "训练样本的干净参考。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "📏",
          "title": "局部监督",
          "desc": "逐阶段训练用当前输出计算损失，固定之前学到的阶段。"
        },
        {
          "icon": "↩️",
          "title": "末端回传",
          "desc": "联合训练用最终输出计算损失，通过后续阶段传回到早期参数。"
        },
        {
          "icon": "🧩",
          "title": "两步优化",
          "desc": "论文用逐阶段学习所得参数初始化联合微调，再用整条链路优化最终输出。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "拆开一个反应扩散阶段",
      "badge": "trn",
      "badgeLabel": "训练",
      "bridge": "上一节追踪了训练更新哪些参数，这一节把这些参数放回网络。先找出它们在一个阶段里的位置，再用论文消融判断哪项选择贡献更大。",
      "analogy": {
        "title": "嵌合刻纹",
        "text": "看拱形模靠近陶板上的拱形刻槽，留意两道轮廓如何对齐。",
        "componentId": "clay-scene",
        "conclusion": "拱形模只对应其中一道刻槽。读网络图时也可以先选一个部件，再顺着它的输入和输出追踪整个阶段。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "点开扩散的四个部件",
          "desc": "点选一个部件，沿亮起的连线追踪它的输入和输出，并读图下的张量尺寸。uₜ₋₁ 是本阶段输入，f 是固定观测。该流程对应原文图 1。",
          "componentId": "stage-architecture",
          "conclusion": "各通道依次经过滤波、逐点影响函数和伴随卷积，结果相加得到扩散项。本阶段从当前图像中减去扩散项和反应项，得到新估计。"
        },
        {
          "kind": "module",
          "id": "7.2",
          "title": "消融结果支持哪项改动",
          "desc": "切换四种配置，查看高亮点相对基线的平均 PSNR 增量。四组都在 68 张自然图上测试合成高斯噪声（σ = 25），模型均为 10 阶段、每阶段 24 个 5×5 滤波器。",
          "componentId": "stage-ablation",
          "conclusion": "在共享阶段参数的配置下，学习影响函数使平均 PSNR 提高 0.13 dB。在各阶段独立学习参数的配置下，提高 0.30 dB。"
        }
      ],
      "insight": "定位了滤波器和影响函数，接下来可以用同一测试协议区分两种设计选择的收益。",
      "formula": {
        "lead": "在平滑数据项的情形，一个阶段减去两条支路给出的校正。",
        "unicode": "uₜ = uₜ₋₁ − [ ∑ᵢ (Kᵢᵗ)ᵀ φᵢᵗ(Kᵢᵗuₜ₋₁) + ψᵗ(uₜ₋₁, f) ]",
        "symbols": [
          {
            "sym": "uₜ",
            "desc": "本阶段更新后的整幅图像。"
          },
          {
            "sym": "uₜ₋₁",
            "desc": "上一阶段输出，本阶段在这个估计上做校正。"
          },
          {
            "sym": "∑ᵢ",
            "desc": "把各滤波通道产生的像素校正相加。"
          },
          {
            "sym": "Kᵢᵗ",
            "desc": "阶段 t 的第 i 个卷积滤波器。"
          },
          {
            "sym": "(Kᵢᵗ)ᵀ",
            "desc": "卷积算子的伴随，把通道响应对应的校正映射回像素网格。"
          },
          {
            "sym": "φᵢᵗ",
            "desc": "阶段 t、通道 i 的逐点影响函数。"
          },
          {
            "sym": "ψᵗ",
            "desc": "根据当前估计与固定观测计算的反应项。"
          },
          {
            "sym": "f",
            "desc": "固定的退化观测。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "⑴",
          "title": "同一阶段有两条支路",
          "desc": "扩散处理局部结构，反应项约束对观测的偏离。"
        },
        {
          "icon": "⑵",
          "title": "结构与参数可分开",
          "desc": "不同阶段可以重复计算结构，同时使用不同的滤波器或影响函数。"
        },
        {
          "icon": "⑶",
          "title": "用配对消融作判断",
          "desc": "在相同阶段配置下比较固定曲线与学习曲线，才能读出这项改动的收益。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "观测变了，约束也要变",
      "badge": "trn",
      "badgeLabel": "训练",
      "bridge": "上一节看了阶段内部的结构。若观测从逐像素噪声变成低分辨率采样或 JPEG 量化，校准图像的依据也需要改变。",
      "analogy": {
        "title": "挤压陶板",
        "text": "看宽辊向陶板压下再抬起，留意工具从哪个方向施力。",
        "componentId": "clay-scene",
        "conclusion": "工具的施力方向限制了这一步如何校正。图像恢复中的观测也规定了该在哪个空间校正候选结果。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "同一组像素，换一种观测约束",
          "desc": "左侧橙色空柱和绿色实柱分别表示校正前、后的像素。切换「高斯去噪」「单图超分」或「JPEG 去块」，观察右侧施加的约束和下方读数。三种设置均为教学演算。",
          "componentId": "task-constraint",
          "conclusion": "高斯去噪直接在像素网格校正。超分在低分辨率网格计算残差，再映回高分辨率。JPEG 去块把越界的频率系数投影回允许的量化区间，再转回像素。"
        }
      ],
      "insight": "观测保留了什么，决定了数据约束应在哪里计算。",
      "formula": {
        "lead": "平滑数据用梯度校正，JPEG 量化则用区间投影。",
        "unicode": "ψᵗ(uₜ₋₁, f) = λᵗ Aᵀ(Auₜ₋₁ − f)<br>uₜ = Dᵀ proj_Q(Dv)",
        "symbols": [
          {
            "sym": "ψᵗ",
            "desc": "平滑数据项在当前估计处的梯度。"
          },
          {
            "sym": "uₜ₋₁",
            "desc": "本阶段迭代前的估计。"
          },
          {
            "sym": "uₜ",
            "desc": "完成数据校正的阶段输出。"
          },
          {
            "sym": "f",
            "desc": "观测值。高斯去噪使用含噪像素，超分使用低分辨率像素。"
          },
          {
            "sym": "λᵗ",
            "desc": "阶段 t 的正反应权重。"
          },
          {
            "sym": "A",
            "desc": "把候选图像映射到观测网格。高斯去噪为恒等算子，超分为论文的双三次下采样。"
          },
          {
            "sym": "Aᵀ",
            "desc": "A 的伴随算子，把观测空间残差映射回候选图像的网格。"
          },
          {
            "sym": "D",
            "desc": "分块离散余弦变换，把像素变换成频率系数。"
          },
          {
            "sym": "Dᵀ",
            "desc": "把正交 DCT 系数转换回像素。"
          },
          {
            "sym": "proj_Q",
            "desc": "逐个把越界的系数截到 JPEG 量化所定义的可行区间边界。"
          },
          {
            "sym": "v",
            "desc": "JPEG 去块中完成扩散、尚未投影的候选像素。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "⑴",
          "title": "高斯去噪逐像素校准",
          "desc": "观测和恢复图像位于同一网格，二次数据项衡量像素差。"
        },
        {
          "icon": "⑵",
          "title": "超分先回到低分辨率",
          "desc": "高分辨率预测降采样后要符合已知观测，残差通过伴随算子回传。"
        },
        {
          "icon": "⑶",
          "title": "JPEG 约束可行区间",
          "desc": "投影修正越界的 DCT 系数。三项任务的测量值属于不同空间。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "从高斯到真实 RAW",
      "badge": "both",
      "badgeLabel": "训练与推理",
      "bridge": "先看 TNRD 与同一基线的差距怎样随评测协议变化，再设计一次无需参考图来选择模型的 RAW 对照实验。",
      "analogy": {
        "title": "用同一把尺量两道刻纹",
        "text": "看同一把尺沿陶板横移，经过不同的刻痕。",
        "componentId": "clay-scene",
        "conclusion": "两处读数共用刻度才便于对照。比较去噪方法也要交代输入、处理域和计分域。"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "同一评测里，谁领先多少？",
          "desc": "横轴是平均 PSNR（dB，越右越高），两个点分别是 BM3D 和 TNRD。切换评测设置，读取图下 TNRD 相对 BM3D 的差值。两组 RAW 共用刻度，VST 指方差稳定变换。DND 用 CVPR 2015 版 TNRD 代码重训多个噪声级的模型，再逐通道评测。 <a href=\"https://arxiv.org/pdf/1508.02848#page=11\" target=\"_blank\" rel=\"noreferrer\">原文表 I</a> · <a href=\"https://openaccess.thecvf.com/content_cvpr_2017/papers/Plotz_Benchmarking_Denoising_Algorithms_CVPR_2017_paper.pdf#page=7\" target=\"_blank\" rel=\"noreferrer\">DND 表 3</a>",
          "componentId": "result-race",
          "conclusion": "TNRD 在合成高斯设置中领先 0.36 dB，BM3D 在两组真实 RAW 设置中都领先。两组 RAW 都在线性 RAW 域计分，加入 VST 后，TNRD 提高了 0.71 dB。\n\n复用高斯模型时，可以只从当前带噪 RAW 估计噪声标准差 σ，再选训练 σ 最接近的 TNRD 模型。若先做 VST，就按变换后的噪声级匹配模型，去噪后再逆变换回线性 RAW。9.2 演示了选模过程。\n\n直接适配 RAW 时，可以用同一场景的带噪 RAW 和干净 RAW 组成训练对，重新学习 TNRD 各阶段的滤波器、影响函数和反应权重。再用独立场景的真实 RAW 评估去噪效果。"
        },
        {
          "kind": "module",
          "id": "9.2",
          "title": "同一张 RAW，换一种 σ 来源会选哪个模型？",
          "desc": "TNRD 有多个候选模型，每个模型在一个不同的高斯噪声级上训练。给同一张带噪 RAW 去噪时，可以统一给定一个噪声标准差 σ，也可以从这张图估计 σ。选模规则是找训练 σ 最接近的模型。<br><br>点击「固定 σ」和「从带噪图估计 σ」。橙点是用于选模的 σ，虚线连到被选中的蓝点。下排数字是各模型的训练 σ。图中数字用于教学示意。 <a href=\"https://abdokamel.github.io/sidd/index.html\" target=\"_blank\" rel=\"noreferrer\">SIDD-Small</a> · <a href=\"https://openaccess.thecvf.com/content_cvpr_2017/papers/Plotz_Benchmarking_Denoising_Algorithms_CVPR_2017_paper.pdf#page=7\" target=\"_blank\" rel=\"noreferrer\">DND 第 6 节</a>",
          "componentId": "raw-protocol",
          "conclusion": "同一张 RAW 可能因 σ 的来源不同而选到不同的模型。要知道单图估计是否更好，可以用同一批 SIDD-Small 测试图、同一个模型库和相同的 Bayer 通道处理，让每张图分别用固定 σ 和单图估计 σ 去噪。用干净参考图在线性 RAW 域算 PSNR。逐图用「单图估计」的分数减去「固定 σ」的分数，平均差值为正就表示单图估计在这批图上平均更好。调参与测试按场景分开，结果可按 ISO 报告差值和样本数。"
        }
      ],
      "formula": {
        "lead": "PSNR 把均方误差换算成分贝。比较两种设置时，对同一测试图使用相同计分域和峰值；这项 RAW 实验可将峰值设为 1。",
        "unicode": "PSNR = 10 log₁₀(MAX² / MSE)",
        "symbols": [
          {
            "sym": "PSNR",
            "desc": "峰值信噪比，单位 dB，在同一计分协议下越高越好。"
          },
          {
            "sym": "MAX²",
            "desc": "计分采用的信号峰值平方，例如归一化强度的峰值为 1。"
          },
          {
            "sym": "MSE",
            "desc": "还原图与参考图之间的像素均方误差。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "◐",
          "title": "按协议解读胜负",
          "desc": "合成高斯上 TNRD 领先 0.36 dB，DND 的两组真实 RAW 条件下 BM3D 都领先。"
        },
        {
          "icon": "⌁",
          "title": "检验预处理的作用",
          "desc": "DND 中，TNRD 加 VST 后提高 0.71 dB，计分域始终为线性 RAW。"
        },
        {
          "icon": "↗",
          "title": "把估计器单独拿出来检验",
          "desc": "保持测试图和候选模型一致，用成对 PSNR 差值检验单图估计相对固定 σ 的收益。"
        }
      ]
    }
  ],
  "discussion": {
    "kind": "chapter",
    "id": "chap-11",
    "title": "批判性思考",
    "badge": "both",
    "badgeLabel": "讨论",
    "bridge": "从 TNRD 的结构出发，读懂它在真实 RAW、固定阶段数和局部滤波上遇到的限制。再看后续研究如何沿用或改造这套方法，以及各自用什么数据验证。",
    "modules": [
      {
        "kind": "module",
        "id": "10.1",
        "title": "相关工作改动了什么？",
        "desc": "选择一篇相关论文，先看它改动了去噪的哪一环，再读卡片给出的对照设计。",
        "componentId": "related-work",
        "conclusion": "要比较的改动可能在网络结构、预测目标、输入条件或训练数据。先明确改动所在，再决定对照时要固定哪些变量。"
      },
      {
        "kind": "module",
        "id": "10.2",
        "title": "TNRD 存在的问题与可能的改进",
        "desc": "先看「RAW 跨相机泛化」。在 DND 上直接处理线性 RAW 时，TNRD 的 PSNR 低于 BM3D。保留反应扩散结构，只改变训练噪声，能否缩小未见相机上的差距？再切换另外两项，看看固定阶段数和局部滤波范围可以怎样改进。",
        "componentId": "evidence-review",
        "conclusion": "验证 RAW 迁移时，关键对照是同一结构的两组 TNRD，分别用固定方差噪声和信号相关噪声训练，再与 BM3D 一起在未见相机上评估。早停需要同时看质量和耗时，多尺度需要与计算成本相近的单尺度模型对照。"
      },
      {
        "kind": "module",
        "id": "10.3",
        "title": "TNRD 与真实 RAW 去噪的后续工作",
        "desc": "切换 DND、SIDD、泊松 TNRD 和 Unprocessing。每张卡给出训练用的数据或噪声、在哪种数据上评测，以及这项工作怎样使用或扩展 TNRD。",
        "componentId": "improvement-experiment",
        "conclusion": "DND 和 SIDD 验证了高斯 TNRD 在实拍 RAW 上的表现，泊松扩展展示了怎样按新的噪声统计重训反应扩散模型，Unprocessing 展示了怎样为 RAW 构造训练数据。用配对真实 Bayer RAW 重训原结构的 TNRD，仍是本教程提出的待验证方案。"
      }
    ],
    "takeaways": [
      {
        "icon": "⑴",
        "title": "说明对照对象",
        "desc": "指出相关论文改了哪一环，以及 TNRD 哪部分值得保留或替换。"
      },
      {
        "icon": "⑵",
        "title": "隔离一项改动",
        "desc": "要检验 RAW 噪声建模，先在同一批训练图上只换噪声，再用未见相机和 BM3D 的结果检验差距。"
      },
      {
        "icon": "⑶",
        "title": "读清训练数据和评测数据",
        "desc": "在真实 RAW 上测试、按泊松噪声重训、为 RAW 合成训练样本，三种证据支持不同的结论。"
      }
    ]
  },
  "bilibili": [
    {
      "bvid": "BV1eH4y1X7X1",
      "title": "杜克大学《图像与视频处理》合集｜选择 P56 各向异性扩散",
      "reason": "各向异性扩散与图像去噪的背景知识。",
      "views": "1.2 万播放（合集）"
    }
  ]
};
