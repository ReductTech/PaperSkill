import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "OScaR: The Occam's Razor for Extreme KV Cache Quantization in LLMs and Beyond",
    "titleZh": "OScaR：面向 LLM 及更多场景的极端 KV Cache 量化",
    "venue": "arXiv:2605.19660v3 · 2026",
    "authors": "Zunhai Su, Rui Yang, Chao Zhang, Yaxiu Liu, Yifan Zhang, Wei Wu, Jing Xiong, Dayou Du, Xialie Zhuang, Yulei Qian, Yuchen Xie, Yik-Chung Wu, Hongxia Yang, Ngai Wong",
    "affiliation": "清华大学 · 美团 LongCat · 香港大学 · 爱丁堡大学 · UCAS · 香港理工大学",
    "domain": "大语言模型 / KV Cache / 极端低比特量化 / 多模态",
    "coreProblem": "极端压缩下按通道量化被 Token Norm Imbalance (TNI) 拖垮；直接按 token 缩放又会制造假离群值。",
    "coreInsight": "Canalized Rotation（Hadamard 搅匀）+ Omni-Token Scaling（逐 token 范数归一）→ INT2 近无损；3.0× 解码、5.3× 显存、4.1× 吞吐。",
    "keywords": [
      "KV cache 量化",
      "INT2",
      "TNI",
      "Hadamard 旋转",
      "token 归一化",
      "多模态"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "一锅结块、咸淡不齐的汤，锅沿溢出；直接 INT2 量化、直接按 token 缩放，越调越糟。",
      "componentId": "kv-hero-old"
    },
    "newMethod": {
      "desc": "先搅匀（Hadamard 旋转）、再逐碗调咸淡（token 范数归一）、最后浓缩装罐（INT2），架子整齐。",
      "componentId": "kv-hero-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "汤锅装不下：为什么需要极端 KV 量化",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "长上下文与多模态让 KV cache 线性增长，成为显存主瓶颈。这一章用一只装不下的汤锅，带出 INT2 与 8× 浓缩的必要性。",
      "analogy": {
        "title": "锅装不下",
        "text": "汤越熬越多，<b>锅装不下</b>。KV cache 也一样。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "汤锅容量",
          "desc": "拖动上下文长度，看 FP16 与 INT2 的相对 KV 体积，理解 128K 为什么必须压缩。",
          "componentId": "m1-pot"
        }
      ],
      "insight": "长上下文的主要成本是 KV，不是权重；把每个元素压到 2bit，才能用 5.3× 的显存节省装下 128K 与更大 batch。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "KV 线性长",
          "desc": "随序列长度线性涨。"
        },
        {
          "icon": "🔧",
          "title": "多模态更重",
          "desc": "视觉/音频 token 也进缓存。"
        },
        {
          "icon": "✨",
          "title": "INT2",
          "desc": "每元素 2bit，整体省 5.3×。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "结块与咸淡：Token Norm Imbalance",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "Key 有少数固定通道的“结块”，不同 token 的范数又像咸淡一样不齐。这一章建立 TNI 的直觉，并指出低范数 token 就是注意力汇。",
      "analogy": {
        "title": "结块与咸淡",
        "text": "锅里有<b>结块</b>，碗里有<b>咸淡</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "结块与淡碗",
          "desc": "拖动检查线扫过 token，看到少数 token 范数极低，理解它们为何撑大量化范围。",
          "componentId": "m2-tni"
        }
      ],
      "insight": "问题不只是通道结块，还有 token 之间的范数差；少数低范数 token（注意力汇）会把按通道量化的范围撑大。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "通道结块",
          "desc": "Key 少数固定通道特别大。"
        },
        {
          "icon": "🔧",
          "title": "咸淡不齐",
          "desc": "token 范数差很大。"
        },
        {
          "icon": "✨",
          "title": "淡碗是注意力汇",
          "desc": "低范数 token 最关键。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "核心洞见：先搅匀，再调味",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "对抗 TNI 不能只做逐 token 缩放。这一章用四种做法的消融，说明为什么必须“先旋转、再归一化”。",
      "analogy": {
        "title": "先搅再调",
        "text": "<b>先搅匀</b>，再逐碗调。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "四种做法",
          "desc": "切换“基线 / 只缩放 / 只旋转 / 两者”，比较 WorldSense 分数。",
          "componentId": "m3-order"
        }
      ],
      "insight": "只缩放会更差（17.61 < 22.64），只旋转不够（37.74），两者合用才最好（38.36）。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "只缩放更差",
          "desc": "17.61 < 22.64。"
        },
        {
          "icon": "🔧",
          "title": "只旋转不够",
          "desc": "37.74，还没到最好。"
        },
        {
          "icon": "✨",
          "title": "两者合用",
          "desc": "38.36。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "直接调味的陷阱：越调越咸",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "直接按 token 缩放看似合理，却会把淡碗放大成假离群值。这一章讲清 Scaling-Induced Outlier Artifact 的条件与后果。",
      "analogy": {
        "title": "盐粒结晶",
        "text": "直接给淡碗加盐，<b>结晶</b>反而更大。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "artifact 三步",
          "desc": "分步展示正常 token、淡 token、缩放后假离群值的形成。",
          "componentId": "m4-artifact"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "拖动淡碗",
          "desc": "拖动一个低范数 token 进入缩放区，观察假离群值与量化误差。",
          "componentId": "m4-drag"
        }
      ],
      "insight": "缩放本身没错，错在“先缩放、后打散”：淡 token 在正常 token 很小的通道里变成 0.5，把范围从 0.01 撑大 50×。",
      "formula": {
        "lead": "把正常 token 和淡 token 都缩放到同一范数后，淡 token 在正常 token 很小的通道里反而更大，这就是假离群值。",
        "unicode": "αc ≫ β · max_{j≠d} a_j，其中 α = N/‖b‖₂，β = N/‖a‖₂",
        "symbols": [
          {
            "sym": "a",
            "desc": "正常 token（第 d 通道是离群通道）。"
          },
          {
            "sym": "b",
            "desc": "低范数 token，各通道约为 c。"
          },
          {
            "sym": "α / β",
            "desc": "对 b / a 的缩放系数。"
          },
          {
            "sym": "N",
            "desc": "目标范数。"
          },
          {
            "sym": "c",
            "desc": "淡 token 的通道值量级。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "淡碗被放大",
          "desc": "0.1 → 0.5。"
        },
        {
          "icon": "🔧",
          "title": "正常 token 更小",
          "desc": "0.01，范围被撑 50×。"
        },
        {
          "icon": "✨",
          "title": "所以要先搅匀",
          "desc": "打散结块再缩放。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "搅匀的数学：Canalized Rotation",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "要打散结块，OScaR 用 Hadamard 变换把少数通道的能量摊到所有通道。这一章讲清它为什么等价、为什么便宜，以及 Value 的离线旋转。",
      "analogy": {
        "title": "搅匀",
        "text": "搅一搅，<b>结块散开</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "旋转流程",
          "desc": "点击流程节点，理解 Q/K 在线 FHT、Value 离线旋转与注意力等价性。",
          "componentId": "m5-rotate"
        }
      ],
      "insight": "Hadamard 是正交变换：Q 和 K 都乘同一个 H，点积不变；FHT 只要 O(d log d)，Value 的旋转还能离线融进权重。",
      "formula": {
        "lead": "Hadamard 矩阵是正交矩阵，乘上它会把向量能量均匀摊开；Q 和 K 都乘同一个 H，点积不变。",
        "unicode": "X̃_Q = H X_Q，X̃_K = H X_K；X̃_Q · X̃_Kᵀ = X_Q Hᵀ H X_Kᵀ = X_Q X_Kᵀ",
        "symbols": [
          {
            "sym": "H",
            "desc": "Hadamard 矩阵（正交，HᵀH = I）。"
          },
          {
            "sym": "X_Q / X_K",
            "desc": "Query / Key。"
          },
          {
            "sym": "X̃_Q / X̃_K",
            "desc": "旋转后的 Q/K。"
          },
          {
            "sym": "O(d log d)",
            "desc": "Fast Hadamard Transform 的复杂度。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "正交变换",
          "desc": "不改变点积。"
        },
        {
          "icon": "🔧",
          "title": "Q/K 都转",
          "desc": "注意力等价。"
        },
        {
          "icon": "✨",
          "title": "Value 离线",
          "desc": "融进 W_V/W_O，零运行时开销。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "逐碗调咸淡：Omni-Token Scaling",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "结块打散后，逐 token 计算 L2 范数并统一，就不会制造假离群值。这一章讲清归一化公式与 L2/rsqrt 的选择。",
      "analogy": {
        "title": "逐碗调咸淡",
        "text": "每碗都调到<b>同一刻度</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "归一化方式",
          "desc": "对比 L2、rsqrt、Max、MeanAbs 四种缩放系数，理解为什么选 rsqrt。",
          "componentId": "m6-scale"
        }
      ],
      "insight": "L2 与 rsqrt 相当且最好；Max 会被极端通道带崩（Qwen2.5-7B 14.47 vs 42.57）。rsqrt 因硬件效率被采用。",
      "formula": {
        "lead": "对每个 Key token 求 L2 范数，除以它把范数变成 1；反量化时再乘回原范数。rsqrt 是 1/√(Σx²) 的硬件近似。",
        "unicode": "s_K = ‖X_K‖₂，X̃_K = X_K / s_K；反量化时 X_K = X̂_K · s_K",
        "symbols": [
          {
            "sym": "X_K",
            "desc": "一个 Key token 向量。"
          },
          {
            "sym": "s_K",
            "desc": "该 token 的 L2 范数。"
          },
          {
            "sym": "X̃_K",
            "desc": "归一化后的 token。"
          },
          {
            "sym": "X̂_K",
            "desc": "反量化后的归一化 token。"
          },
          {
            "sym": "rsqrt",
            "desc": "硬件倒数平方根近似。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🎯",
          "title": "逐 token 归一",
          "desc": "每碗到同一刻度。"
        },
        {
          "icon": "🔧",
          "title": "L2/rsqrt 最稳",
          "desc": "Max 会崩。"
        },
        {
          "icon": "✨",
          "title": "反量化乘回",
          "desc": "恢复原范数。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "快速分装：系统与 CUDA kernel",
      "badge": "inf",
      "badgeLabel": "基础必读",
      "bridge": "两步变换如果各算各的，会把省下的显存赔进延迟。这一章看 OScaR 如何用三个融合 kernel 把搅、调、装一次做完。",
      "analogy": {
        "title": "快速分装台",
        "text": "搅、调、装<b>一次完成</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "三个 kernel",
          "desc": "点击流程节点，理解 FHT+scaling、量化、反量化+attention 的融合。",
          "componentId": "m7-kernel"
        }
      ],
      "insight": "三个融合 kernel 减少搬运：FHT 是 O(d log d)，rsqrt 是硬件指令，反量化直接和注意力一起算。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "三个 kernel",
          "desc": "搅、量、算。"
        },
        {
          "icon": "🔧",
          "title": "FHT O(d log d)",
          "desc": "比矩阵乘便宜。"
        },
        {
          "icon": "✨",
          "title": "融合才快",
          "desc": "128K 3.0×。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "从熬汤到上桌：端到端流水线",
      "badge": "trn",
      "badgeLabel": "训练细节",
      "bridge": "前面分别讲了问题、顺序、旋转、归一化和 kernel。这一章把它们串成 prefill 建库、decode 增量、取用合并的完整流水线。",
      "analogy": {
        "title": "熬汤到上桌",
        "text": "一条流水线，<b>不回锅</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "prefill / decode",
          "desc": "点击流程节点，理解两个阶段各自做什么、残差窗口在哪。",
          "componentId": "m8-pipeline"
        }
      ],
      "insight": "OScaR 是“建库 + 增量 + 取用”的流式方案：Q/K 在线 FHT，Key 归一化后按通道量化，Value 离线旋转后按 token 量化，残差窗口留最近 R 个。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "prefill 建库",
          "desc": "首 token 也照常处理。"
        },
        {
          "icon": "🔧",
          "title": "decode 增量",
          "desc": "残差窗口 R。"
        },
        {
          "icon": "✨",
          "title": "取用三步",
          "desc": "反量化、反归一化、注意力。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "选浓度：INT2、组大小与多模态",
      "badge": "trn",
      "badgeLabel": "训练细节",
      "bridge": "INT2 是论文主战场，但组大小和场景要选。这一章比较位宽、组大小，并把 OScaR 放到 KIVI/TurboQuant+ 的坐标里。",
      "analogy": {
        "title": "选浓度",
        "text": "不是越浓越好，<b>按场景选</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "位宽与组大小",
          "desc": "切换位宽与组大小，比较精度与压缩率。",
          "componentId": "m9-config"
        },
        {
          "kind": "module",
          "id": "9.2",
          "title": "方法对比",
          "desc": "点击路线，比较 KIVI、TurboQuant+、OScaR 的精度与解码开销。",
          "componentId": "m9-compare"
        }
      ],
      "insight": "INT2 是主结果（8×、近无损）；组大小 LongBench 用 32、OCR/DocVQA/MMAU 用 128；OScaR 比 KIVI 准、比 TurboQuant+ 轻。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "INT2 主打",
          "desc": "8×，近无损。"
        },
        {
          "icon": "🔧",
          "title": "组大小",
          "desc": "32 或 128。"
        },
        {
          "icon": "✨",
          "title": "场景",
          "desc": "文本/多模态/全模态。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "两家厨房比一比：结果、速度与局限",
      "badge": "both",
      "badgeLabel": "深入原理",
      "bridge": "机制讲完，最后把精度、显存、延迟放到同一把尺子上比较，并说清 OScaR 的边界。",
      "analogy": {
        "title": "两家比一比",
        "text": "一家锅溢，一家<b>又省又快</b>。",
        "componentId": "kv-analogy"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "结果对照",
          "desc": "按下开始，让各方案在同一坐标上赛跑，并切换精度／显存／延迟三个指标。",
          "componentId": "m10-race"
        }
      ],
      "insight": "OScaR 在 LongBench-E/NIAH/OCRBench/DocVQA/MMAU-Pro 上接近或超过 16bit；128K 解码 3.0×、显存 5.3×、吞吐 4.1×；但短上下文更慢、在线变换有开销、非 LLM 场景未验证。",
      "takeaways": [
        {
          "icon": "🎯",
          "title": "近无损",
          "desc": "LongBench 41.75 vs 41.70。"
        },
        {
          "icon": "🔧",
          "title": "128K 3.0×",
          "desc": "30.9 vs 92.9 ms。"
        },
        {
          "icon": "✨",
          "title": "边界",
          "desc": "短上下文更慢；非 LLM 场景待验证。"
        }
      ]
    }
  ],
  "bilibili": [
    {
      "bvid": "BV1fcaN6fENi",
      "title": "到底什么是KV Cache，为啥不是QKV Cache，一个动画彻底搞懂！",
      "reason": "动画讲清 KV Cache 是什么、为什么不是 QKV，对应 §1/§3.1。",
      "cover": "https://i2.hdslb.com/bfs/archive/b729cf3a52bb2dddcc68cd5d71c8065903aeb062.jpg",
      "views": "70166播放"
    },
    {
      "bvid": "BV1pqeQ6BE3L",
      "title": "KV Cache各种量化的智商与速度",
      "reason": "直接讨论 KV Cache 各种量化的精度与速度，对应 §4/§6/§9。",
      "cover": "https://i1.hdslb.com/bfs/archive/3a3772dd90bd943f2f4a4f37a30879abdd33e824.jpg",
      "views": "6863播放"
    },
    {
      "bvid": "BV17m411f7Cm",
      "title": "大模型量化一网打尽（一）理论基础",
      "reason": "量化理论基础，帮助理解位宽、缩放与归一化（§5/§6）。",
      "cover": "https://i2.hdslb.com/bfs/archive/358b87ff40846f2922064033b3bb858af8c65ac5.jpg",
      "views": "31519播放"
    },
    {
      "bvid": "BV1gTWo6MEag",
      "title": "【Transformer】MLA：把 KV Cache 压成一个隐向量",
      "reason": "MLA 把 KV Cache 压成隐向量，补足另一条压缩路线（§9）。",
      "cover": "https://i1.hdslb.com/bfs/archive/db2b3ce483037f01c14307fea8fa13720a49b31f.png",
      "views": "438播放"
    }
  ]
};
