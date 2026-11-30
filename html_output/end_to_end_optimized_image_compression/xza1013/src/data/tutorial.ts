import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "End-to-End Optimized Image Compression",
    "titleZh": "端到端优化的图像压缩",
    "venue": "ICLR 2017",
    "authors": "Johannes Ballé · Valero Laparra · Eero P. Simoncelli",
    "affiliation": "NYU Center for Neural Science · Universitat de València · Courant Institute",
    "domain": "learned image compression · nonlinear transform coding · rate-distortion",
    "coreProblem": "固定线性变换与独立量化难以同时适应图像统计结构。",
    "coreInsight": "论文联合学习<strong>分析/合成变换</strong>与<strong>潜码概率模型</strong>，在率失真目标下端到端优化。",
    "keywords": [
      "分析变换",
      "GDN / IGDN",
      "均匀量化",
      "率失真",
      "CABAC"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "固定变换再独立量化，边缘组合可能变成块状或振铃伪影。",
      "componentId": "same-rate-compare"
    },
    "newMethod": {
      "desc": "学习变换让潜码更适合量化，并与概率模型一起优化。",
      "componentId": "budget-tradeoff"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "码率与失真：压缩要做取舍",
      "badge": "both",
      "badgeLabel": "基础",
      "bridge": "先把问题说清楚：压缩不是只追求清晰，而是在更短的表示和更小的重建误差之间找平衡。",
      "analogy": {
        "title": "细节和用量",
        "text": "同一块图像，格子越粗越省表示空间，但轮廓损失也更明显。这里用马赛克示意取舍，不是模型实测输出。",
        "componentId": "budget-tradeoff"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "拖动表示预算",
          "desc": "把表示预算从粗到细调节，观察码率压力与失真方向。数值只作概念示意，不是论文测量值。",
          "componentId": "budget-tradeoff"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "开始对照：固定方法与学习方法",
          "desc": "按下开始，让两个面板同步出现定性差异；不要把这幅示意图当成论文中的率匹配样本。",
          "componentId": "same-rate-compare"
        }
      ],
      "insight": "因此，核心不是只让图像更清晰，而是学会在给定码率目标下分配表示。",
      "formula": {
        "lead": "把这一取舍写成一个可优化的目标。",
        "unicode": "L = R + λD",
        "symbols": [
          {
            "sym": "R",
            "desc": "实际码率目标"
          },
          {
            "sym": "D",
            "desc": "重建失真"
          },
          {
            "sym": "λ",
            "desc": "两项权重"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "码率与失真相互牵制",
          "desc": "更少的码字通常要容忍更多失真。"
        },
        {
          "icon": "🔧",
          "title": "低码率不等于无失真",
          "desc": "目标函数明确把两项放到一起。"
        },
        {
          "icon": "✨",
          "title": "先建立取舍视角",
          "desc": "后面的变换、量化和熵模型都服务于这个目标。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "从图像到潜码",
      "badge": "inf",
      "badgeLabel": "基础",
      "bridge": "压缩发生在学习到的潜在表示上，而不是直接把屏幕上的像素逐点删掉。",
      "analogy": {
        "title": "选中一个图块",
        "text": "压缩模型先把图像映射到潜码，再对潜码量化。图块只是帮助区分表示阶段的比喻。",
        "componentId": "representation-map"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "点击表示阶段",
          "desc": "依次点击 x、y、q、x̂，沿着分析—量化—合成路径查看每个对象。",
          "componentId": "representation-map"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "为什么要先变成潜码",
          "desc": "潜码把图像结构整理到一个更适合量化和概率建模的空间。",
          "componentId": "representation-map"
        }
      ],
      "insight": "一旦表示被明确，问题就变成怎样把它变成更短的离散码。",
      "formula": {
        "lead": "编码器给出连续潜码，舍入后得到离散符号。",
        "unicode": "y = gₐ(x; φ),　q = round(y),　x̂ = gₛ(q; θ)",
        "symbols": [
          {
            "sym": "x",
            "desc": "原图"
          },
          {
            "sym": "y",
            "desc": "连续潜码"
          },
          {
            "sym": "q",
            "desc": "整数码"
          },
          {
            "sym": "φ / θ",
            "desc": "分析 / 合成参数"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "像素图像和潜码不是同一对象",
          "desc": "分析变换会重新组织信息。"
        },
        {
          "icon": "🔧",
          "title": "量化发生在潜码上",
          "desc": "q 是可写入码流的离散表示。"
        },
        {
          "icon": "✨",
          "title": "解码器负责还原",
          "desc": "合成变换由 q 重建 x̂。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "学习变换，而不是只调整量化器",
      "badge": "both",
      "badgeLabel": "方法",
      "bridge": "论文的关键想法是：先学习一个适合图像的非线性坐标系，再让简单的均匀量化器工作。",
      "analogy": {
        "title": "沿轮廓对齐",
        "text": "固定网格未必适合每幅图像的局部结构。论文学习非线性变换，让潜码更适合后续量化。",
        "componentId": "transform-compare"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "切换固定线性 / 学习非线性",
          "desc": "选择一种变换，观察量化器看到的坐标网格如何改变。这是机制示意，不是系数分布实测。",
          "componentId": "transform-compare"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "拖动潜码点到量化格",
          "desc": "拖动一点，查看连续值、最近整数格和重建标记如何同步变化。",
          "componentId": "transform-compare"
        }
      ],
      "insight": "论文因此联合学习分析与合成变换，并把 GDN 用作关键的联合非线性。",
      "formula": {
        "lead": "GDN 在同一空间位置上联合多个通道。",
        "unicode": "uᵢ = wᵢ / √(βᵢ + Σⱼ γᵢⱼ wⱼ²)",
        "symbols": [
          {
            "sym": "wᵢ",
            "desc": "卷积和下采样后的通道响应"
          },
          {
            "sym": "βᵢ、γᵢⱼ",
            "desc": "可学习参数"
          },
          {
            "sym": "uᵢ",
            "desc": "归一化响应"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "变换决定量化器看到什么",
          "desc": "坐标整理是压缩效果的前提。"
        },
        {
          "icon": "🔧",
          "title": "GDN 是通道耦合",
          "desc": "它在同一位置联合调节多个响应。"
        },
        {
          "icon": "✨",
          "title": "量化器仍然简单",
          "desc": "复杂性主要由端到端学习的变换承担。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "λ 如何选择率失真工作点",
      "badge": "both",
      "badgeLabel": "数学",
      "bridge": "换一个 λ，就等于换一种对码率和失真的偏好；论文为不同 λ 分别优化模型。",
      "analogy": {
        "title": "沿边界取舍",
        "text": "压缩目标改变时，理想工作点也会改变。小格子和大格子只示意细节取舍，不对应论文数值曲线。",
        "componentId": "rate-distortion"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "拖动率失真工作点",
          "desc": "在标注为“概念示意”的前沿上拖动一点，观察偏省码率与偏保细节的方向。",
          "componentId": "rate-distortion"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "看 λ 的方向",
          "desc": "拖动点不是读取一个质量分数，而是理解 λ 怎样改变目标偏好。",
          "componentId": "rate-distortion"
        }
      ],
      "insight": "λ 不是质量分数；它改变目标偏好，让不同模型落在率失真曲线的不同位置。",
      "formula": {
        "lead": "目标函数把两项放在同一优化式中。",
        "unicode": "L = R + λD",
        "symbols": [
          {
            "sym": "L",
            "desc": "目标"
          },
          {
            "sym": "R",
            "desc": "码率项"
          },
          {
            "sym": "D",
            "desc": "MSE 失真项"
          },
          {
            "sym": "λ",
            "desc": "非负权衡系数"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "λ 选择偏好",
          "desc": "它不是越大越好或越小越好。"
        },
        {
          "icon": "🔧",
          "title": "前沿只是概念示意",
          "desc": "交互帮助读方向，不伪造曲线坐标。"
        },
        {
          "icon": "✨",
          "title": "一个 λ 对应一个目标",
          "desc": "训练时要明确希望的率失真点。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "舍入不可导，训练需要连续代理",
      "badge": "trn",
      "badgeLabel": "训练",
      "bridge": "实际编码必须舍入，但舍入几乎处处没有有效梯度。论文因此在训练时加入单位宽度均匀噪声。",
      "analogy": {
        "title": "吸附到离散色",
        "text": "实际编码把连续潜码舍入为整数。训练时改用单位宽度均匀噪声，平滑地近似这个过程。",
        "componentId": "quantization-steps"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "逐步拆开量化过程",
          "desc": "按下一步，依次查看连续潜码、实际舍入、梯度问题和训练代理。",
          "componentId": "quantization-steps"
        },
        {
          "kind": "module",
          "id": "5.2",
          "title": "区分训练和部署",
          "desc": "最后一步强调：噪声只是训练代理，实际码流仍写入离散 q。",
          "componentId": "quantization-steps"
        }
      ],
      "insight": "训练时的连续松弛不等于实际编码；论文还用实验检查两者的近似程度。",
      "formula": {
        "lead": "训练代理给潜码加入单位宽度噪声。",
        "unicode": "qᵢ = round(yᵢ);　ỹᵢ = yᵢ + Δᵢ,　Δᵢ ~ Uniform(−1/2, 1/2)",
        "symbols": [
          {
            "sym": "qᵢ",
            "desc": "整数符号"
          },
          {
            "sym": "yᵢ",
            "desc": "连续系数"
          },
          {
            "sym": "Δᵢ",
            "desc": "训练噪声"
          },
          {
            "sym": "ỹᵢ",
            "desc": "松弛后的系数"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "实际编码仍要量化",
          "desc": "部署时不能把连续值直接写入码流。"
        },
        {
          "icon": "🔧",
          "title": "代理让梯度通过",
          "desc": "均匀噪声把不可导步骤换成连续近似。"
        },
        {
          "icon": "✨",
          "title": "近似需要检验",
          "desc": "论文用训练图像检查代理目标与量化目标的一致性。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "潜码概率如何转成码率",
      "badge": "inf",
      "badgeLabel": "机制",
      "bridge": "概率模型把每个量化符号变成编码代价：越不常见的符号，通常需要更多信息。",
      "analogy": {
        "title": "找到对应色档",
        "text": "量化值落入离散色档；概率模型估计每个符号的可能性。这里不填写论文没有给出的通用概率数值。",
        "componentId": "marginal-entropy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "点击一个整数 bin",
          "desc": "点击 −2 到 2 的任一量化区间，查看连续密度在该区间上的积分含义。",
          "componentId": "marginal-entropy"
        },
        {
          "kind": "module",
          "id": "6.2",
          "title": "因子化边缘分布",
          "desc": "论文用独立边缘分布近似潜码概率；这是建模简化，不是完整空间上下文模型。",
          "componentId": "marginal-entropy"
        }
      ],
      "insight": "概率模型连接潜码与码长；论文用分段线性函数近似连续密度。",
      "formula": {
        "lead": "整数符号的概率，是连续密度在量化区间上的积分。",
        "unicode": "Pq(n) = ∫ₙ₋₁⁄₂ⁿ₊₁⁄₂ pᵧ(t) dt",
        "symbols": [
          {
            "sym": "n",
            "desc": "整数符号"
          },
          {
            "sym": "pᵧ",
            "desc": "连续系数密度"
          },
          {
            "sym": "Pq",
            "desc": "量化符号的概率质量"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "概率连接码长",
          "desc": "熵编码依据离散符号概率分配代价。"
        },
        {
          "icon": "🔧",
          "title": "边缘分布是简化假设",
          "desc": "它没有完全建模潜码空间上下文。"
        },
        {
          "icon": "✨",
          "title": "分段线性便于优化",
          "desc": "密度的可微近似服务于训练目标。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "联合优化哪些参数",
      "badge": "trn",
      "badgeLabel": "训练",
      "bridge": "码率项和失真项会同时约束分析、合成与概率模型；它们不是各自独立调完再拼接。",
      "analogy": {
        "title": "守住共同目标",
        "text": "压缩目标同时关心码率和重建误差。论文联合调整变换与概率模型，但每个 λ 都对应单独的模型。",
        "componentId": "loss-map"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "选择损失项",
          "desc": "点击码率、失真或联合，观察它们分别连接哪些参数组。图示反映公式依赖，不是梯度大小。",
          "componentId": "loss-map"
        },
        {
          "kind": "module",
          "id": "7.2",
          "title": "看共享的分析表示",
          "desc": "联合目标让分析变换同时服务于概率代价和重建质量。",
          "componentId": "loss-map"
        }
      ],
      "insight": "松弛后的目标同时含有概率代价和重建失真，λ 决定优化偏好。",
      "formula": {
        "lead": "松弛后的目标同时含有概率代价和重建失真。",
        "unicode": "L(θ,φ,ψ) = E[−Σᵢ log₂ pỹᵢ(ỹᵢ;ψᵢ) + λ d(gs(ga(x;φ)+Δ;θ),x)]",
        "symbols": [
          {
            "sym": "φ",
            "desc": "分析变换参数"
          },
          {
            "sym": "θ",
            "desc": "合成变换参数"
          },
          {
            "sym": "ψ",
            "desc": "边缘概率参数"
          },
          {
            "sym": "Δ",
            "desc": "训练噪声"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "三组参数共同学习",
          "desc": "分析、合成和概率模型在一个目标里相遇。"
        },
        {
          "icon": "🔧",
          "title": "λ 决定优化偏好",
          "desc": "改变 λ 需要重新考虑率失真目标。"
        },
        {
          "icon": "✨",
          "title": "目标在图像集合上估计",
          "desc": "论文以训练图像的期望形式优化。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "GDN 与三阶段变换结构",
      "badge": "trn",
      "badgeLabel": "架构",
      "bridge": "理解目标后，再看网络如何实现它：分析端逐级压缩，合成端用近似逆变换重建。",
      "analogy": {
        "title": "贴合局部边缘",
        "text": "GDN 会联合调节同一位置的多个通道响应。真正的网络结构在下面的可交互图中查看。",
        "componentId": "gdn-architecture"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "点击分析端的阶段",
          "desc": "选择方向和阶段，查看卷积核、通道、下采样倍率与 GDN / IGDN。灰度配置的数字来自论文附录。",
          "componentId": "gdn-architecture"
        },
        {
          "kind": "module",
          "id": "8.2",
          "title": "比较合成端",
          "desc": "合成端的上采样顺序与分析端相反，IGDN 是近似逆变换，参数并不共享。",
          "componentId": "gdn-architecture"
        }
      ],
      "insight": "论文指出架构选择带有启发式成分，系统探索更好的架构仍是开放方向。",
      "formula": {
        "lead": "以分析端 GDN 为例，每个位置对通道响应作联合归一化。",
        "unicode": "uᵢ = wᵢ / √(βᵢ + Σⱼ γᵢⱼ wⱼ²)",
        "symbols": [
          {
            "sym": "wᵢ",
            "desc": "当前通道输入"
          },
          {
            "sym": "βᵢ",
            "desc": "偏置参数"
          },
          {
            "sym": "γᵢⱼ",
            "desc": "通道耦合参数"
          },
          {
            "sym": "uᵢ",
            "desc": "归一化输出"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "三阶段逐级压缩",
          "desc": "灰度模型下采样倍率为 4、2、2。"
        },
        {
          "icon": "🔧",
          "title": "解码端参数独立",
          "desc": "近似 IGDN 并不是严格的数学逆。"
        },
        {
          "icon": "✨",
          "title": "容量会随配置变化",
          "desc": "RGB 与高码率模型会调整通道容量。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "从整数潜码到真实码流",
      "badge": "trn",
      "badgeLabel": "实现",
      "bridge": "熵模型给出概率依据，但报告真实码率还要经过 CABAC，并把必要旁信息计入完整码流。",
      "analogy": {
        "title": "落入编码格",
        "text": "概率模型给符号提供编码依据，完整码流还包含图像尺寸、颜色标记和 λ 等旁信息。",
        "componentId": "cabac-stepper"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "逐步走过 CABAC 决策",
          "desc": "按下一步查看头信息、模式判断、整数方向、后续值和越界回退。",
          "componentId": "cabac-stepper"
        },
        {
          "kind": "module",
          "id": "9.2",
          "title": "估计码率不等于真实码流",
          "desc": "论文报告实际 CABAC bits per pixel，并计入尺寸、颜色类型、λ 索引和量化值等开销。",
          "componentId": "cabac-stepper"
        }
      ],
      "insight": "实际码率要看完整码流；论文还指出该实现的空间上下文利用较粗略。",
      "formula": {
        "lead": "算术编码依据离散概率逐步写出二进制决策。",
        "unicode": "码长 ≈ −log₂ Pq(q)；实际码流还受编码器与旁信息开销影响",
        "symbols": [
          {
            "sym": "q",
            "desc": "量化整数"
          },
          {
            "sym": "Pq",
            "desc": "离散概率"
          },
          {
            "sym": "旁信息",
            "desc": "尺寸、颜色类型和 λ 索引"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "实际码率看完整码流",
          "desc": "不能只看连续概率模型的估计。"
        },
        {
          "icon": "🔧",
          "title": "旁信息也占比特",
          "desc": "尺寸和配置必须能够被解码器读取。"
        },
        {
          "icon": "✨",
          "title": "空间适应仍有限",
          "desc": "作者称该栅格扫描实现的上下文利用较粗略。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "效果、协议与限制",
      "badge": "both",
      "badgeLabel": "结果",
      "bridge": "最后把图像、码率和指标放回实验协议中：图 5 是一张 752×376 示例，不是 24 张 Kodak 的平均值。",
      "analogy": {
        "title": "完成并核对",
        "text": "比较结果之前要同时看图像、码率和指标方向。单张示例不能代替整体评估。",
        "componentId": "figure5-metrics"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "开始比较 Figure 5 单张示例",
          "desc": "按开始比较，再切换 MS-SSIM、luma PSNR 或 chroma PSNR；三种码率接近但并非完全相同。",
          "componentId": "figure5-metrics"
        },
        {
          "kind": "module",
          "id": "10.2",
          "title": "读懂范围与限制",
          "desc": "训练使用 6,507 张 ImageNet 图像，主要测试集为 Kodak 24 张；论文称测试范围内 MS-SSIM 改善，而 PSNR 是多数而非全部图像更优。",
          "componentId": "figure5-metrics"
        }
      ],
      "insight": "Figure 5 的单图结果不能外推为数据集均值；平均率失真曲线还受选点和聚合协议影响。",
      "formula": {
        "lead": "PSNR 将均方误差映射成分贝，MS-SSIM 衡量多尺度结构相似性。",
        "unicode": "PSNR = 10 log₁₀(255² / MSE)",
        "symbols": [
          {
            "sym": "MSE",
            "desc": "均方像素误差"
          },
          {
            "sym": "PSNR",
            "desc": "以 dB 表示的高优指标"
          },
          {
            "sym": "MS-SSIM",
            "desc": "多尺度结构相似性，高优指标"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "Figure 5 是单张示例",
          "desc": "提案方法的 luma MS-SSIM 为 0.9039，不能当作平均结果。"
        },
        {
          "icon": "🔧",
          "title": "指标回答不同问题",
          "desc": "MS-SSIM 重结构，PSNR 重像素误差。"
        },
        {
          "icon": "✨",
          "title": "仍有改进空间",
          "desc": "架构搜索、空间上下文和更强感知目标都值得继续研究。"
        }
      ]
    }
  ]
};
