import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "TwinFlow: Realizing One-step Generation on Large Models with Self-adversarial Flows",
    "titleZh": "TwinFlow：以自对抗流在大型模型上实现单步生成",
    "venue": "ICLR 2026 投稿版 · arXiv:2512.05150v2",
    "authors": "Zhenglin Cheng, Peng Sun, Jianguo Li, Tao Lin",
    "affiliation": "Inclusion AI · 上海创新研究院 · 西湖大学 · 浙江大学",
    "domain": "生成模型 / Flow Matching / 少步采样",
    "coreProblem": "40–100 次前向，压到 1 步就掉质量。",
    "coreInsight": "把时间扩到 [−1,1]：同一网络在负半边上向自己生成的样本再学一遍，用「真实速度 − 孪生速度」的差把轨迹拉直，于是 1 步出图。",
    "keywords": [
      "flow matching",
      "few-step generation",
      "twin trajectory",
      "self-adversarial",
      "Qwen-Image-20B"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "多步采样（40–100 NFE）",
      "desc": "四十拍才走到成舞，每一步都要一次网络前向。",
      "componentId": "tf-cover"
    },
    "newMethod": {
      "title": "TwinFlow（1-NFE）",
      "desc": "镜中孪生与你速度一致，一拍落地。",
      "componentId": "tf-cover"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 多步采样的代价",
      "modules": [
        {
          "kind": "module",
          "id": "m-cost",
          "title": "采样步数与轨迹误差",
          "desc": "拖动采样步数，观察折线逼近曲线时的偏差读数。",
          "componentId": "ch1-cost"
        },
        {
          "kind": "module",
          "id": "m-aux",
          "title": "少步方案的辅助模型代价",
          "desc": "点选四类方案，看排练室要占用几间房。",
          "componentId": "ch1-aux"
        }
      ],
      "scenes": [
        {
          "id": "ch1-cost",
          "title": "采样步数与轨迹误差",
          "goal": "拖动采样步数 NFE，观察轨迹被拆成几段直线、最大轨迹偏差如何变化。",
          "summary": "ODE 采样用 N 段折线逼近曲线路径，段数越少，偏差越大。",
          "interaction": "拖动「采样步数 NFE」滑块 1→8，观察折线段数、舞者位置、偏差读数与证据条同步变化",
          "next": "看少步方案各自的代价",
          "notes": "演示模型：偏差读数＝采样折线到真实曲线的最大垂直距离（按 120 像素/米换算），只表达「段数越少误差越大」的趋势，不是任何模型的实测误差曲线。证据条数字来自论文 Table 4：SDXL 50×2 GenEval 0.55，SDXL-LCM 1-NFE 0.28；PixArt-Σ 20×2 0.54，PixArt-LCM 1-NFE 0.41。这些是同一骨干上不同方法的官方数字，不能理解为「同一模型降步数」的实测退化幅度。",
          "componentId": "ch1-cost",
          "moduleId": "m-cost"
        },
        {
          "id": "ch1-aux",
          "title": "少步方案的辅助模型代价",
          "goal": "点选 GAN、蒸馏、DMD2、TwinFlow 四个方案，观察排练室要额外占用哪些房间。",
          "summary": "少步方案的差别不只是精度，还在于是否需要额外的训练模型或冻结教师。",
          "interaction": "点选平面图上的四个方案块，观察评委房、录像房、评分台的点亮情况与显存读数",
          "next": "把时间轴延长到负半边",
          "notes": "辅助模型数量来自论文 Table 1：GAN 1 个辅助训练模型、蒸馏 1 个冻结教师（Table 1 中一致性训练不需要教师，只有一致性蒸馏需要，本按钮指蒸馏路线）、DMD2 为 2 个辅助训练模型 + 1 个冻结教师、TwinFlow 为 0/0。显存只对论文实测过的方案显示：Figure 2(b) 中 DMD2 与 SANA-Sprint 在 Qwen-Image-20B 上超过 80GB 并 OOM，TwinFlow 为 78GB（bs=24）；SANA-Sprint-1.6B 为 67GB（bs=32）、TwinFlow-1.6B 为 60GB（bs=32）。批大小不同，不能把 78GB 与 60GB 直接当成同条件对比；GAN 与普通蒸馏没有实测显存数字，因此页面不显示 GB。",
          "componentId": "ch1-aux",
          "moduleId": "m-aux"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 双轨迹与自对抗信号",
      "modules": [
        {
          "kind": "module",
          "id": "m-axis",
          "title": "t∈[−1,1] 的镜像时间轴",
          "desc": "拖动时间标记跨越镜墙，观察两条对称分支。",
          "componentId": "ch2-axis"
        },
        {
          "kind": "module",
          "id": "m-adv",
          "title": "负时间分支上的自对抗损失",
          "desc": "调整加练轮次，观察孪生分支贴近自己上一版输出。",
          "componentId": "ch2-adv"
        },
        {
          "kind": "module",
          "id": "m-velocity",
          "title": "从分布匹配到速度场匹配",
          "desc": "拖动孪生箭头，观察速度差与两条分布的重合。",
          "componentId": "ch2-velocity"
        }
      ],
      "scenes": [
        {
          "id": "ch2-axis",
          "title": "从 t∈[0,1] 到 t∈[−1,1]",
          "goal": "拖动时间标记跨过镜墙中轴，观察正分支与孪生分支各自通向哪里。",
          "summary": "把时间区间延长到负半边，同一网络就多了一条通往自身输出的轨迹。",
          "interaction": "拖动时间标记 t（−1→1），观察镜外舞者与镜内孪生影的对称移动与分支说明",
          "next": "看负时间分支在学什么",
          "notes": "论文 Sec. 3.1 与 Figure 2(a)：时间区间由 [0,1] 扩到 [−1,1]，正分支 t>0 对应真实数据，负分支 t<0 由模型自己生成的 fake 数据构成。关键条件是「同一个网络、只把时间条件换成 −t」，因此镜中影是「自己」，不是第二个模型，也不是判别器。页面上的镜墙位置代表 t=0，两侧距离只表示 |t|，不是真实像素比例。",
          "componentId": "ch2-axis",
          "moduleId": "m-axis"
        },
        {
          "id": "ch2-adv",
          "title": "负时间分支上的自对抗损失",
          "goal": "拖动加练轮次，观察孪生分支从随机路线逐步贴近自己上一版的输出。",
          "summary": "没有外部对手时，模型把自己生成的样本当作负时间分支的学习目标。",
          "interaction": "拖动「加练轮次」并点「换一版录像」，观察虚线路线、损失读数与反馈变化",
          "next": "把速度差当作整流信号",
          "notes": "对应论文 Eq.(2)：L_adv 在 −t′∈[−1,0] 上对 fake 轨迹做 flow matching，实现中固定 t=1、r=0，fake 样本 x^fake = z − F_θ(z,0)。页面上的损失按 L0·0.55^rounds 演示下降趋势，L0 随「换一版录像」变化，这是教学示意，不是论文的真实训练曲线；论文没有给出 L_adv 随步数变化的具体数值。",
          "componentId": "ch2-adv",
          "moduleId": "m-adv"
        },
        {
          "id": "ch2-velocity",
          "title": "从分布匹配到速度场匹配",
          "goal": "拖动孪生箭头，观察速度差 |Δv| 缩小、两条分布逐渐重合。",
          "summary": "最小化 KL 散度的梯度可写成真实速度与孪生速度之差的内积，于是分布匹配变成了速度匹配。",
          "interaction": "拖动橙色箭头端点（角度与长度），观察两支箭头、Δv 读数、两条分布曲线与公式联动的变化",
          "next": "用整流损失把轨迹拉直",
          "notes": "论文 Sec. 3.2 与 Eqs.(3)(4)(6)(7)：∇_θ D_KL = E[−(1−t)/t·(F_θ(x_t,−t) − F_θ(x_t,t))·∂x_t/∂θ]，其中 Δv = v_real(x_t,t) − v_fake(x_t,−t)。该等式在射线输运（linear transport，α(t)=t、γ(t)=1−t）与 score–velocity 关系 s(x_t)=−(x_t+(1−t)F_θ(x_t,t))/t 下成立（App. C.1）。页面上的分布曲线按 |Δv| 参数化，是示意，不是真实密度估计。",
          "componentId": "ch2-velocity",
          "moduleId": "m-velocity"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · 整流与统一训练目标",
      "modules": [
        {
          "kind": "module",
          "id": "m-rectify",
          "title": "整流损失与轨迹拉直",
          "desc": "拖动整流强度，观察 S 形路线变直、所需拍数下降。",
          "componentId": "ch3-rectify"
        },
        {
          "kind": "module",
          "id": "m-mix",
          "title": "批内切分：λ 与目标时间 r",
          "desc": "拖动 λ，观察 12 个样本被分成两组。",
          "componentId": "ch3-mix"
        },
        {
          "kind": "module",
          "id": "m-steps",
          "title": "训练步数与舒适采样区间",
          "desc": "点选训练步数，观察五条 NFE 折线的变化。",
          "componentId": "ch3-steps"
        }
      ],
      "scenes": [
        {
          "id": "ch3-rectify",
          "title": "整流损失与轨迹拉直",
          "goal": "拖动整流强度，观察路线弯曲度、所需拍数与落地误差一起下降。",
          "summary": "整流损失用 stop-gradient 让模型把噪声到数据的轨迹拉直，于是大步长近似成立。",
          "interaction": "拖动「整流强度」滑块 0→100，观察地胶路线形状、脚印密度、所需拍数与落地误差",
          "next": "解决两项损失的目标时间冲突",
          "notes": "对应论文 Eq.(9)：L_rectify = E‖F_θ(z,0) − sg[Δv(x_t′^fake) + F_θ(z,0)]‖，目标时间固定 r=0。论文的说法是「拉直轨迹使整个积分过程可以用大步长精确近似」，并没有说 1 步与多步完全等价，页面的「所需拍数」是演示映射（0–54% 记 8 拍、55–79% 记 2 拍、≥80% 记 1 拍），用于表达趋势，不是实测 NFE 曲线。",
          "componentId": "ch3-rectify",
          "moduleId": "m-rectify"
        },
        {
          "id": "ch3-mix",
          "title": "批内切分：λ 与目标时间 r",
          "goal": "拖动 λ，观察 12 个样本被切成 TwinFlow 组与 base 组，两组的目标时间不同。",
          "summary": "基础目标需要 r∈[0,1]，TwinFlow 项需要 r=0，因此只能在同一 mini-batch 内按比例切分。",
          "interaction": "拖动「λ（TwinFlow 样本比例）」滑块，观察卡片分组、两组计数、r 分布与反馈",
          "next": "看训练步数如何移动舒适区间",
          "notes": "论文 Sec. 3.3：把每个 mini-batch 按 λ 切成两部分，一部分用 r=0 计算 L_TwinFlow，另一部分用随机 r∈[0,1] 计算 L_base；λ=0 关闭 TwinFlow 项。Figure 4(a) 报告 DPG-Bench 随 λ 先升后降、峰值约 λ=1/3，但该图坐标值在 PDF 文本层无法可靠复原，因此页面只做切分算术、不绘制具体分数。另外，Qwen-Image 全参训练额外加了一个 time embedder 承载目标时间 r（App. B.1）。",
          "componentId": "ch3-mix",
          "moduleId": "m-mix"
        },
        {
          "id": "ch3-steps",
          "title": "训练步数与舒适采样区间",
          "goal": "点选训练步数，观察 GenEval 在 1–5 NFE 上的五条折线如何整体上移。",
          "summary": "训练越久，最舒适的采样步数区间向右移动，1-NFE 的分数持续逼近多步。",
          "interaction": "点选折线图上的训练步数（或按左右方向键），观察竖线、五个高亮点与读数",
          "next": "对比 1-NFE 的真实水平",
          "notes": "数据逐格来自论文 Figure 4(c) 的 GenEval 矩阵（Qwen-Image-TwinFlow 消融，训练步数 40/80/160/320/640，NFE 1–5）：NFE1 = 0.676/0.749/0.812/0.844/0.866；NFE2 = 0.785/0.817/0.844/0.873/0.872；NFE3 = 0.789/0.831/0.838/0.863/0.874；NFE4 = 0.787/0.834/0.836/0.864/0.871；NFE5 = 0.783/0.825/0.837/0.854/0.871。这是单一骨干的消融矩阵，不能外推到其他模型。",
          "componentId": "ch3-steps",
          "moduleId": "m-steps"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 证据：1-NFE 的质量与规模",
      "modules": [
        {
          "kind": "module",
          "id": "m-sana",
          "title": "SANA 骨干上的 1–2 NFE 对比",
          "desc": "切换 NFE 并点选方法，查看 GenEval 与 DPG 读数。",
          "componentId": "ch4-sana"
        },
        {
          "kind": "module",
          "id": "m-scale",
          "title": "20B 全参数：显存与指标",
          "desc": "点选基线，比较 NFE、GenEval 与 WISE。",
          "componentId": "ch4-scale"
        },
        {
          "kind": "module",
          "id": "m-visual",
          "title": "采样步数阶梯的视觉对比",
          "desc": "点选列，放大查看同一提示词在不同拍数下的画面。",
          "componentId": "ch4-visual"
        }
      ],
      "scenes": [
        {
          "id": "ch4-sana",
          "title": "SANA-0.6B/1.6B 的 1–2 NFE 对比",
          "goal": "切换 1/2 NFE 并点选方法，比较 GenEval 条形与 DPG 读数。",
          "summary": "在公开小骨干上，TwinFlow 的 1-NFE GenEval 领先同期少步方案。",
          "interaction": "切换「1-NFE / 2-NFE」并点选条形，观察选中条的高亮与右侧协议读数",
          "next": "看 20B 规模上省了什么",
          "notes": "数据来自论文 Table 4（GenEval ↑ / DPG-Bench ↑）：TwinFlow-0.6B 1-NFE 0.83/78.9、2-NFE 0.84/79.7；TwinFlow-1.6B 0.81/79.1、0.83/79.6；RCGM-0.6B 0.80/77.2、0.85/80.3；RCGM-1.6B 0.78/76.5、0.84/79.1；SANA-Sprint-0.6B 0.72/78.6†、0.76/81.5†；SANA-Sprint-1.6B 0.76/80.1†、0.77/82.1†；PCM 0.42/—、0.55/—；SDXL-LCM 0.28/—、0.44/—；SDXL-DMD2 0.59/—、0.58/—。† 为作者自行复测。注意 DPG-Bench 上 TwinFlow-1.6B（79.1）低于 SANA-Sprint-1.6B（80.1†），论文把差距归因于后者使用了大量私有训练数据（作者解释，不是严格结论）。",
          "componentId": "ch4-sana",
          "moduleId": "m-sana"
        },
        {
          "id": "ch4-scale",
          "title": "20B 全参数：显存与指标",
          "goal": "点选基线，比较 Qwen-Image-20B 上的 NFE、GenEval 与 WISE，并对照左侧显存实测。",
          "summary": "TwinFlow 用一套模型就能在 20B 上全参数训练，而三模型副本的方案直接 OOM。",
          "interaction": "点选右侧基线列表，观察条形、WISE 读数与反馈；左侧为论文 Figure 2(b) 原图",
          "next": "看同一提示词下的画面阶梯",
          "notes": "左图为论文 Figure 2(b) 原图（1024×1024）：DMD2 与 SANA-Sprint 在 Qwen-Image-20B 上超过 80GB 并 OOM；TwinFlow 78GB（bs=24）；SANA-Sprint-1.6B 67GB（bs=32）、TwinFlow-1.6B 60GB（bs=32），批大小不同不可直接横比。右图指标来自 Table 3（GenEval ↑ / DPG ↑ / WISE ↑）：TwinFlow 1-NFE 0.85/85.44/0.51、2-NFE 0.86/86.35/0.55，更长训练 0.89/87.54/0.57；VSD 0.67/84.44/0.22 与 0.73/86.16/0.34；DMD⋆ 0.81/84.31/0.47 与 0.80/84.08/0.46；SiD⋆ 0.77/87.05/0.42 与 0.78/86.94/0.41；sCM 4-NFE 0.62/85.37/0.44、8-NFE 0.60/85.54/0.45；MeanFlow 4-NFE 0.44/83.28/0.34、8-NFE 0.49/83.81/0.37；原模型 50×2 为 0.87/88.32/0.62。基线为了不 OOM 把 fake score 换成 LoRA(r=64)，sCM/MeanFlow 的 JVP 用有限差分近似，因此不是完全同条件对比；⋆ 表示论文标记的多样性退化。",
          "componentId": "ch4-scale",
          "moduleId": "m-scale"
        },
        {
          "id": "ch4-visual",
          "title": "采样步数阶梯的视觉对比",
          "goal": "点选某一列，放大查看同一提示词在不同拍数下的画面，并读该列的结论。",
          "summary": "原模型要 16 拍才成形的画面，TwinFlow 1 拍就已成形。",
          "interaction": "点选图上方的 7 列标签（或按左右方向键），观察橙色高亮框与该列说明的切换",
          "next": "看多样性是否被牺牲",
          "notes": "原图为论文 Figure 3（p.9）：左块为 Qwen-Image-20B（cfg=4.0）在 NFE=1/4/8/16/32 的结果，右块为 Qwen-Image-TwinFlow（无 CFG）在 NFE=1/2 的结果。论文 caption 称 TwinFlow 1-NFE 优于原模型 16-NFE，2-NFE 的细节优于原模型 32-NFE；这是同提示词下的定性对比，没有逐图分数，页面不得编造指标。",
          "componentId": "ch4-visual",
          "moduleId": "m-visual"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 边界与失效",
      "modules": [
        {
          "kind": "module",
          "id": "m-diversity",
          "title": "多样性：崩塌与修复",
          "desc": "切换模型档位与 NFE，比较四台机位取景差异与 LPIPS。",
          "componentId": "ch5-diversity"
        }
      ],
      "scenes": [
        {
          "id": "ch5-diversity",
          "title": "多样性：崩塌与修复",
          "goal": "切换模型档位与 NFE，观察同一提示词下四个噪声种子的取景差异与 LPIPS 读数。",
          "summary": "去掉 GAN loss 的蒸馏模型可能牺牲多样性；TwinFlow 的自对抗信号保持了多样性。",
          "interaction": "点选「Lightning（去 GAN） / TwinFlow」并切换 1/2 NFE，观察四宫格差异与 LPIPS 数值",
          "next": "回到边界清单",
          "notes": "LPIPS 数字来自论文 Appendix D.1 Table 9（GenEval 上每个提示词生成 4 个样本、计算平均成对 LPIPS，越高越多样）：Qwen-Image-Lightning 1-NFE 0.2996、2-NFE 0.3046；Qwen-Image-TwinFlow 1-NFE 0.5044、2-NFE 0.5188。四宫格里的画面是按「档位差异度」确定性生成的示意图形，不是论文图像，页面已标注；论文对 Lightning 的多样性退化是作者观察 + LPIPS 量化，不能推广为所有 DMD2 变体都崩塌。",
          "componentId": "ch5-diversity",
          "moduleId": "m-diversity"
        },
        {
          "id": "ch5-limits",
          "title": "适用边界与未验证方向",
          "goal": "读排练日志上的三条边界：编辑任务只是初步探索、其他模态未验证、倍数口径要看清。",
          "summary": "论文自述的局限与协议边界，决定了这些结论能用在哪里。",
          "interaction": "静态证据页：对照 ImgEdit 条形与三条边界记录（无交互）",
          "next": "",
          "notes": "数字来自论文 Table 8（ImgEdit ↑ / GEdit-G_O ↑）：Qwen-Image-Edit-TwinFlow 2-NFE 3.47/5.85、4-NFE 3.55/5.91，Qwen-Image 50×2 为 4.27/7.56；这是约 15K 编辑对、512×512、LoRA 的初步探索（App. B.3），论文自己强调数据规模有限。其余边界：视频/音频等模态未验证（Sec. 5）；「100×」是 NFE 之比（100/1），不是端到端墙钟加速；DPG 86.52 vs 88.32 仍有差距；DPG 落后 SANA-Sprint 的部分被作者归因于私有数据，属于解释而非严格结论。本页无交互，是刻意安排的静态证据页，便于学习者停下来核对口径。",
          "componentId": "ch5-limits"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "ch1-cost": "./thumbnails/ch1-cost.jpg",
    "ch1-aux": "./thumbnails/ch1-aux.jpg",
    "ch2-axis": "./thumbnails/ch2-axis.jpg",
    "ch2-adv": "./thumbnails/ch2-adv.jpg",
    "ch2-velocity": "./thumbnails/ch2-velocity.jpg",
    "ch3-rectify": "./thumbnails/ch3-rectify.jpg",
    "ch3-mix": "./thumbnails/ch3-mix.jpg",
    "ch3-steps": "./thumbnails/ch3-steps.jpg",
    "ch4-sana": "./thumbnails/ch4-sana.jpg",
    "ch4-scale": "./thumbnails/ch4-scale.jpg",
    "ch4-visual": "./thumbnails/ch4-visual.jpg",
    "ch5-diversity": "./thumbnails/ch5-diversity.jpg",
    "ch5-limits": "./thumbnails/ch5-limits.jpg"
  }
};
