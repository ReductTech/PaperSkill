import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Social GAN: Socially Acceptable Trajectories with Generative Adversarial Networks",
    "titleZh": "Social GAN 交互导读",
    "venue": "CVPR 2018   /   Gupta 等   ·   行人轨迹预测",
    "authors": "Agrim Gupta, Justin Johnson, Li Fei-Fei, Silvio Savarese, Alexandre Alahi",
    "affiliation": "Stanford University · EPFL",
    "domain": "轨迹预测",
    "coreProblem": "两人即将在路口相遇。看完过去 3.2 秒，怎样预测接下来 4.8 秒的走法？",
    "coreInsight": "历史决定了哪些走法有可能。要知道哪条最接近真实未来，还得等他们走完。",
    "keywords": [
      "生成对抗网络",
      "社会交互",
      "多模态预测"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "匀速直行",
      "desc": "各走各的，两人会同时到达路口中央。",
      "componentId": "street"
    },
    "newMethod": {
      "title": "Social GAN 的一种可能",
      "desc": "甲提前改变方向，从乙前方绕过。动画为示意。",
      "componentId": "detour"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "从问题出发",
      "scenes": [
        {
          "id": "fork",
          "title": "同一段过去，能接上几种未来？",
          "goal": "两人在路口相遇。试着让其中一人绕行或放慢脚步，观察他们最接近时相距多远。",
          "interaction": "切换直行、绕行、减速",
          "notes": "两人同速直行会在路口相遇。绕行改变方向，减速改变抵达时间。公开数据中，一个场景通常只记录一种实际未来。图 1 和图 6 展示了这种歧义。这里用连续的简化轨迹计算中心距离，不代表模型输出或安全阈值。",
          "componentId": "fork",
          "moduleId": "1.1",
          "thumbnail": "./thumbnails/fork.jpg",
          "summary": "两人在路口相遇。试着让其中一人绕行或放慢脚步，观察他们最接近时相距多远。",
          "next": "Social LSTM 怎样看邻居？"
        },
        {
          "id": "baseline",
          "title": "Social LSTM 怎样看邻居？",
          "goal": "以甲为中心划一个网格。移动乙，比较局部网格与全场景配对能拿到哪些信息。",
          "interaction": "移动乙，切换两种交互方式",
          "notes": "论文 §3.4、图 3。Social LSTM 在局部网格内按格子汇总隐状态，解码时也会反复交互。Social GAN 可以考虑场内所有人，并通过相对位置区别他们。参与计算不等于一定影响最终结果。两种方法都可以产生随机预测，区别还在于输出分布和训练目标。图中线框及距离是独立示意。",
          "componentId": "baseline",
          "moduleId": "1.2",
          "thumbnail": "./thumbnails/baseline.jpg",
          "summary": "以甲为中心划一个网格。移动乙，比较局部网格与全场景配对能拿到哪些信息。",
          "next": "从 8 步观测到 12 步预测"
        }
      ],
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "同一段过去，能接上几种未来？",
          "desc": "切换直行、绕行、减速",
          "componentId": "fork"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "Social LSTM 怎样看邻居？",
          "desc": "移动乙，切换两种交互方式",
          "componentId": "baseline"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "生成器",
      "scenes": [
        {
          "id": "overview",
          "title": "从 8 步观测到 12 步预测",
          "goal": "点击下方模块，观察三位行人的数据如何流动。颜色表示身份，特征条仅作示意。",
          "interaction": "按顺序查看输入、编码、池化、采样、解码与判别",
          "notes": "图 2，§3.3、§3.6。这里 N 表示当前场景的人数。形状按时间、行人、通道排列，省略 LSTM 层数。嵌入 16、编码器 16、解码器 32 来自论文实验设置。作者开源训练脚本的默认维数可以不同。图中的蓝、紫、绿表示行人身份。判别器只参与对抗训练，真实未来还用于计算重建损失。",
          "componentId": "overview",
          "moduleId": "2.1",
          "thumbnail": "./thumbnails/overview.jpg",
          "summary": "点击下方模块，观察三位行人的数据如何流动。颜色表示身份，特征条仅作示意。",
          "next": "两维位移怎样变成 16 维向量？"
        },
        {
          "id": "encode",
          "title": "两维位移怎样变成 16 维向量？",
          "goal": "每个人都有自己的运动记忆。不同人共用同一套嵌入层和 LSTM 参数。",
          "interaction": "拖动时间步，查看位移和嵌入分量",
          "notes": "论文 §3.3、§3.6 给出编码器和嵌入维度。作者代码 sgan/models.py 的 Encoder 读取相对位移，首步补零。这里用两组示例权重演示线性映射。嵌入向量描述当前一步，隐状态还记住前面的运动。",
          "componentId": "encode",
          "moduleId": "2.2",
          "thumbnail": "./thumbnails/encode.jpg",
          "summary": "每个人都有自己的运动记忆。不同人共用同一套嵌入层和 LSTM 参数。",
          "next": "相同的最后一步，为什么记忆不同？"
        },
        {
          "id": "memory",
          "title": "相同的最后一步，为什么记忆不同？",
          "goal": "切换两段历史。最后一步的位移完全相同，前面走过的路会怎样影响 LSTM？",
          "interaction": "播放八步历史，比较两段运动的记忆",
          "notes": "论文式 2、§3.6。这里用一个 LSTM 单元做演示，初始状态全零，遗忘门取 0.8，输入门取 0.5，输出门取 0.9，候选记忆是纵向位移经 tanh 变换的结果。这些门值为演示固定。实际网络从当前输入与上一隐状态计算各门，论文每人的编码隐状态有 16 维。",
          "componentId": "memory",
          "moduleId": "2.3",
          "thumbnail": "./thumbnails/memory.jpg",
          "summary": "切换两段历史。最后一步的位移完全相同，前面走过的路会怎样影响 LSTM？",
          "next": "邻居怎样变成一个池化向量？"
        },
        {
          "id": "pool",
          "title": "邻居怎样变成一个池化向量？",
          "goal": "把甲当作原点。移动乙，跟踪相对位置、特征拼接和逐列最大值如何变化。",
          "interaction": "调节位置，查看一对行人的计算，再切换到逐列比较",
          "notes": "图 3、§3.4，sgan/models.py 中的 PoolHiddenNet。每对行人的相对位置经嵌入后，与邻居隐状态拼接并输入同一个 MLP。这里把位置嵌入简化为恒等映射，每人只保留一维运动特征。示例网络对拼接向量 (x, y, h) 输出 ReLU(9−x, h+y, x)，只列出两位邻居。作者代码会构造包括自身的所有有序对。",
          "componentId": "pool",
          "moduleId": "2.4",
          "thumbnail": "./thumbnails/pool.jpg",
          "summary": "把甲当作原点。移动乙，跟踪相对位置、特征拼接和逐列最大值如何变化。",
          "next": "换一个噪声向量，路线怎样变化？"
        },
        {
          "id": "sample",
          "title": "换一个噪声向量，路线怎样变化？",
          "goal": "保持甲的历史和人群信息不变，只沿噪声空间的一条方向移动。",
          "interaction": "连续调节噪声，切换方向和速度演示",
          "notes": "论文式 3、图 7。作者沿潜空间某些方向改变噪声，发现预测方向或速度会随之变化。这不等于某个坐标永远控制固定动作。本页用可计算的曲线说明这种变化，原文链接可查看作者实验。生成器将运动信息和池化向量融合，再与噪声拼接成解码隐状态。",
          "componentId": "sample",
          "moduleId": "2.5",
          "thumbnail": "./thumbnails/sample.jpg",
          "summary": "保持甲的历史和人群信息不变，只沿噪声空间的一条方向移动。",
          "next": "预测出的位移，怎样成为下一步输入？"
        },
        {
          "id": "decode",
          "title": "预测出的位移，怎样成为下一步输入？",
          "goal": "每一步都把更新后的记忆和本次预测的位移传给下一步。",
          "interaction": "逐步解码或改变第一步的输出",
          "notes": "论文式 3、4 和作者代码 sgan/models.py 的 Decoder。第一步读最后一次观测位移，随后读自己预测的位移，隐状态和细胞状态也随时间传递。论文文字描述初始化时注入一次池化信息，开源代码还支持逐步池化。手算例把纵向递推简化为上一步的一半，固定横向位移为 2，省略真实网络的门控。",
          "componentId": "decode",
          "moduleId": "2.6",
          "thumbnail": "./thumbnails/decode.jpg",
          "summary": "每一步都把更新后的记忆和本次预测的位移传给下一步。",
          "next": "生成器和判别器，轮到谁更新？"
        }
      ],
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "从 8 步观测到 12 步预测",
          "desc": "按顺序查看输入、编码、池化、采样、解码与判别",
          "componentId": "overview"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "两维位移怎样变成 16 维向量？",
          "desc": "拖动时间步，查看位移和嵌入分量",
          "componentId": "encode"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "相同的最后一步，为什么记忆不同？",
          "desc": "播放八步历史，比较两段运动的记忆",
          "componentId": "memory"
        },
        {
          "kind": "module",
          "id": "2.4",
          "title": "邻居怎样变成一个池化向量？",
          "desc": "调节位置，查看一对行人的计算，再切换到逐列比较",
          "componentId": "pool"
        },
        {
          "kind": "module",
          "id": "2.5",
          "title": "换一个噪声向量，路线怎样变化？",
          "desc": "连续调节噪声，切换方向和速度演示",
          "componentId": "sample"
        },
        {
          "kind": "module",
          "id": "2.6",
          "title": "预测出的位移，怎样成为下一步输入？",
          "desc": "逐步解码或改变第一步的输出",
          "componentId": "decode"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "训练目标",
      "scenes": [
        {
          "id": "judge",
          "title": "生成器和判别器，轮到谁更新？",
          "goal": "按作者训练脚本的默认顺序走完一轮，观察同一条生成轨迹的评分如何影响两个训练目标。",
          "interaction": "执行两次判别器更新与一次生成器更新",
          "notes": "论文图 2、式 1、§3.3，scripts/train.py 默认 d_steps 为 2、g_steps 为 1。判别器同时学习真样本和假样本。示例只演示假样本一项，按理想二元交叉熵在一个分数上做更新，忽略真实数据项、重建项、标签平滑和网络内部参数。作者实现对生成器使用非饱和目标。",
          "componentId": "judge",
          "moduleId": "3.1",
          "thumbnail": "./thumbnails/judge.jpg",
          "summary": "按作者训练脚本的默认顺序走完一轮，观察同一条生成轨迹的评分如何影响两个训练目标。",
          "next": "加了噪声，为什么还会走同一条路？"
        },
        {
          "id": "collapse",
          "title": "加了噪声，为什么还会走同一条路？",
          "goal": "给两种生成器完全相同的五个噪声输入。比较它们能覆盖多少种未来。",
          "interaction": "拖动噪声响应强度，对比候选路线",
          "notes": "论文 §3.5 与图 4。作者观察到生成器有时对噪声不敏感。图中的两组曲线是机制示意，手动设定噪声响应度，未使用训练权重。这里的路线间距只用来显示样本分散程度。分散不一定代表正确。Variety Loss 为覆盖多个合理未来提供动机，并不保证避免模式坍塌。",
          "componentId": "collapse",
          "moduleId": "3.2",
          "thumbnail": "./thumbnails/collapse.jpg",
          "summary": "给两种生成器完全相同的五个噪声输入。比较它们能覆盖多少种未来。",
          "next": "Variety Loss 怎样选出一整条轨迹？"
        },
        {
          "id": "variety",
          "title": "Variety Loss 怎样选出一整条轨迹？",
          "goal": "同一个行人有三条候选。改变真值或采样数，看看哪条完整轨迹承担这次重建损失。",
          "interaction": "改变真实未来和候选数，切换论文公式与代码口径",
          "notes": "论文式 5 对整条轨迹的 L2 距离取最小值。演示中所有候选的横坐标都与真值相同。作者脚本对相对位移计算平方误差，按场景求和后取最小，再除以有效的行人时间步数。这里一人四步，权重为 1。未入选的候选不直接贡献该重建项，仍共享生成器参数。",
          "componentId": "variety",
          "moduleId": "3.3",
          "thumbnail": "./thumbnails/variety.jpg",
          "summary": "同一个行人有三条候选。改变真值或采样数，看看哪条完整轨迹承担这次重建损失。",
          "next": "推理时，模型怎么知道哪条最准？"
        }
      ],
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "生成器和判别器，轮到谁更新？",
          "desc": "执行两次判别器更新与一次生成器更新",
          "componentId": "judge"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "加了噪声，为什么还会走同一条路？",
          "desc": "拖动噪声响应强度，对比候选路线",
          "componentId": "collapse"
        },
        {
          "kind": "module",
          "id": "3.3",
          "title": "Variety Loss 怎样选出一整条轨迹？",
          "desc": "改变真实未来和候选数，切换论文公式与代码口径",
          "componentId": "variety"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "评测与实验",
      "scenes": [
        {
          "id": "oracle",
          "title": "推理时，模型怎么知道哪条最准？",
          "goal": "先选一条你认为更好的轨迹，再揭晓真实未来。沿途最准和终点最准可能是两条路。",
          "interaction": "猜测候选，再揭晓真值并切换指标",
          "notes": "论文 §4 和 scripts/evaluate_model.py。ADE 对所有时刻的欧氏距离求平均，FDE 只取最后一帧。官方脚本按场景汇总各人的误差，再对两个指标分别取最小。推理时看不到真值，不能按这个规则挑选。示例只有一个人和四个预测点。",
          "componentId": "oracle",
          "moduleId": "4.1",
          "thumbnail": "./thumbnails/oracle.jpg",
          "summary": "先选一条你认为更好的轨迹，再揭晓真实未来。沿途最准和终点最准可能是两条路。",
          "next": "两个人能各挑自己最准的一条吗？"
        },
        {
          "id": "joint",
          "title": "两个人能各挑自己最准的一条吗？",
          "goal": "同一场景采样两次，每次都包含甲和乙。比较两种选择方法产生的分数。",
          "interaction": "切换逐人选择和整场景选择，再调节乙的误差",
          "notes": "作者 scripts/evaluate_model.py 的 evaluate_helper 先对同一场景的所有行人求和，然后在采样维度取最小。这里展示终点误差，只有两人，所以最后除以 2。ADE 同样按场景选择，最后还需按预测步数归一化。不同指标可以分别选择不同样本。",
          "componentId": "joint",
          "moduleId": "4.2",
          "thumbnail": "./thumbnails/joint.jpg",
          "summary": "同一场景采样两次，每次都包含甲和乙。比较两种选择方法产生的分数。",
          "next": "采样更多，和学会多种走法有什么区别？"
        },
        {
          "id": "results",
          "title": "采样更多，和学会多种走法有什么区别？",
          "goal": "原论文表 1 采用五组数据轮流留一测试，观察 8 步。切换预测长度和指标，数值越低越好。",
          "interaction": "切换 8 步或 12 步、ADE 或 FDE",
          "notes": "论文表 1、图 4。ETH、HOTEL、UNIV、ZARA1 和 ZARA2 五组的平均误差，单位为米。每步 0.4 秒。保持训练采样次数为 1，只增加测试候选数，也会影响最佳误差。再固定测试次数比较不同训练策略。没有报告误差线，不能据此断言差异显著。",
          "componentId": "results",
          "moduleId": "4.3",
          "thumbnail": "./thumbnails/results.jpg",
          "summary": "原论文表 1 采用五组数据轮流留一测试，观察 8 步。切换预测长度和指标，数值越低越好。",
          "next": "池化能让人走得更自然吗？"
        },
        {
          "id": "trade",
          "title": "池化能让人走得更自然吗？",
          "goal": "先比较两种避让策略，再对照论文中的定性案例、平均误差和运行时间。",
          "interaction": "切换两组动画和数值对照，点击链接查看图 5、图 6",
          "notes": "论文 §4.2、图 5、图 6、表 1、表 2。图 5 用真实数据训练的模型在四个构造场景中各采样 300 次，显示密度和平均轨迹。图 6 来自真实视频，选出四个样本说明不同交互。个例无法替代总体碰撞率。表 2 的计时使用 Tesla P100，正文报告约 16 倍加速。",
          "componentId": "trade",
          "moduleId": "4.4",
          "thumbnail": "./thumbnails/trade.jpg",
          "summary": "先比较两种避让策略，再对照论文中的定性案例、平均误差和运行时间。",
          "next": "读完论文，哪些结论站得住？"
        }
      ],
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "title": "推理时，模型怎么知道哪条最准？",
          "desc": "猜测候选，再揭晓真值并切换指标",
          "componentId": "oracle"
        },
        {
          "kind": "module",
          "id": "4.2",
          "title": "两个人能各挑自己最准的一条吗？",
          "desc": "切换逐人选择和整场景选择，再调节乙的误差",
          "componentId": "joint"
        },
        {
          "kind": "module",
          "id": "4.3",
          "title": "采样更多，和学会多种走法有什么区别？",
          "desc": "切换 8 步或 12 步、ADE 或 FDE",
          "componentId": "results"
        },
        {
          "kind": "module",
          "id": "4.4",
          "title": "池化能让人走得更自然吗？",
          "desc": "切换两组动画和数值对照，点击链接查看图 5、图 6",
          "componentId": "trade"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "论文总结",
      "scenes": [
        {
          "id": "recap",
          "title": "读完论文，哪些结论站得住？",
          "goal": "用三个判断题检查自己能否分清交互建模、多样性和评测的边界。",
          "interaction": "逐题判断，再查看解释与依据",
          "notes": "总结依据为论文 §3.4、§3.5、表 1、图 5、图 6 和作者评测脚本。模型从人群交互中学习规律，不提供绝对避碰保证。论文直接使用历史轨迹，跟踪误差如何影响预测需要额外实验。下一页给出一个可以手算的研究起点。",
          "componentId": "recap",
          "moduleId": "5.1",
          "thumbnail": "./thumbnails/recap.jpg",
          "summary": "用三个判断题检查自己能否分清交互建模、多样性和评测的边界。",
          "next": "上游跟踪抖一下，未来会偏多少？"
        }
      ],
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "title": "读完论文，哪些结论站得住？",
          "desc": "逐题判断，再查看解释与依据",
          "componentId": "recap"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "附录 · 误差传播",
      "scenes": [
        {
          "id": "deploy",
          "title": "上游跟踪抖一下，未来会偏多少？",
          "goal": "把 Social GAN 放回检测、跟踪和预测链路。试着给最后一个观测点加一点横向误差。",
          "interaction": "改变定位偏差，观察外推误差",
          "notes": "这是延伸实验，采用匀速外推作为可手算的基线。它不代表 Social GAN 的预测误差。实际实验应在同一批轨迹上固定采样数和随机种子，只改历史输入，分别测定位噪声、漏帧和身份切换对预测的影响。论文和代码链接可从本页打开。",
          "componentId": "deploy",
          "moduleId": "6.1",
          "thumbnail": "./thumbnails/deploy.jpg",
          "summary": "把 Social GAN 放回检测、跟踪和预测链路。试着给最后一个观测点加一点横向误差。",
          "next": ""
        }
      ],
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "title": "上游跟踪抖一下，未来会偏多少？",
          "desc": "改变定位偏差，观察外推误差",
          "componentId": "deploy"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  }
};
