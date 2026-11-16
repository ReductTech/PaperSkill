import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "High-Fidelity Generative Image Compression",
    "titleZh": "高保真生成式图像压缩",
    "venue": "NeurIPS 2020",
    "authors": "Fabian Mentzer, George Toderici, Michael Tschannen, Eirikur Agustsson",
    "affiliation": "Google Research",
    "domain": "生成式图像压缩",
    "coreProblem": "仅优化像素误差可能偏好模糊重建，而生成细节若脱离输入条件也可能失真。",
    "coreInsight": "HiFiC 联合率、MSE 与 LPIPS 失真和以量化潜变量为条件的对抗损失，在像素保真与感知真实感间权衡。",
    "keywords": [
      "感知压缩",
      "LPIPS",
      "条件 GAN",
      "人类评价"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "仅用率失真目标容易生成平滑结果；感知细节可能不足。",
      "componentId": "compression-lab"
    },
    "newMethod": {
      "desc": "条件判别器读取重建与潜变量，约束生成细节仍与输入相关。",
      "componentId": "compression-lab"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "清晰像素不等于自然观感",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "先区分像素相似度与感知自然度。",
      "analogy": {
        "title": "用铅笔补一笔",
        "text": "连续改变肖像细节压力，比较平滑像素与自然纹理示意。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "观察失真与自然度",
          "desc": "细节压力变化带来像素忠实度与感知纹理间的概念性取舍。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "像素误差较低不必然意味着自然观感。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "核心问题",
          "desc": "先区分像素相似度与感知自然度。"
        },
        {
          "icon": "🧩",
          "title": "机制变化",
          "desc": "像素误差较低不必然意味着自然观感。"
        },
        {
          "icon": "📐",
          "title": "阅读边界",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "目标同时考虑码率与失真",
        "unicode": "L = λr(y) + d(x,x̂)",
        "symbols": [
          {
            "sym": "r(y)",
            "desc": "码率项"
          },
          {
            "sym": "d",
            "desc": "失真项"
          },
          {
            "sym": "λ",
            "desc": "率权重"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "压缩码如何保留条件",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "生成细节仍要受输入潜变量约束。",
      "analogy": {
        "title": "点选肖像局部",
        "text": "选择眼睛、轮廓或纹理，查看它们如何对应输入条件。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "点选潜码线索",
          "desc": "检查肖像局部、潜变量条件与重建区域的对应关系。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "判别器条件绑定于当前重建对应的量化潜变量。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "先确认输入",
          "desc": "生成细节仍要受输入潜变量约束。"
        },
        {
          "icon": "🧩",
          "title": "再追踪路径",
          "desc": "判别器条件绑定于当前重建对应的量化潜变量。"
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
      "title": "加入 GAN 前后",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "比较仅率失真训练与加入对抗项的取舍。",
      "analogy": {
        "title": "同一肖像两种画法",
        "text": "同步启动两侧：无 GAN 与条件 GAN；显示定性纹理差异。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "同步比较无 GAN 与 HiFiC",
          "desc": "同步展示加入条件 GAN 前后的定性变化，不显示虚构 PSNR。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "感知改善伴随像素指标代价，不是免费收益。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "比较对象",
          "desc": "比较仅率失真训练与加入对抗项的取舍。"
        },
        {
          "icon": "🧩",
          "title": "有效证据",
          "desc": "加入 GAN 可改善感知指标，也可能牺牲 PSNR/MS-SSIM。"
        },
        {
          "icon": "📐",
          "title": "不可外推",
          "desc": "感知改善伴随像素指标代价，不是免费收益。"
        }
      ],
      "formula": {
        "lead": "感知失真由 MSE 与 LPIPS 组合",
        "unicode": "d = kₘMSE + kₚLPIPS",
        "symbols": [
          {
            "sym": "MSE",
            "desc": "像素误差"
          },
          {
            "sym": "LPIPS",
            "desc": "感知特征距离"
          },
          {
            "sym": "kₘ,kₚ",
            "desc": "两种失真的权重"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "三类目标一起作用",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "拆解率、失真与对抗目标。",
      "analogy": {
        "title": "调节感知权重 β",
        "text": "实时调节 β，观察概念性纹理强度与像素约束的平衡。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "调节感知权重 β",
          "desc": "改变 β 以观察对抗项的相对作用；画面是目标机制示意。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "β 调节对抗项相对作用，不是无成本提升。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "参数作用",
          "desc": "拆解率、失真与对抗目标。"
        },
        {
          "icon": "🧩",
          "title": "状态变化",
          "desc": "β 调节对抗项相对作用，不是无成本提升。"
        },
        {
          "icon": "📐",
          "title": "判断成本",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "完整目标加入以潜变量为条件的对抗项",
        "unicode": "L=λr(y)+d(x,x̂)−βlogD(x̂,y)",
        "symbols": [
          {
            "sym": "β",
            "desc": "对抗项权重"
          },
          {
            "sym": "D",
            "desc": "条件判别器"
          },
          {
            "sym": "y",
            "desc": "量化潜变量条件"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "判别器为什么看 y",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "理解判别器为何以潜变量为条件。",
      "analogy": {
        "title": "检查参考画框",
        "text": "切换图像输入与图像加潜变量条件，查看判别路径。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "切换判别输入",
          "desc": "在图像与图像加潜变量条件之间切换，查看判别路径。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "条件判别是论文设计，不能保证消除所有幻觉。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "切换视角",
          "desc": "理解判别器为何以潜变量为条件。"
        },
        {
          "icon": "🧩",
          "title": "观察差异",
          "desc": "条件判别是论文设计，不能保证消除所有幻觉。"
        },
        {
          "icon": "📐",
          "title": "保留限定",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "判别器的输入包括重建与条件潜变量",
        "unicode": "D(x̂,y)",
        "symbols": [
          {
            "sym": "x̂",
            "desc": "重建图像"
          },
          {
            "sym": "y",
            "desc": "量化潜变量条件"
          },
          {
            "sym": "D",
            "desc": "判别器"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "从预训练到对抗微调",
      "badge": "inf",
      "badgeLabel": "论文机制",
      "bridge": "按论文叙述区分初始化与后续训练阶段。",
      "analogy": {
        "title": "一笔一笔画完肖像",
        "text": "推进率失真预训练、GAN 初始化、对抗优化、评估。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "逐步查看训练阶段",
          "desc": "按预训练、GAN 初始化、对抗优化与评估顺序浏览。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "论文报告预训练初始化和后续对抗优化阶段。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "解码顺序",
          "desc": "按论文叙述区分初始化与后续训练阶段。"
        },
        {
          "icon": "🧩",
          "title": "状态依赖",
          "desc": "论文报告预训练初始化和后续对抗优化阶段。"
        },
        {
          "icon": "📐",
          "title": "完成条件",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "分辨率与归一化",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "比较 InstanceNorm 与 ChannelNorm 的统计位置。",
      "analogy": {
        "title": "改变肖像画布尺寸",
        "text": "连续改变画幅，观察归一化统计示意变化。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "title": "改变画布尺寸",
          "desc": "连续改变画幅，观察不同归一化统计位置的示意差异。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "论文观察到跨分辨率变暗，并以 ChannelNorm 缓解；原因是作者假设。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "训练目标",
          "desc": "比较 InstanceNorm 与 ChannelNorm 的统计位置。"
        },
        {
          "icon": "🧩",
          "title": "优化侧重",
          "desc": "论文观察到跨分辨率变暗，并以 ChannelNorm 缓解；原因是作者假设。"
        },
        {
          "icon": "📐",
          "title": "结果边界",
          "desc": "解释结果时同时说明数据集、指标与实验条件。"
        }
      ],
      "formula": {
        "lead": "ChannelNorm 按位置对通道统计",
        "unicode": "μₕw=(1/C)Σc f_chw",
        "symbols": [
          {
            "sym": "f_chw",
            "desc": "位置 (h,w) 的通道特征"
          },
          {
            "sym": "C",
            "desc": "通道数"
          },
          {
            "sym": "μₕw",
            "desc": "该位置的通道均值"
          }
        ]
      }
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "编码器、生成器、判别器",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "查看编码、重建、率建模与判别职责。",
      "analogy": {
        "title": "点选画画工具",
        "text": "点击 E、P、G、D，标出训练与压缩路径。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "title": "点击网络部件",
          "desc": "查看 E、P、G、D 的职责，并确认 D 只参与训练。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "判别器参与训练，不随压缩比特流发送。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "组件职责",
          "desc": "查看编码、重建、率建模与判别职责。"
        },
        {
          "icon": "🧩",
          "title": "有效路径",
          "desc": "判别器参与训练，不随压缩比特流发送。"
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
      "title": "自动指标的盲点",
      "badge": "trn",
      "badgeLabel": "训练与推理",
      "bridge": "分别看像素、感知与人类偏好证据。",
      "analogy": {
        "title": "换一支观察镜",
        "text": "切换 PSNR、MS-SSIM、LPIPS、FID/KID 或人类偏好。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "title": "切换评价方式",
          "desc": "查看像素、感知和人类偏好指标各自能支持的结论。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "没有单一指标能完整预测论文中的人类偏好排序。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "关键收益",
          "desc": "分别看像素、感知与人类偏好证据。"
        },
        {
          "icon": "🧩",
          "title": "付出代价",
          "desc": "没有单一指标能完整预测论文中的人类偏好排序。"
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
      "title": "结果与失败案例",
      "badge": "both",
      "badgeLabel": "结果与边界",
      "bridge": "将受控用户研究与低码率失败现象并列。",
      "analogy": {
        "title": "检查完成的肖像",
        "text": "先展示 .237 bpp HiFiC 与 .504 bpp BPG 的偏好比较，再查看失败例。",
        "componentId": "compression-lab"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "title": "复现用户研究对照",
          "desc": "显示 .237 bpp HiFiC 与 .504 bpp BPG，并注明样本与裁剪 2AFC 协议。",
          "componentId": "compression-lab"
        },
        {
          "kind": "module",
          "id": "10.2",
          "title": "选择失效场景",
          "desc": "切换低码率微小文字与小脸案例，查看论文报告的局限。",
          "componentId": "compression-lab"
        }
      ],
      "insight": "结果属于该用户研究协议；微小文字与小脸仍可能失真。",
      "takeaways": [
        {
          "icon": "🔎",
          "title": "论文结论",
          "desc": "将受控用户研究与低码率失败现象并列。"
        },
        {
          "icon": "🧩",
          "title": "支持证据",
          "desc": "用户研究中，14 位参与者对 20 张图进行 4,876 次两两比较，偏好 .237 bpp HiFiC 而非 .504 bpp BPG；该结论限于所用裁剪与 2AFC 协议。"
        },
        {
          "icon": "📐",
          "title": "局限提醒",
          "desc": "结果属于该用户研究协议；微小文字与小脸仍可能失真。"
        }
      ]
    }
  ]
};
