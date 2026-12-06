import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "QuaRot: Outlier-Free 4-Bit Inference in Rotated LLMs",
    "titleZh": "QuaRot：旋转 LLM 中的无离群值 4bit 推理",
    "venue": "arXiv:2404.00456v2 · 2024",
    "authors": "Saleh Ashkboos, Amirkeivan Mohtashami, Maximilian L. Croci, Bo Li, Pashmina Cameron, Martin Jaggi, Dan Alistarh, Torsten Hoefler, James Hensman",
    "affiliation": "ETH Zurich · EPFL · Microsoft Research · Microsoft · IST Austria & NeuralMagic",
    "domain": "大语言模型 / 4bit 量化 / 旋转 / 高效推理",
    "coreProblem": "激活/Key 的极端离群值让 4bit 量化很难；已有方法要么保留高精度通道，要么需要复杂混合精度 kernel。",
    "coreInsight": "用随机 Hadamard 旋转消除离群值（计算等价），并把旋转融进权重：W4A4KV4 端到端 4bit，70B 仅掉 0.47 PPL、保留 99% 零样本。",
    "keywords": [
      "4bit 量化",
      "Hadamard 旋转",
      "计算不变性",
      "W4A4KV4",
      "离群值"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "大沙发卡在窄门，长边和桌腿顶住门框；对应原始离群值，4bit 量化卡住。",
      "componentId": "qr-hero-old"
    },
    "newMethod": {
      "desc": "同一件沙发转 90°，长边对齐门框，轻松通过；对应旋转 + 融进权重，4bit 端到端。",
      "componentId": "qr-hero-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "卡在门口：为什么需要旋转",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "4bit 量化的难点不是权重，而是激活/Key 的极端离群值。这一章用一张卡在窄门里的沙发，带出 W4A4KV4 的目标。",
      "analogy": {
        "title": "卡在门口",
        "text": "沙发长边<b>卡住门框</b>。离群值也卡住 4bit。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "门宽与家具",
          "desc": "拖动门宽，看家具能否通过，理解 4bit 的“窄门”约束。",
          "componentId": "m1-door"
        }
      ],
      "insight": "4bit 最省显存，但原始家具太宽；不能拆掉模型，只能改变朝向。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "4bit 最省",
          "desc": "权重/激活/KV 都 4bit。"
        },
        {
          "icon": "🔧",
          "title": "难点在激活",
          "desc": "离群值让 4bit 崩。"
        },
        {
          "icon": "✨",
          "title": "不能拆",
          "desc": "要保持模型输出不变。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "长边与突出物：离群值",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "激活里有少数通道幅值极大，像家具突出的长边/桌腿。这一章用直方图看清它们如何撑大量化范围。",
      "analogy": {
        "title": "长边与桌腿",
        "text": "少数<b>突出物</b>决定门的宽度。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "直方图与长边",
          "desc": "拖动检查线扫过通道，看到少数通道幅值远超其他，理解量化范围被撑大。",
          "componentId": "m2-outlier"
        }
      ],
      "insight": "问题在少数通道，不在所有值；它们把 4bit 的范围撑大，其他值被压扁，所以必须把长边摊开。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "少数通道",
          "desc": "3 个左右就够毁掉 4bit。"
        },
        {
          "icon": "🔧",
          "title": "撑大范围",
          "desc": "其他值被压扁。"
        },
        {
          "icon": "✨",
          "title": "要摊开",
          "desc": "旋转是办法。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "核心洞见：转一转，形状不变",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "正交旋转不改变家具形状/模型输出，只改变朝向。这一章用“转与不转”的对比，建立计算不变性的直觉。",
      "analogy": {
        "title": "转一转",
        "text": "形状不变，<b>只换朝向</b>。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "转与不转",
          "desc": "切换“原始 / 旋转”，比较通过性与输出一致性。",
          "componentId": "m3-rotate"
        }
      ],
      "insight": "旋转是“换坐标”，不是“改模型”；长边对齐门框后宽度变小，但输出完全不变。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "形状不变",
          "desc": "只是换朝向。"
        },
        {
          "icon": "🔧",
          "title": "输出不变",
          "desc": "计算等价。"
        },
        {
          "icon": "✨",
          "title": "门变宽",
          "desc": "长边对齐后能过。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "核心数学：正交旋转与 Hadamard",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "把“转一转”写成可计算的等价变换：插入正交 Q，输出不变；用随机 Hadamard 让旋转 O(d log d)。",
      "analogy": {
        "title": "转盘与卡扣",
        "text": "转过去，再用<b>反向卡扣</b>抵消。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "等价三步",
          "desc": "分步展示插入 Q、融合 Qᵀ、用 Hadamard 快速实现。",
          "componentId": "m4-math"
        }
      ],
      "insight": "Q 必须正交，转过去才能用 Qᵀ 完全抵消；Hadamard 是正交矩阵，还能用快速变换 O(d log d) 实现。",
      "formula": {
        "lead": "在线性层两边插入一个正交矩阵和它的转置，二者抵消；旋转后激活的离群值被摊开。",
        "unicode": "Y = XW = (XQ)(QᵀW)，Q Qᵀ = I；随机 Hadamard H̃ = H · diag(s)",
        "symbols": [
          {
            "sym": "X",
            "desc": "激活。"
          },
          {
            "sym": "W",
            "desc": "权重。"
          },
          {
            "sym": "Q",
            "desc": "正交旋转矩阵。"
          },
          {
            "sym": "Qᵀ",
            "desc": "转置，也是逆。"
          },
          {
            "sym": "H",
            "desc": "Walsh-Hadamard 矩阵。"
          },
          {
            "sym": "diag(s)",
            "desc": "随机 ±1 对角矩阵。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "正交才等价",
          "desc": "Q Qᵀ = I。"
        },
        {
          "icon": "🔧",
          "title": "两边夹",
          "desc": "左乘 Q、右乘 Qᵀ。"
        },
        {
          "icon": "✨",
          "title": "Hadamard 快",
          "desc": "O(d log d)，每层 1.5 次。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "提前转好：把旋转融进权重",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "每次前向都转太贵。这一章讲如何把 Q 和 RMSNorm 缩放吸收进权重，让推理时零额外旋转。",
      "analogy": {
        "title": "提前转好",
        "text": "仓里<b>转好固定</b>，搬时不用再转。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "融合流程",
          "desc": "点击流程节点，理解 RMSNorm 缩放吸收、权重预乘、输出侧后乘与运行时零开销。",
          "componentId": "m5-fuse"
        }
      ],
      "insight": "RMSNorm 只除以范数，旋转不改变范数；把 diag(α) 和 Q 都吸收进两侧权重，推理只看到已旋转的权重。",
      "formula": {
        "lead": "RMSNorm 只除以范数，旋转不改变范数，所以可以先旋转激活，再把旋转吸收进两侧权重。",
        "unicode": "RMSNorm(X) = RMSNorm(XQᵀ)Q；W_k ← Qᵀ diag(α) W_k，W_out ← W_out Q",
        "symbols": [
          {
            "sym": "RMSNorm(·)",
            "desc": "只做归一化，不含缩放。"
          },
          {
            "sym": "diag(α)",
            "desc": "RMSNorm 的可学习缩放，吸收进权重。"
          },
          {
            "sym": "Q / Qᵀ",
            "desc": "旋转及其逆。"
          },
          {
            "sym": "W_k",
            "desc": "左侧权重。"
          },
          {
            "sym": "W_out",
            "desc": "输出侧权重。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "拆缩放",
          "desc": "diag(α) 进权重。"
        },
        {
          "icon": "🔧",
          "title": "左预乘、右后乘",
          "desc": "两侧抵消。"
        },
        {
          "icon": "✨",
          "title": "运行时零旋转",
          "desc": "搬时不用再转。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "三个位置：残差、注意力、FFN",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "只转整体不够：FFN 的 down-proj、注意力的 V/O、Q/K 都要单独处理，才能让所有矩阵乘都 4bit。",
      "analogy": {
        "title": "四处都要转",
        "text": "整体、柜格、抽屉、<b>门把手</b>。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "旋转位置",
          "desc": "切换残差/FFN/Attention/Key，理解每个位置转什么、怎么融合。",
          "componentId": "m6-sites"
        },
        {
          "kind": "module",
          "id": "6.2",
          "title": "注意力融合流程",
          "desc": "点击流程节点，理解 V/O 的离线融合与 Q/K 的在线旋转。",
          "componentId": "m6-flow"
        }
      ],
      "insight": "残差用全局 Q 融进权重；FFN 在 down-proj 前在线 H 并融进 W_down；V/O 按头离线融；Q/K 因 RoPE 只能在线按头转。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "残差",
          "desc": "全局 Q，融进权重。"
        },
        {
          "icon": "🔧",
          "title": "FFN/V-O",
          "desc": "在线 H + 离线融合。"
        },
        {
          "icon": "✨",
          "title": "Q/K",
          "desc": "RoPE 后在线按头转。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "量化：GPTQ 权重 + RTN 激活",
      "badge": "trn",
      "badgeLabel": "训练细节",
      "bridge": "旋转只是把家具变窄，真正压到 4bit 还要量化。这一章讲 GPTQ/RTN 的分工与选择边界。",
      "analogy": {
        "title": "精细装 vs 快装",
        "text": "大件<b>精细拆</b>，小件<b>现场快装</b>。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "GPTQ vs RTN",
          "desc": "对比 4bit/8bit 下 GPTQ 与 RTN 的 PPL，理解“旋转不等于无损 4bit”。",
          "componentId": "m7-quant"
        }
      ],
      "insight": "8bit RTN 无损；4bit RTN 在小模型掉点明显（7B 8.37 vs 5.47），所以 4bit 优先 GPTQ；旋转本身不需要校准。",
      "formula": {
        "lead": "4bit 对称量化把每行激活按最大绝对值缩放到 −7..7，再取整；KV 用非对称、组大小 128。",
        "unicode": "s = max(|x|) / 7，x_q = round(x / s)，x̂ = x_q · s；KV：Δ = (max−min)/(2^b−1)，z = round(−min/Δ)",
        "symbols": [
          {
            "sym": "s",
            "desc": "每行激活的对称缩放。"
          },
          {
            "sym": "x_q / x̂",
            "desc": "量化整数 / 反量化值。"
          },
          {
            "sym": "Δ / z",
            "desc": "KV 非对称量化的步长 / 零点。"
          },
          {
            "sym": "b",
            "desc": "位宽（4/8）。"
          },
          {
            "sym": "7",
            "desc": "INT4 最大可表示值。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "旋转不等于量化",
          "desc": "还要 GPTQ/RTN。"
        },
        {
          "icon": "🔧",
          "title": "4bit 小模型用 GPTQ",
          "desc": "RTN 8.37。"
        },
        {
          "icon": "✨",
          "title": "8bit RTN 无损",
          "desc": "5.50 vs 5.47。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "从仓库到新家：端到端 4bit 流水线",
      "badge": "trn",
      "badgeLabel": "训练细节",
      "bridge": "前面分别讲了旋转、融合、量化。这一章把它们串成离线改权重 + 在线激活/KV 量化的完整 4bit 推理流水线。",
      "analogy": {
        "title": "仓库到新家",
        "text": "一条路线，<b>门门都 4bit</b>。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "离线 / 在线",
          "desc": "点击流程节点，理解离线旋转/量化与在线激活/KV 量化的分工。",
          "componentId": "m8-pipeline"
        }
      ],
      "insight": "4bit 不是“全部 4bit”：离线做旋转 + GPTQ，在线做 per-token 激活量化和 4bit 矩阵乘；查询和 softmax 仍 FP16。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "离线",
          "desc": "旋转 + GPTQ。"
        },
        {
          "icon": "🔧",
          "title": "在线",
          "desc": "激活/KV 量化。"
        },
        {
          "icon": "✨",
          "title": "查询 FP16",
          "desc": "矩阵乘 4bit。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "选门宽：4/6/8bit、组大小与模型",
      "badge": "trn",
      "badgeLabel": "训练细节",
      "bridge": "4bit 最省但最挑模型；6/8bit 更稳；组越小越准但开销更大。这一章给出位宽、组大小与模型的选型边界。",
      "analogy": {
        "title": "选门宽",
        "text": "不是越窄越好，<b>按家具选</b>。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "位宽与组大小",
          "desc": "切换 4/6/8bit 与组大小，比较 PPL 与压缩率。",
          "componentId": "m9-config"
        },
        {
          "kind": "module",
          "id": "9.2",
          "title": "方法对比",
          "desc": "点击路线，比较 SmoothQuant、QUIK、QuaRot 的精度与是否保留高精度通道。",
          "componentId": "m9-compare"
        }
      ],
      "insight": "4bit 是主结果；6/8bit 是保守选项；组越小越准但 scale/kernel 更复杂；Llama-3/Phi-3 比 Llama-2 更敏感。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "4bit 主结果",
          "desc": "6.10/5.93。"
        },
        {
          "icon": "🔧",
          "title": "8bit 保守",
          "desc": "几乎无损。"
        },
        {
          "icon": "✨",
          "title": "模型差异",
          "desc": "Llama-3/Phi-3 更敏感。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "两家搬家队比一比：结果、速度与局限",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "机制讲完，最后把精度、显存、速度放到同一把尺子上比较，并说清 QuaRot 的边界。",
      "analogy": {
        "title": "两队比一比",
        "text": "一队卡门，一队<b>转一下就过</b>。",
        "componentId": "qr-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "结果对照",
          "desc": "按下开始，让各方案在同一坐标上赛跑，并切换精度／显存／速度三个指标。",
          "componentId": "m10-race"
        }
      ],
      "insight": "QuaRot 在 Llama-2 上 4bit 接近 FP16、70B 保留 99% 零样本；prefill 最高 3.33×、解码显存 3.89×；但 Llama-3/Phi-3 更敏感、4bit RTN 小模型掉点、4bit KV 小 batch 更慢。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "70B 4bit",
          "desc": "+0.47 PPL，99% 零样本。"
        },
        {
          "icon": "🔧",
          "title": "prefill 3.33×",
          "desc": "显存 3.89×。"
        },
        {
          "icon": "✨",
          "title": "边界",
          "desc": "Llama-3/Phi-3 更敏感；小 batch KV 更慢。"
        }
      ]
    }
  ],
  "bilibili": [
    {
      "bvid": "BV1jvep67Eoa",
      "title": "[178]. QuaRot：旋转矩阵消除异常值，4 比特无损推理，论文精读",
      "reason": "QuaRot 论文精读：旋转矩阵消除异常值、4bit 推理，直接对应全文。",
      "cover": "https://i0.hdslb.com/bfs/archive/7f6e7c783c8cd8dab52de98734c2167ffc8b4829.png",
      "views": "636播放"
    },
    {
      "bvid": "BV1Y2tdziEYz",
      "title": "大模型量化的旋转技巧(quarot in LLM)",
      "reason": "专讲大模型量化的旋转技巧，对应 §3/§4 的 Hadamard 与等价变换。",
      "cover": "https://i0.hdslb.com/bfs/archive/631e80cf298d7e29e03f6bcc2ca47eebec1394f3.jpg",
      "views": "340播放"
    },
    {
      "bvid": "BV1XnyZBFEib",
      "title": "Quarot",
      "reason": "QuaRot 专题讲解，补充论文精读视角。",
      "cover": "https://i0.hdslb.com/bfs/archive/560c40d27b5e33dff9a270c04dd99bfccf048cf2.jpg",
      "views": "84播放"
    },
    {
      "bvid": "BV17m411f7Cm",
      "title": "大模型量化一网打尽（一）理论基础",
      "reason": "大模型量化理论基础，帮助理解位宽、缩放与组大小（§7/§9）。",
      "cover": "https://i2.hdslb.com/bfs/archive/358b87ff40846f2922064033b3bb858af8c65ac5.jpg",
      "views": "31782播放"
    }
  ]
};
