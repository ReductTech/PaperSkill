import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Variational Image Compression with a Scale Hyperprior",
    "titleZh": "基于尺度超先验的变分图像压缩",
    "venue": "ICLR 2018",
    "authors": "Johannes Ballé, David Minnen, Saurabh Singh, Sung Jin Hwang, Nick Johnston",
    "affiliation": "Google Research",
    "domain": "学习式图像压缩",
    "coreProblem": "固定的因子化熵模型无法利用图像潜变量中的空间依赖。",
    "coreInsight": "额外编码紧凑的超潜变量 z，再用它预测图像潜变量 y 在不同位置的尺度。",
    "keywords": [
      "尺度超先验",
      "熵模型",
      "率失真",
      "图像压缩"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "固定因子化分布不读取当前图像的局部不确定性。",
      "componentId": "compression-lab"
    },
    "newMethod": {
      "desc": "先传输 z，再据此预测 y 的空间尺度；z 的码率也计入总成本。",
      "componentId": "compression-lab"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "空间变化让固定先验吃亏",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "先看到旧熵模型在空间变化上的限制。",
      "analogy": {
        "title": "相机对焦",
        "text": "移动取景框，观察不同区域的细节起伏。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "连续改变区域差异",
          "desc": "固定尺度与图像条件尺度同步显示，曲线只作机制示意。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "固定先验可能失配，但不是所有因子化模型都必然失败。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "核心问题",
          "desc": "先看到旧熵模型在空间变化上的限制。"
        },
        {
          "icon": "🧩",
          "title": "机制变化",
          "desc": "固定尺度与局部差异之间出现失配。"
        },
        {
          "icon": "📐",
          "title": "阅读边界",
          "desc": "固定先验可能失配，但不是所有因子化模型都必然失败。"
        }
      ],
      "formula": {
        "lead": "率失真目标的结构",
        "unicode": "L = R + λD",
        "symbols": [
          {
            "sym": "R",
            "desc": "码率项"
          },
          {
            "sym": "D",
            "desc": "失真项"
          },
          {
            "sym": "λ",
            "desc": "率失真权重"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "图像如何变成潜码",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "从图像进入分析变换与量化潜变量。",
      "analogy": {
        "title": "点击取景区域",
        "text": "点选平滑、边缘或纹理区域，查看它映射到哪个潜码区域。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "选择潜变量区域",
          "desc": "点选取景区域，查看分析变换后的潜码位置。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "取景区域对应变换后的潜码，不是直接发送像素块。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "先确认输入",
          "desc": "从图像进入分析变换与量化潜变量。"
        },
        {
          "icon": "🧩",
          "title": "再追踪路径",
          "desc": "取景区域对应变换后的潜码，不是直接发送像素块。"
        },
        {
          "icon": "📐",
          "title": "注意条件",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "图像经分析变换后再量化",
        "unicode": "y = gₐ(x)， ŷ = Q(y)",
        "symbols": [
          {
            "sym": "x",
            "desc": "输入图像"
          },
          {
            "sym": "gₐ",
            "desc": "分析变换"
          },
          {
            "sym": "y",
            "desc": "连续潜变量"
          },
          {
            "sym": "Q",
            "desc": "量化"
          },
          {
            "sym": "ŷ",
            "desc": "量化潜变量"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "超先验的核心想法",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "理解侧信息怎样帮助预测局部尺度。",
      "analogy": {
        "title": "测光后再曝光",
        "text": "同一画面分别使用固定先验与 z 条件尺度估计。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "同一画面两种估计",
          "desc": "同步比较固定先验与 z 条件尺度；两侧从相同画面开始。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "两个面板是机制示意，不代表论文原图。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "比较对象",
          "desc": "理解侧信息怎样帮助预测局部尺度。"
        },
        {
          "icon": "🧩",
          "title": "有效证据",
          "desc": "同一图像的 z 可帮助预测 y 的空间尺度。"
        },
        {
          "icon": "📐",
          "title": "不可外推",
          "desc": "两个面板是机制示意，不代表论文原图。"
        }
      ],
      "formula": {
        "lead": "超分析生成侧信息，超合成预测尺度",
        "unicode": "z = hₐ(y)， σ = hₛ(ẑ)",
        "symbols": [
          {
            "sym": "z",
            "desc": "连续超潜变量"
          },
          {
            "sym": "ẑ",
            "desc": "量化侧信息"
          },
          {
            "sym": "σ",
            "desc": "条件高斯尺度"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "把侧信息也计入预算",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "把 y、z 两路码率放在同一张账单里。",
      "analogy": {
        "title": "调整曝光补偿",
        "text": "拖动 λ，观察率失真权重变化；条形比例仅用于解释。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "调整率失真预算",
          "desc": "λ 改变率与失真的相对权重；图中比例仅为教学示意。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "z 不是免费信息，判断价值要看总码率与失真。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "参数作用",
          "desc": "把 y、z 两路码率放在同一张账单里。"
        },
        {
          "icon": "🧩",
          "title": "状态变化",
          "desc": "z 不是免费信息，判断价值要看总码率与失真。"
        },
        {
          "icon": "📐",
          "title": "判断成本",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "总码率包含图像潜变量和超潜变量",
        "unicode": "R = Rᵧ + R_z， L = R + λD",
        "symbols": [
          {
            "sym": "Rᵧ",
            "desc": "图像潜变量码率"
          },
          {
            "sym": "R_z",
            "desc": "侧信息码率"
          },
          {
            "sym": "D",
            "desc": "失真"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "训练目标决定细节取舍",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "对比不同失真指标下的优化目标。",
      "analogy": {
        "title": "切换成像风格",
        "text": "在 MSE 与 MS-SSIM 之间切换，观察示意细节响应。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "切换失真指标",
          "desc": "在 MSE 与 MS-SSIM 间切换，比较不同的细节分配倾向。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "MSE 与 MS-SSIM 会带来不同细节分配。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "切换视角",
          "desc": "对比不同失真指标下的优化目标。"
        },
        {
          "icon": "🧩",
          "title": "观察差异",
          "desc": "MSE 与 MS-SSIM 会带来不同细节分配。"
        },
        {
          "icon": "📐",
          "title": "保留限定",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "解码先读 z 再读 y",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "按真实依赖顺序推进解码过程。",
      "analogy": {
        "title": "逐步完成一张照片",
        "text": "依次读取 ẑ、预测尺度、解码 ŷ 并合成 x̂。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "逐步解码",
          "desc": "按依赖顺序查看 ẑ、σ、ŷ 与 x̂ 的恢复过程。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "解码 ẑ 后才能得到预测 y 所需的尺度信息。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "解码顺序",
          "desc": "按真实依赖顺序推进解码过程。"
        },
        {
          "icon": "🧩",
          "title": "状态依赖",
          "desc": "解码 ẑ 后才能得到预测 y 所需的尺度信息。"
        },
        {
          "icon": "📐",
          "title": "完成条件",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "离散符号概率由连续高斯分布与量化区间决定",
        "unicode": "p(ŷᵢ|σᵢ)=∫[ŷᵢ−½,ŷᵢ+½]N(t;0,σᵢ²)dt",
        "symbols": [
          {
            "sym": "ŷᵢ",
            "desc": "第 i 个量化潜符号"
          },
          {
            "sym": "σᵢ",
            "desc": "预测尺度"
          },
          {
            "sym": "N",
            "desc": "零均值高斯分布"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "端到端联合训练",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "将模型训练目标和率失真权重联系起来。",
      "analogy": {
        "title": "调整相机曝光",
        "text": "连续调节 λ，观察率失真侧重点改变；不显示虚构测量点。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "移动 λ 看目标变化",
          "desc": "λ 连续变化时，率失真目标的强调随之改变；画面仅作示意。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "λ 控制率失真目标的相对权重。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "训练目标",
          "desc": "将模型训练目标和率失真权重联系起来。"
        },
        {
          "icon": "🧩",
          "title": "优化侧重",
          "desc": "λ 控制率失真目标的相对权重。"
        },
        {
          "icon": "📐",
          "title": "结果边界",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "主变换与超变换的分工",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "沿着分析、超分析、超合成、图像合成辨认路径。",
      "analogy": {
        "title": "检查取景器里的部件",
        "text": "点击模型部件，查看它生成 y、生成 z、预测 σ 或重建图像。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "点击模型部件",
          "desc": "查看分析、超分析、超合成与图像合成各自的输入输出。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "超先验是辅助预测路径，不是第二个图像解码器。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "组件职责",
          "desc": "沿着分析、超分析、超合成、图像合成辨认路径。"
        },
        {
          "icon": "🧩",
          "title": "有效路径",
          "desc": "超先验是辅助预测路径，不是第二个图像解码器。"
        },
        {
          "icon": "📐",
          "title": "架构约束",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "侧信息比例与适用边界",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "讨论额外信息成本与条件建模收益的平衡。",
      "analogy": {
        "title": "拖动焦点标记",
        "text": "拖动焦点，观察空间尺度图与侧信息比例示意。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "拖动观察局部尺度",
          "desc": "拖动焦点查看空间尺度示意；z 占比来自论文的 Kodak MSE 设置。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "论文报告的 z 占比较小，但总率仍需计入 z。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "关键收益",
          "desc": "讨论额外信息成本与条件建模收益的平衡。"
        },
        {
          "icon": "🧩",
          "title": "付出代价",
          "desc": "论文报告的 z 占比较小，但总率仍需计入 z。"
        },
        {
          "icon": "📐",
          "title": "适用范围",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "率由两种潜变量的编码成本组成",
        "unicode": "R_total = Rᵧ + R_z",
        "symbols": [
          {
            "sym": "R_total",
            "desc": "总码率"
          },
          {
            "sym": "Rᵧ",
            "desc": "图像潜变量码率"
          },
          {
            "sym": "R_z",
            "desc": "超潜变量码率"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "结果、指标与局限",
      "badge": "both",
      "badgeLabel": "结果与边界",
      "bridge": "最后按数据集和失真指标读结果。",
      "analogy": {
        "title": "完成一张 Kodak 照片",
        "text": "启动结果卡，再切换 PSNR 或 MS-SSIM 查看论文结论边界。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "运行 Kodak 结果对照",
          "desc": "显示论文的 Kodak 率失真比较；不补造未核实的 BD-rate 数值。",
          "componentId": "compression-lab"
        },
        {
          "kind": "module",
          "id": "10.2",
          "title": "切换评价视角",
          "desc": "比较 PSNR 与 MS-SSIM 的论文结论及其训练设置边界。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "Kodak 上的比较依赖训练与评价指标；不外推为所有图像。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "论文结论",
          "desc": "最后按数据集和失真指标读结果。"
        },
        {
          "icon": "🧩",
          "title": "支持证据",
          "desc": "Kodak 上的比较依赖训练与评价指标；不外推为所有图像。"
        },
        {
          "icon": "📐",
          "title": "局限提醒",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    }
  ]
};
