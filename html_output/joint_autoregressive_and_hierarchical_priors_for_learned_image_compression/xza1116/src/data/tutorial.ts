import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Joint Autoregressive and Hierarchical Priors for Learned Image Compression",
    "titleZh": "联合自回归与层级先验的学习式图像压缩",
    "venue": "NeurIPS 2018",
    "authors": "David Minnen, Johannes Ballé, George Toderici",
    "affiliation": "Google Research",
    "domain": "学习式图像压缩",
    "coreProblem": "图像无关的熵模型没有充分利用潜变量依赖；更强上下文也可能增加串行解码成本。",
    "coreInsight": "把已解码潜变量的因果上下文与先解码的超先验结合，联合预测条件高斯的均值与尺度。",
    "keywords": [
      "自回归上下文",
      "超先验",
      "条件高斯",
      "率失真"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "因子化模型只用固定概率；单独增加上下文仍受解码顺序约束。",
      "componentId": "compression-lab"
    },
    "newMethod": {
      "desc": "超先验和已解码上下文互补地预测均值与尺度，但上下文会带来串行依赖。",
      "componentId": "compression-lab"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "两个信息来源",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "先辨认固定先验没有用到哪些条件信息。",
      "analogy": {
        "title": "调准一枚参考音",
        "text": "调节附近潜码依赖，观察上下文与超先验如何缩小预测不确定性。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "连续增加潜码依赖",
          "desc": "同一潜码位置同时显示因果上下文与超先验提供的条件信息。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "熵模型刻画符号概率，不只是潜变量大小。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "核心问题",
          "desc": "先辨认固定先验没有用到哪些条件信息。"
        },
        {
          "icon": "🧩",
          "title": "机制变化",
          "desc": "上下文与超先验提供不同来源的信息。"
        },
        {
          "icon": "📐",
          "title": "阅读边界",
          "desc": "熵模型刻画符号概率，不只是潜变量大小。"
        }
      ],
      "formula": {
        "lead": "模型同时利用超先验与因果上下文",
        "unicode": "p(ŷᵢ|ẑ,ŷ_<ᵢ)",
        "symbols": [
          {
            "sym": "ẑ",
            "desc": "已解码超潜变量"
          },
          {
            "sym": "ŷ_<ᵢ",
            "desc": "此前已解码的潜变量"
          },
          {
            "sym": "ŷᵢ",
            "desc": "当前位置的量化潜变量"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "潜变量按什么顺序出现",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "明确因果上下文能看到什么。",
      "analogy": {
        "title": "点选乐谱音符",
        "text": "选择潜变量位置，检查当前位置之前哪些符号已解码。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "选择当前潜变量",
          "desc": "查看该位置之前已解码的符号；未来位置不会作为条件。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "当前位置只能依赖已解码前缀，不能读取未来符号。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "先确认输入",
          "desc": "明确因果上下文能看到什么。"
        },
        {
          "icon": "🧩",
          "title": "再追踪路径",
          "desc": "当前位置只能依赖已解码前缀，不能读取未来符号。"
        },
        {
          "icon": "📐",
          "title": "注意条件",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "联合先验的关键洞见",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "对照仅超先验、仅上下文和联合建模。",
      "analogy": {
        "title": "有谱提示，也听已演奏音",
        "text": "同步启动三种先验的示意比较，保持相同初始状态。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "同步对比三种先验",
          "desc": "同步启动仅超先验、仅上下文与联合先验的示意比较。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "因果上下文与传输侧信息抓取不同信息来源。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "比较对象",
          "desc": "对照仅超先验、仅上下文和联合建模。"
        },
        {
          "icon": "🧩",
          "title": "有效证据",
          "desc": "两种先验组合在论文测试的变体中表现更好。"
        },
        {
          "icon": "📐",
          "title": "不可外推",
          "desc": "因果上下文与传输侧信息抓取不同信息来源。"
        }
      ],
      "formula": {
        "lead": "条件高斯由均值与尺度共同参数化",
        "unicode": "p(ŷᵢ|ẑ,ŷ_<ᵢ)≈N(μᵢ,σᵢ²)*U(−½,½)",
        "symbols": [
          {
            "sym": "μᵢ",
            "desc": "条件均值"
          },
          {
            "sym": "σᵢ",
            "desc": "条件尺度"
          },
          {
            "sym": "U",
            "desc": "量化噪声均匀分布"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "条件高斯的两个参数",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "理解预测位置和不确定性分别控制什么。",
      "analogy": {
        "title": "把一个音符调准",
        "text": "连续调整 μ 与 σ，观察当前符号落在分布中的位置。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "调整条件均值与尺度",
          "desc": "同步改变 μ 与 σ，观察符号相对条件分布的位置。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "均值定位当前符号，尺度表示不确定程度。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "参数作用",
          "desc": "理解预测位置和不确定性分别控制什么。"
        },
        {
          "icon": "🧩",
          "title": "状态变化",
          "desc": "均值定位当前符号，尺度表示不确定程度。"
        },
        {
          "icon": "📐",
          "title": "判断成本",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "预测分布包含高斯密度与量化区间",
        "unicode": "N(μᵢ,σᵢ²)*U(−½,½)",
        "symbols": [
          {
            "sym": "N",
            "desc": "高斯分布"
          },
          {
            "sym": "μᵢ",
            "desc": "位置参数"
          },
          {
            "sym": "σᵢ",
            "desc": "尺度参数"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "选择上下文结构",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "检查上下文增强带来的性能与计算权衡。",
      "analogy": {
        "title": "选择排练提示",
        "text": "切换因子化、超先验、上下文或联合结构。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "切换先验结构",
          "desc": "切换因子化、超先验、上下文与联合结构，查看条件路径。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "不同结构需要在压缩表现与计算代价间权衡。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "切换视角",
          "desc": "检查上下文增强带来的性能与计算权衡。"
        },
        {
          "icon": "🧩",
          "title": "观察差异",
          "desc": "不同结构需要在压缩表现与计算代价间权衡。"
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
      "title": "解码为什么串行",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "按符号顺序看见自回归依赖链。",
      "analogy": {
        "title": "一音一音完成旋律",
        "text": "逐步经历前缀恢复、参数预测和下一符号解码。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "逐符号解码",
          "desc": "按前缀、参数预测、符号恢复的顺序推进。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "自回归条件令后续符号等待前面的解码结果。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "解码顺序",
          "desc": "按符号顺序看见自回归依赖链。"
        },
        {
          "icon": "🧩",
          "title": "状态依赖",
          "desc": "自回归条件令后续符号等待前面的解码结果。"
        },
        {
          "icon": "📐",
          "title": "完成条件",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "当前位置的条件只由过去符号构成",
        "unicode": "ŷ_<ᵢ={ŷ₁,…,ŷᵢ₋₁}",
        "symbols": [
          {
            "sym": "i",
            "desc": "当前潜变量位置"
          },
          {
            "sym": "ŷ_<ᵢ",
            "desc": "当前位置之前已解码的潜变量"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "率失真目标",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "连接训练目标与码率失真的工作点。",
      "analogy": {
        "title": "调整练习侧重点",
        "text": "拖动 λ，观察率失真强调变化；示意曲线不是实测曲线。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "移动率失真权重 λ",
          "desc": "连续改变 λ，查看训练目标的率失真侧重点。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "λ 调节码率与失真的相对权重。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "训练目标",
          "desc": "连接训练目标与码率失真的工作点。"
        },
        {
          "icon": "🧩",
          "title": "优化侧重",
          "desc": "λ 调节码率与失真的相对权重。"
        },
        {
          "icon": "📐",
          "title": "结果边界",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "训练目标把总率与失真权重相加",
        "unicode": "L=Rᵧ+R_z+λD",
        "symbols": [
          {
            "sym": "Rᵧ",
            "desc": "图像潜变量码率"
          },
          {
            "sym": "R_z",
            "desc": "超先验码率"
          },
          {
            "sym": "λ",
            "desc": "率失真权重"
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
      "id": "chap-8",
      "title": "组合架构的交互路径",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "区分压缩端生成的信息与解码端已经拥有的信息。",
      "analogy": {
        "title": "检查一个乐谱符号",
        "text": "点选超先验、上下文、熵参数或合成模块。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "点击网络部件",
          "desc": "查看超先验、上下文、熵参数与解码器的信息可见边界。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "编码器、超先验和上下文路径的信息可见性不同。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "组件职责",
          "desc": "区分压缩端生成的信息与解码端已经拥有的信息。"
        },
        {
          "icon": "🧩",
          "title": "有效路径",
          "desc": "编码器、超先验和上下文路径的信息可见性不同。"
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
      "title": "压缩收益与速度的交换",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "理解受限上下文如何改善并行性以及付出的码率成本。",
      "analogy": {
        "title": "拖动节奏标记",
        "text": "拖动上下文范围，比较串行等待与受限上下文的示意变化。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "拖动上下文范围",
          "desc": "比较受限上下文的并行性与特定实验中的文件增量。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "受限上下文在特定设置下以 2.1%/3.1% 文件增量换取并行性。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "关键收益",
          "desc": "理解受限上下文如何改善并行性以及付出的码率成本。"
        },
        {
          "icon": "🧩",
          "title": "付出代价",
          "desc": "受限上下文在特定设置下以 2.1%/3.1% 文件增量换取并行性。"
        },
        {
          "icon": "📐",
          "title": "适用范围",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "总码率包含主潜码与侧信息",
        "unicode": "R_total=Rᵧ+R_z",
        "symbols": [
          {
            "sym": "R_total",
            "desc": "总码率"
          },
          {
            "sym": "Rᵧ",
            "desc": "主潜码率"
          },
          {
            "sym": "R_z",
            "desc": "超先验码率"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "结果与边界",
      "badge": "both",
      "badgeLabel": "结果与边界",
      "bridge": "将 Kodak 指标、平均压缩比较和解码代价分开读。",
      "analogy": {
        "title": "完成一段旋律",
        "text": "逐项显示论文报告的 Kodak 比较和摘要中的平均文件尺寸差异。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "展示 Kodak 结果",
          "desc": "结果注明 Kodak、评价指标和比较对象；摘要平均值单独标注。",
          "componentId": "compression-lab"
        },
        {
          "kind": "module",
          "id": "10.2",
          "title": "选择指标与限制",
          "desc": "切换 PSNR、MS-SSIM 和速度，辨认每项证据支持的范围。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "摘要所述 15.8% 与 8.4% 是论文特定平均比较，不是普遍节省。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "论文结论",
          "desc": "将 Kodak 指标、平均压缩比较和解码代价分开读。"
        },
        {
          "icon": "🧩",
          "title": "支持证据",
          "desc": "论文摘要报告平均文件比既有深度模型小 15.8%、比 BPG 小 8.4%；Kodak 指标另按测试协议比较。自回归变体未实现完整解码器，不能据熵估计推断实际速度。"
        },
        {
          "icon": "📐",
          "title": "局限提醒",
          "desc": "摘要所述 15.8% 与 8.4% 是论文特定平均比较，不是普遍节省。"
        }
      ]
    }
  ]
};
