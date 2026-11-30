import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Checkerboard Context Model for Efficient Learned Image Compression",
    "titleZh": "用于高效学习式图像压缩的棋盘格上下文模型",
    "venue": "CVPR 2021",
    "authors": "Dailan He, Yaoyan Zheng, Baocheng Sun, Yan Wang, Hongwei Qin",
    "affiliation": "学习式图像压缩研究",
    "domain": "高效熵解码",
    "coreProblem": "空间自回归上下文要求逐位置扫描，串行依赖限制并行解码。",
    "coreInsight": "把潜变量位置分成锚点与非锚点，先并行解码锚点，再用锚点上下文并行解码非锚点。",
    "keywords": [
      "棋盘格上下文",
      "并行解码",
      "锚点掩码",
      "熵模型"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "逐位置扫描依赖上一符号，空间位置越多，串行步骤越长。",
      "componentId": "compression-lab"
    },
    "newMethod": {
      "desc": "两轮解码：先锚点，后非锚点；保留可用近邻上下文并扩大并行度。",
      "componentId": "compression-lab"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "逐位置解码的瓶颈",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "先看空间自回归为什么难以并行。",
      "analogy": {
        "title": "画笔沿一行前进",
        "text": "连续增加示意位置数，查看串行依赖长度与两轮次数。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "连续增加位置数",
          "desc": "网格位置数变化时，串行链长度增长而两轮数保持固定。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "逐位置串行链长度随潜变量位置数增加。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "核心问题",
          "desc": "先看空间自回归为什么难以并行。"
        },
        {
          "icon": "🧩",
          "title": "机制变化",
          "desc": "逐位置串行链长度随潜变量位置数增加。"
        },
        {
          "icon": "📐",
          "title": "阅读边界",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "传统逐位置上下文随空间位置增长",
        "unicode": "serial steps ∝ H×W",
        "symbols": [
          {
            "sym": "H,W",
            "desc": "潜变量网格高度与宽度"
          },
          {
            "sym": "serial steps",
            "desc": "逐位置依赖步骤"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "锚点与非锚点",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "弄清楚棋盘掩码把空间位置分成哪些组。",
      "analogy": {
        "title": "点选一个方格",
        "text": "选中格会标出锚点/非锚点属性和当前轮可见上下文。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "选择棋盘格位置",
          "desc": "点选位置，查看它属于锚点还是非锚点以及可用上下文。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "锚点先解码，非锚点可使用已恢复锚点。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "先确认输入",
          "desc": "弄清楚棋盘掩码把空间位置分成哪些组。"
        },
        {
          "icon": "🧩",
          "title": "再追踪路径",
          "desc": "锚点先解码，非锚点可使用已恢复锚点。"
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
      "title": "串行与两轮并行",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "对比逐位置扫描和两轮并行解码次序。",
      "analogy": {
        "title": "同一棋盘画两遍",
        "text": "同步启动：左侧逐格填，右侧先填全部锚点再补非锚点。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "同步播放串行与两轮并行",
          "desc": "同步启动两种解码顺序；动画比较顺序而非实际速度。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "并行来自依赖重排，非锚点仍使用锚点上下文。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "比较对象",
          "desc": "对比逐位置扫描和两轮并行解码次序。"
        },
        {
          "icon": "🧩",
          "title": "有效证据",
          "desc": "两轮方案重排依赖以扩大并行，不是取消所有上下文。"
        },
        {
          "icon": "📐",
          "title": "不可外推",
          "desc": "并行来自依赖重排，非锚点仍使用锚点上下文。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "上下文的码率收益",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "探索上下文预测与率节省的概念关系。",
      "analogy": {
        "title": "调整近邻预测",
        "text": "拖动近邻强度，看预测贡献和概念码率节省曲线变化。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "探索近邻预测价值",
          "desc": "近邻强度驱动概念性码率曲线，区分示意与表中测量。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "随机遮挡分析显示近邻预测更有贡献，不说明远邻永远无用。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "参数作用",
          "desc": "探索上下文预测与率节省的概念关系。"
        },
        {
          "icon": "🧩",
          "title": "状态变化",
          "desc": "随机遮挡分析显示近邻预测更有贡献，不说明远邻永远无用。"
        },
        {
          "icon": "📐",
          "title": "判断成本",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "比较有无掩码上下文的码率节省比例",
        "unicode": "η(M)=(R₀−R_M)/R₀×100%",
        "symbols": [
          {
            "sym": "M",
            "desc": "上下文掩码"
          },
          {
            "sym": "R₀",
            "desc": "不使用上下文掩码时的率"
          },
          {
            "sym": "R_M",
            "desc": "使用掩码 M 时的率"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "掩码方案对比",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "读懂随机掩码分析里四种设置的数字。",
      "analogy": {
        "title": "换一张刷子模板",
        "text": "在串行/棋盘格与 3×3/5×5 间切换，显示表 1 数值。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "切换掩码设置",
          "desc": "显示表 1 的四种随机掩码节省率，并明确这不是最终 codec 测试。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "表 1 的 15.7%/15.8% 属于随机掩码分析，不是最终 codec。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "切换视角",
          "desc": "读懂随机掩码分析里四种设置的数字。"
        },
        {
          "icon": "🧩",
          "title": "观察差异",
          "desc": "表 1 的 15.7%/15.8% 属于随机掩码分析，不是最终 codec。"
        },
        {
          "icon": "📐",
          "title": "保留限定",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "训练目标包含码率与失真权衡",
        "unicode": "L = R + λD",
        "symbols": [
          {
            "sym": "R",
            "desc": "码率"
          },
          {
            "sym": "D",
            "desc": "失真"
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
      "id": "chap-6",
      "title": "两轮解码步骤",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "按信息可见顺序完成两轮解码。",
      "analogy": {
        "title": "分两轮填好棋盘",
        "text": "推进超先验、锚点、锚点上下文、非锚点、图像合成。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "逐步解码锚点与非锚点",
          "desc": "按超先验、锚点、锚点上下文、非锚点、合成顺序推进。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "第二轮只使用第一轮已恢复的锚点信息。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "解码顺序",
          "desc": "按信息可见顺序完成两轮解码。"
        },
        {
          "icon": "🧩",
          "title": "状态依赖",
          "desc": "第二轮只使用第一轮已恢复的锚点信息。"
        },
        {
          "icon": "📐",
          "title": "完成条件",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "解码顺序分为锚点组与非锚点组",
        "unicode": "M = M_anchor ∪ M_non-anchor",
        "symbols": [
          {
            "sym": "M_anchor",
            "desc": "第一轮锚点位置"
          },
          {
            "sym": "M_non-anchor",
            "desc": "第二轮非锚点位置"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "训练随机掩码模型",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "区分上下文机制分析与最终 codec。",
      "analogy": {
        "title": "改变 stencil 采样",
        "text": "调整随机掩码多样性，固定显示最终评价掩码。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "改变训练掩码采样",
          "desc": "改变分析用随机掩码范围，同时保留最终评价掩码提示。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "随机掩码模型用于分析上下文，不等同于最终编解码器。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "训练目标",
          "desc": "区分上下文机制分析与最终 codec。"
        },
        {
          "icon": "🧩",
          "title": "优化侧重",
          "desc": "随机掩码模型用于分析上下文，不等同于最终编解码器。"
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
      "title": "熵参数路径",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "检查两轮期间解码端可见的模型组件。",
      "analogy": {
        "title": "点选棋盘结构部件",
        "text": "选择超先验、掩码上下文、熵参数或解码器。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "点击两轮结构",
          "desc": "查看超先验、掩码上下文、熵参数与解码器的有效路径。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "有效数据路径取决于每轮解码端已经拥有的符号。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "组件职责",
          "desc": "检查两轮期间解码端可见的模型组件。"
        },
        {
          "icon": "🧩",
          "title": "有效路径",
          "desc": "有效数据路径取决于每轮解码端已经拥有的符号。"
        },
        {
          "icon": "📐",
          "title": "架构约束",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "熵参数依赖侧信息与当前轮可见上下文",
        "unicode": "p(ŷᵢ|ẑ, context)",
        "symbols": [
          {
            "sym": "ẑ",
            "desc": "超先验侧信息"
          },
          {
            "sym": "context",
            "desc": "该轮可用上下文"
          },
          {
            "sym": "ŷᵢ",
            "desc": "待解码潜符号"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "速度与失真取舍",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "把论文速度结论限制在其测试条件内。",
      "analogy": {
        "title": "拖动上下文范围",
        "text": "连续查看概念性码率与延迟变化，并单独显示论文实测结论。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "拖动上下文范围",
          "desc": "概念性码率/延迟同步变化；论文 >40× 只指上下文解码。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "论文报告上下文解码超过 40 倍加速，依赖硬件和实现，非端到端通用倍数。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "关键收益",
          "desc": "把论文速度结论限制在其测试条件内。"
        },
        {
          "icon": "🧩",
          "title": "付出代价",
          "desc": "论文报告上下文解码超过 40 倍加速，依赖硬件和实现，非端到端通用倍数。"
        },
        {
          "icon": "📐",
          "title": "适用范围",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "实验结果与局限",
      "badge": "both",
      "badgeLabel": "结果与边界",
      "bridge": "分清随机掩码动机与最终模型系统结果。",
      "analogy": {
        "title": "完成一块棋盘画布",
        "text": "展示两轮系统的率失真结论和上下文解码结果。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "展示论文系统结果",
          "desc": "结果依论文测试配置限定，区分上下文解码速度与端到端速度。",
          "componentId": "compression-lab"
        },
        {
          "kind": "module",
          "id": "10.2",
          "title": "切换证据来源",
          "desc": "在随机掩码分析与最终编解码器结果间切换。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "测试设置下最终模型两轮解码的率失真接近串行上下文；论文另报告上下文解码 >40×，不是通用端到端倍数。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "论文结论",
          "desc": "分清随机掩码动机与最终模型系统结果。"
        },
        {
          "icon": "🧩",
          "title": "支持证据",
          "desc": "测试设置下最终模型两轮解码的率失真接近串行上下文；论文另报告上下文解码 >40×，不是通用端到端倍数。"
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
