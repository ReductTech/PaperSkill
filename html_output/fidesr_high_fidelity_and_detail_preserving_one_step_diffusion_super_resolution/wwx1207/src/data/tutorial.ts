import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "FiDeSR: High-Fidelity and Detail-Preserving One-Step Diffusion Super-Resolution",
    "titleZh": "FiDeSR：高保真、保细节的一步扩散超分辨率",
    "venue": "arXiv:2603.02692v1 · cs.CV · 2026",
    "authors": "Aro Kim, Myeongjin Jang, Chaewon Moon, Youngjin Shin, Jinwoo Jeong, Sang-hyo Park",
    "affiliation": "庆北国立大学（KNU）· 韩国电子技术研究院（KETI）",
    "domain": "真实世界图像超分辨率 / 一步扩散 / 潜空间残差精修",
    "coreProblem": "一步扩散超分：结构会歪，纹理也回不来。",
    "coreInsight": "把损失压到难修的位置，补一道稠密残差，再按门控注入低/高频。",
    "keywords": [
      "real-world super-resolution",
      "one-step diffusion",
      "detail-aware weighting",
      "latent residual refinement",
      "frequency injection"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "多步扩散（50–200 步）",
      "desc": "反复试印五十次以上，纹理才补齐，试印堆成厚厚一叠。",
      "componentId": "fd-cover"
    },
    "newMethod": {
      "title": "FiDeSR（1 步）",
      "desc": "一次曝光，补一道局部光，再压两张滤片。",
      "componentId": "fd-cover"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 一步放大缺了什么",
      "modules": [
        {
          "kind": "module",
          "id": "m-steps",
          "title": "试印次数与代价",
          "desc": "拖动档位，对比一步与多步方案的真实耗时和 DRealSR LPIPS。",
          "componentId": "ch1-steps"
        },
        {
          "kind": "module",
          "id": "m-fail",
          "title": "三类失败的缺口",
          "desc": "点选三张废片，看结构、纹理、过火分别在哪儿出问题。",
          "componentId": "ch1-fail"
        }
      ],
      "scenes": [
        {
          "id": "ch1-steps",
          "title": "试印次数与代价",
          "goal": "拖动试印次数档位，观察纹理层数、推理耗时与 DRealSR LPIPS 如何一起变化。",
          "summary": "把 50–200 次去噪压到 1 次，省下 42–96 倍时间，但纹理层数也一起变薄；感知指标并不随步数单调变好。",
          "interaction": "拖动「试印次数」滑块 1 步 → 200 步，晾片绳上的当前相片被高亮，耗时条与 LPIPS 读数同步更新",
          "next": "一步法把时间压下来了，但相纸上到底少了什么？下一张挂片告诉你。",
          "notes": "数据：Table 6（耗时，补充材料，硬件未在该表说明）与 Table 1 DRealSR（LPIPS）。注意 LPIPS 与步数不单调：AddSR 4 步 0.3695 差于 PASD 20 步 0.3176，StableSR 200 步 0.3306 差于 SeeSR 50 步 0.3141，因此反馈不得暗示「多走几步必然更好」。相纸上的纹理层数只是「试印次数」的示意，不是论文图像。",
          "componentId": "ch1-steps",
          "moduleId": "m-steps"
        },
        {
          "id": "ch1-fail",
          "title": "三类失败各自缺什么",
          "goal": "点选三张废片（原文 Figure 2 的样例），判断它缺的是保真（结构/低频）还是细节（高频），并对应到本文的一个部件。",
          "summary": "AddSR 结构歪、OSEDiff 纹理平、PiSA-SR 局部过火；三者分别由 LRRB、LFIM、DAW+LRRB 应对。",
          "interaction": "点击 (b) AddSR / (c) OSEDiff / (d) PiSA-SR 三个挂片标签，橙色括线移动到原文 Figure 2 的对应面板，右侧说明同步切换",
          "next": "既然缺的不止一处，训练时该往哪儿用力？",
          "notes": "证据：p.2 §1 与 Figure 2 caption，均为作者在同一张样例上的定性观察，不是统计结论。Figure 2 为论文原图，来源见 manifest（page 2, Figure 2）。",
          "componentId": "ch1-fail",
          "moduleId": "m-fail"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · DAW：训练时该往哪儿用力",
      "modules": [
        {
          "kind": "module",
          "id": "m-weight",
          "title": "难度权重图 W_DAW = D ⊙ E",
          "desc": "拖动遮挡板，看细节图与误差图相乘后权重落在哪里。",
          "componentId": "ch2-weight"
        },
        {
          "kind": "module",
          "id": "m-loss",
          "title": "感知误差占比 p 与加权损失",
          "desc": "拖动 p，观察误差图混合、权重图与两项加权损失同步变化。",
          "componentId": "ch2-loss"
        }
      ],
      "scenes": [
        {
          "id": "ch2-weight",
          "title": "难度权重图 W_DAW = D ⊙ E",
          "goal": "拖动遮挡板并切换「仅细节 / 仅误差 / 相乘」三种模式，判断权重应该落在什么位置。",
          "summary": "细节图 D 指出「哪里纹理密」，误差图 E 指出「哪里还没修对」，两者逐元素相乘才得到真正该用力的位置。",
          "interaction": "用指针拖动遮挡板在相纸上移动；点击三个标签切换 D、E、D⊙E；右侧权重读数与橙色热度同步更新",
          "next": "单个位置决定了，整张图的损失又怎么按 p 分配？",
          "notes": "证据：Eq.(3) 细节图为 Sobel、Laplacian、局部方差在 xH 上的响应均值；Eq.(7) W=D⊙E；DAW 同时缩放 L_rec 与 CSD（p.5 末段）。演示器的 D 用梯度与局部方差近似，E 由合成残差给出，权重读数是按式 (3)(7) 构造的演示量，不是论文实测图。论文没有报告 p 的取值。",
          "componentId": "ch2-weight",
          "moduleId": "m-weight"
        },
        {
          "id": "ch2-loss",
          "title": "感知误差占比 p 与两项加权损失",
          "goal": "拖动 p，观察误差图从「像素差主导」过渡到「感知差主导」，以及两项加权损失此消彼长。",
          "summary": "误差图 E 由像素 L1 与 LPIPS 按 p 混合；同一张 W_DAW 再逐元素乘到 MSE 与 LPIPS 两项上。",
          "interaction": "拖动「感知误差占比 p」滑块 0→1，两张场图、两个损失条与反馈同步变化",
          "next": "权重只解决「往哪儿用力」，可残差本身还只有一个数。",
          "notes": "证据：Eq.(6) 与 Eq.(10)；λ_mse=1、λ_lpips=2 见 §4.1。论文未给出 p 的具体取值，本页只演示方向，不声称某个 p 最优。损失条为演示量，按式 (10) 在同一张合成场上计算。",
          "componentId": "ch2-loss",
          "moduleId": "m-loss"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · LRRB：一次总补偿之后",
      "modules": [
        {
          "kind": "module",
          "id": "m-residual",
          "title": "从标量补偿到稠密修正 Δr",
          "desc": "先做一次总补偿，再用补光笔在残差带上补出 Δr，对比两种残余。",
          "componentId": "ch3-residual"
        },
        {
          "kind": "module",
          "id": "m-arch",
          "title": "LRRB 的位置、形状与实测增益",
          "desc": "在原文 Figure 4 上点选三条管线，读出 LRRB 插在哪一步、张量是什么形状。",
          "componentId": "ch3-arch"
        }
      ],
      "scenes": [
        {
          "id": "ch3-residual",
          "title": "从标量补偿到稠密修正 Δr",
          "goal": "先调总补偿强度，再用补光笔沿残差带涂一遍，比较「仅全局」与「全局＋补光」的残余。",
          "summary": "一次全局残差只能整体压一次，方向相反的部分压不干净；LRRB 学的是一个与残差位置对齐的稠密修正 Δr。",
          "interaction": "拖动「总补偿强度 c」滑块，然后在相纸上按住指针涂补光；残余 MSE 与残差带颜色同步变化，「重画补光」可清空笔迹",
          "next": "这个「稠密修正」在真实网络里长什么样？",
          "notes": "证据：Eq.(8)(9) r′=r+Δr、z_r=z_L−r′；Table 3 真实平均改善 1.62%（DIV2K 1.24%、DRealSR 1.99%、RealSR 1.62%——注意 RealSR 该行实际变差 0.1029→0.1045）。页内 MSE 读数是演示量，定义与 Table 3 不同，不可直接对比。",
          "componentId": "ch3-residual",
          "moduleId": "m-residual"
        },
        {
          "id": "ch3-arch",
          "title": "LRRB 的位置、形状与实测增益",
          "goal": "点选 ESRGAN / PiSA-SR / FiDeSR 三条管线，说出 LRRB 插在哪一步、输入输出是什么形状。",
          "summary": "LRRB 接收 [z_L, r] 的拼接，经 1×1 卷积、RRDB 密集块、再经 1×1 卷积输出 Δr；它只在潜空间补一道，不改变单步结构。",
          "interaction": "点击三个管线标签，橙色括线在原文 Figure 4 上移动到对应行，右侧流程、形状与高频误差读数同步",
          "next": "残差修好了，可高频本身还是不够——推理时还有两张滤片。",
          "notes": "证据：p.5 §3.4 与 Figure 4；Table 3 的 0.1049→0.1032。形状 4×64×64 按 SD2.1 VAE 下采样推算（论文未逐一列出），RRDB 块数论文未报告——这两点必须在页内说明。Figure 4 为论文原图（page 5, Figure 4）。",
          "componentId": "ch3-arch",
          "moduleId": "m-arch"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · LFIM：低频买保真，高频买纹理",
      "modules": [
        {
          "kind": "module",
          "id": "m-band",
          "title": "低频与高频的注入强度",
          "desc": "拖截止半径与两个强度滑块，在 Table 4 的真实曲线上看指标怎么换。",
          "componentId": "ch4-band"
        },
        {
          "kind": "module",
          "id": "m-gate",
          "title": "空间门与通道门的开合",
          "desc": "移动空间门开口、开关四个通道，看注入能量落在细节区还是平坦区。",
          "componentId": "ch4-gate"
        }
      ],
      "scenes": [
        {
          "id": "ch4-band",
          "title": "低频与高频的注入强度",
          "goal": "拖动截止半径与 lf_alpha / hf_beta，判断哪一项换保真、哪一项换感知。",
          "summary": "低频注入把整体结构与明暗稳住（PSNR、SSIM 上升），高频注入把纹理提上来（MUSIQ、MANIQA 上升），代价是 PSNR 下降。",
          "interaction": "拖动频谱上的截止圆环改 r_c，拖动两个强度滑块改 lf_alpha / hf_beta；两条真实曲线上的圆点与四项读数同步",
          "next": "强度定了，可这些分量到底该注到哪儿？",
          "notes": "证据：Table 4（RealSR，逐档 0.1–0.5）与 p.6 §3.6。baseline 行 26.2542/0.7498/69.3610/0.6580 是「未启用 LFIM」的状态，与 Table 1 的 RealSR FiDeSR（26.02）不是同一状态，页内需分别标明；论文未报告任意 (lf, hf) 联合取值的完整指标，Table 8 只给了四个组合点。",
          "componentId": "ch4-band",
          "moduleId": "m-band"
        },
        {
          "id": "ch4-gate",
          "title": "空间门与通道门的开合",
          "goal": "移动空间门开口并开关通道，判断为什么低频要避开细节区、高频要落在细节区。",
          "summary": "M_sp 由细节图决定（低频走平坦区、高频走纹理区），M_ch 按通道频率能量选择通道；两者相乘才决定最终注入什么。",
          "interaction": "拖动「空间门开口」在相纸上移动；切换空间门开/关；点击四个通道格开合；右侧能量占比与笔触颜色同步",
          "next": "机制讲完了，接下来看这些部件在公开基准上值多少。",
          "notes": "证据：p.6 §3.6 与补充材料 §H（注入公式 z←z+lf_alpha·M_sp·M_ch·ΔLP，默认 0.2/0.2）。通道能量比 0.42/0.31/0.17/0.10 与页面百分比均为演示量，论文只说明按 Pseudo-PSD 能量比选择通道。",
          "componentId": "ch4-gate",
          "moduleId": "m-gate"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 证据：一步法的位置",
      "modules": [
        {
          "kind": "module",
          "id": "m-speed",
          "title": "质量—成本平面上的位置",
          "desc": "切换数据集与指标，点选方法，看一步法在时间轴上的真实位置。",
          "componentId": "ch5-speed"
        },
        {
          "kind": "module",
          "id": "m-ablation",
          "title": "DAW 与 LRRB 的消融",
          "desc": "切换四个指标，看两个模块各自贡献多少、LRRB 在哪个数据集上失效。",
          "componentId": "ch5-ablation"
        }
      ],
      "scenes": [
        {
          "id": "ch5-speed",
          "title": "质量—成本平面上的位置",
          "goal": "在推理时间与指标的平面上找到一步法，并判断「1 步」到底买到了什么。",
          "summary": "九个方法的位置来自 Table 1 与 Table 6：FiDeSR 用 0.078 s、1.29 B 站在单步区，LPIPS 与 FID 低于所有对比方法。",
          "interaction": "切换 DRealSR / RealSR / DIV2K 与 LPIPS / MANIQA / PSNR / FID；点击画布圆点或右侧列表选中方法，读数与反馈同步",
          "next": "这些总分里，三个部件各自出了多少力？",
          "notes": "证据：Table 1 三段（DRealSR/RealSR/DIV2K）与 Table 6（步数、时间、参数量）。时间与指标来自不同表、不同测量条件，只做量级位置展示，不可推出精确因果；PSNR 在 RealSR/DIV2K 上并非第一（SinSR 26.29 / 24.40 高于 FiDeSR）。",
          "componentId": "ch5-speed",
          "moduleId": "m-speed"
        },
        {
          "id": "ch5-ablation",
          "title": "DAW 与 LRRB 的消融",
          "goal": "比较四个消融配置在四个指标上的位置，判断哪个模块在哪个指标上更关键。",
          "summary": "两个模块同时存在时四项无参考指标最好，但单独增益都在千分位；LRRB 的高频误差在三个数据集平均降 1.62%，RealSR 上反而变差。",
          "interaction": "切换 CLIPIQA / NIQE / MUSIQ / MANIQA；点击四个配置点，读数、结论与下方误差对照同步",
          "next": "既然都是小幅增益，推到极端会怎样？",
          "notes": "证据：Table 2（DIV2K、未启 LFIM 的四个配置）与 Table 3（三个数据集的高频噪声预测误差，含 RealSR 反例）。不得把消融差异表述为显著提升。",
          "componentId": "ch5-ablation",
          "moduleId": "m-ablation"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "06 · 边界：推到极端会怎样",
      "modules": [
        {
          "kind": "module",
          "id": "m-boundary",
          "title": "强度推到极端与失败—修复",
          "desc": "把高频注入推到 0.5，看到过火与太平两端，再一键回到论文默认。",
          "componentId": "ch6-boundary"
        }
      ],
      "scenes": [
        {
          "id": "ch6-boundary",
          "title": "强度推到极端会怎样",
          "goal": "把 hf_beta 推到 0.5 与 0，判断代价落在哪个指标上，并说出论文没有验证的范围。",
          "summary": "高频注入从 0 到 0.5 单调抬高 MUSIQ / MANIQA，同时单调压低 PSNR / SSIM；论文没有用户研究、失败率与跨骨干实验。",
          "interaction": "拖动「高频注入强度 hf_beta」0→0.5，指针在三张成片之间移动、四项读数变化；点「回到默认 0.2」复位",
          "next": "回到默认档：这就是本文推荐的折中位置。",
          "notes": "证据：Table 4 的 0.0–0.5 六档（0 档为未启用 LFIM 的 baseline）、p.8 §5 的结论与展望。不得声称 hf=0.5 会「失败」：它只是用 PSNR/SSIM 换 MUSIQ/MANIQA；「未验证」不等于「已被否定」。",
          "componentId": "ch6-boundary",
          "moduleId": "m-boundary"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "ch1-steps": "./thumbnails/ch1-steps.jpg",
    "ch1-fail": "./thumbnails/ch1-fail.jpg",
    "ch2-weight": "./thumbnails/ch2-weight.jpg",
    "ch2-loss": "./thumbnails/ch2-loss.jpg",
    "ch3-residual": "./thumbnails/ch3-residual.jpg",
    "ch3-arch": "./thumbnails/ch3-arch.jpg",
    "ch4-band": "./thumbnails/ch4-band.jpg",
    "ch4-gate": "./thumbnails/ch4-gate.jpg",
    "ch5-speed": "./thumbnails/ch5-speed.jpg",
    "ch5-ablation": "./thumbnails/ch5-ablation.jpg",
    "ch6-boundary": "./thumbnails/ch6-boundary.jpg"
  }
};
