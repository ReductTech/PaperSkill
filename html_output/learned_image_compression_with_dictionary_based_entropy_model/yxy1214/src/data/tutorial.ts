import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Learned Image Compression with Dictionary-based Entropy Model",
    "titleZh": "基于字典熵模型的学习式图像压缩",
    "venue": "arXiv 2025 · 学习式图像压缩",
    "authors": "Jingbo Lu, Leheng Zhang, Xingyu Zhou, Mu Li, Wen Li, Shuhang Gu",
    "affiliation": "电子科技大学；哈尔滨工业大学（深圳）",
    "domain": "深度学习 · 图像压缩 · 熵模型",
    "coreProblem": "现有熵模型主要利用潜变量内部依赖，没有显式查询训练集中反复出现的纹理先验。",
    "coreInsight": "DCAE 用共享可学习字典存储典型纹理，并通过多尺度跨注意力为通道自回归熵模型补足未见信息。",
    "keywords": [
      "字典学习",
      "跨注意力",
      "通道自回归",
      "熵模型",
      "BD-rate"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "仅用内部上下文",
      "desc": "邻接布纹只能解释局部，缺口中的图案仍不确定。",
      "componentId": "dca-cover"
    },
    "newMethod": {
      "title": "DCAE 字典先验",
      "desc": "局部纹理查询共享布样库，匹配纹理补足缺失区域。",
      "componentId": "dca-cover"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 熵模型为什么需要外部先验",
      "modules": [
        {
          "kind": "module",
          "id": "rate-length",
          "title": "概率集中度与码长",
          "desc": "改变潜变量符号分布，观察期望码长如何随概率变化。",
          "componentId": "rate-length"
        },
        {
          "kind": "module",
          "id": "context-limit",
          "title": "内部上下文的覆盖缺口",
          "desc": "增加已解码切片并打开共享布样库，比较两种先验来源。",
          "componentId": "context-limit"
        }
      ],
      "scenes": [
        {
          "id": "rate-length",
          "title": "熵模型决定潜变量需要写多少位",
          "goal": "操作一个八符号潜变量分布，理解概率越集中，常见符号的平均码长越短。",
          "summary": "码长由 −log₂ p 给出；分布失配会让实际符号付出更高代价。",
          "interaction": "拖动分布集中度并选择当前符号，观察柱高、−log₂ p 与平均码长同步变化。",
          "next": "即使概率建模更细，内部上下文仍然存在覆盖不到的纹理。",
          "notes": "玩具分布仅用于解释熵编码，不对应 DCAE 的实际潜变量数量。论文第 1 页指出熵模型估计潜变量分布并决定编码长度；训练目标见第 3 页式 2。",
          "componentId": "rate-length",
          "moduleId": "rate-length"
        },
        {
          "id": "context-limit",
          "title": "只看邻接上下文，仍可能缺少完整纹理",
          "goal": "比较超先验、已解码切片和共享字典三种信息的覆盖范围。",
          "summary": "内部依赖能缩小不确定性，但训练集中反复出现的结构并没有被显式查询。",
          "interaction": "调节已解码切片数量并开关共享布样库，观察缺口区域从未解到补全。",
          "next": "DCAE 把训练集纹理做成一张可被查询的字典。",
          "notes": "论文第 2 页和第 3 节指出超先验与通道自回归主要利用潜变量内部依赖；这里用补布缺口做机制类比，不把覆盖面积当作实测熵值。",
          "componentId": "context-limit",
          "moduleId": "context-limit"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · DCAE 如何查询字典",
      "modules": [
        {
          "kind": "module",
          "id": "dcae-overview",
          "title": "共享字典进入熵模型",
          "desc": "打开布样抽屉，观察字典特征进入分布估计和残差预测。",
          "componentId": "dcae-overview"
        },
        {
          "kind": "module",
          "id": "multiscale-texture",
          "title": "多尺度特征聚合",
          "desc": "调整 EConv 层数，比较细纹、接缝和整片图案的查询覆盖。",
          "componentId": "multiscale-texture"
        },
        {
          "kind": "module",
          "id": "dictionary-attention",
          "title": "纹理查询与跨注意力",
          "desc": "移动查询纹理并调整温度，观察字典权重和匹配输出。",
          "componentId": "dictionary-attention"
        },
        {
          "kind": "module",
          "id": "slice-autoregression",
          "title": "通道切片顺序解码",
          "desc": "推进当前切片，观察已解码纹理如何进入下一片查询。",
          "componentId": "slice-autoregression"
        }
      ],
      "scenes": [
        {
          "id": "dcae-overview",
          "title": "DCAE 把训练集纹理变成共享字典",
          "goal": "定位字典在编码器、熵模型和解码器之间的共享位置。",
          "summary": "字典不随单张图片传输；它作为模型参数同时服务编码与解码。",
          "interaction": "拖动布样抽屉开关并选择局部区域，观察 F_dict 是否进入当前切片。",
          "next": "要让查询选对布样，先要把局部纹理描述到合适的尺度。",
          "notes": "论文第 4 节说明字典形状为 [N,C_d]、由可学习参数构成，并被编码器和解码器共享，不需要额外码率。界面中的纹理示意不代表实际字典条目。",
          "componentId": "dcae-overview",
          "moduleId": "dcae-overview"
        },
        {
          "id": "multiscale-texture",
          "title": "多尺度卷积让查询同时看见细纹与粗纹",
          "goal": "理解 MSFA 为什么在字典查询前聚合不同感受野。",
          "summary": "浅层特征捕捉细纹理，深层特征覆盖更大结构；空间注意力再强调有用位置。",
          "interaction": "拖动 m=0 到 4，观察布样放大镜视野、查询细节和论文消融曲线。",
          "next": "有了多尺度查询后，跨注意力负责选出最相近的字典条目。",
          "notes": "论文第 4 页式 5-6 定义 EConv、特征拼接和空间注意力；第 7 页表 4 报告 m=3 时 BD-rate 最好。页面同时显示实测 BD-rate 和延迟，避免把曲线做成无来源效果。",
          "componentId": "multiscale-texture",
          "moduleId": "multiscale-texture"
        },
        {
          "id": "dictionary-attention",
          "title": "跨注意力把局部纹理匹配到字典条目",
          "goal": "操作查询向量与温度，理解 QKᵀ、softmax 和 AV 的关系。",
          "summary": "查询决定相似度，softmax 在 N 个字典条目上归一化，输出是字典值的加权组合。",
          "interaction": "在二维布样图中拖动查询点并调节 τ，观察八个示意条目的权重、熵和合成纹理。",
          "next": "实际解码不是一次完成，而是按通道切片逐步向前。",
          "notes": "论文第 5 页式 7-8：Q=X_ms W^Q，K=D W^K，V=D，A=SoftMax(QKᵀ/τ)，F_dict=AV。页面中的二维坐标和八个条目是教学示意，真实字典为 128×640。",
          "componentId": "dictionary-attention",
          "moduleId": "dictionary-attention"
        },
        {
          "id": "slice-autoregression",
          "title": "通道切片按序解码，字典补足未见内容",
          "goal": "看见当前切片只能使用已经解码的切片，并理解字典查询发生在何处。",
          "summary": "已解码集合 y_<i、超先验 F_z 与字典特征共同估计当前切片的分布。",
          "interaction": "选择 4 或 8 个切片并推进解码，观察可用上下文和缺失布条的边界。",
          "next": "把分布参数、量化残差和完整网络连接起来。",
          "notes": "论文第 3 页式 1 和第 4 页式 4 展示通道自回归与 DCAE 替换关系。界面中的切片数量用于说明顺序依赖，不声称论文采用了这些具体档位。",
          "componentId": "slice-autoregression",
          "moduleId": "slice-autoregression"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · DCAE 怎样接入完整压缩流程",
      "modules": [
        {
          "kind": "module",
          "id": "pipeline-lab",
          "title": "三路信息汇合",
          "desc": "开关字典与 MSFA，观察高斯参数和残差预测的变化。",
          "componentId": "pipeline-lab"
        },
        {
          "kind": "module",
          "id": "architecture-workbench",
          "title": "阶段结构与计算分配",
          "desc": "选择网络阶段，查看通道数、注意力头和 Transformer 层数的真实配置。",
          "componentId": "architecture-workbench"
        },
        {
          "kind": "module",
          "id": "module-ablation",
          "title": "DCA 与 MSFA 分开检验",
          "desc": "选择消融配置，比较两个模块各自的 BD-rate 与延迟贡献。",
          "componentId": "module-ablation"
        }
      ],
      "scenes": [
        {
          "id": "pipeline-lab",
          "title": "字典特征同时进入分布估计与残差预测",
          "goal": "观察 F_z、y_<i、F_dict 如何共同决定 μ、σ 和量化残差。",
          "summary": "DCAE 不是替换超先验或自回归，而是在它们之外增加一条可查询先验。",
          "interaction": "切换字典、MSFA 与当前切片，观察三路信息、软分布和残差校正量同步变化。",
          "next": "这些模块最终嵌入一个强调低分辨率计算的编码器—解码器。",
          "notes": "论文第 4 页式 3-4：F_dict 同时进入 f_E 与 f_LRP；第 3 页式 2 给出总 RD 损失。界面中的数值变化是机制示意，不是逐层实际输出。",
          "componentId": "pipeline-lab",
          "moduleId": "pipeline-lab"
        },
        {
          "id": "architecture-workbench",
          "title": "把更多计算放到低分辨率阶段",
          "goal": "理解编码器和解码器为何在不同阶段使用不同通道数与 Transformer 层数。",
          "summary": "高分辨率计算更昂贵；完整模型把较重的 Transformer 计算集中在后段低分辨率特征上。",
          "interaction": "依次选择三个阶段并切换完整/小模型，查看 C、T、注意力头和 latent 维度。",
          "next": "架构解释之后，用消融实验检查每个模块是否真的有用。",
          "notes": "完整模型见论文第 6 节：C=(96,144,256)，T=(1,2,12)，latent=320，z=192；消融模型 T=(0,0,4)。这里的阶段选择是结构阅读，不是论文未报告的架构消融。",
          "componentId": "architecture-workbench",
          "moduleId": "architecture-workbench"
        },
        {
          "id": "module-ablation",
          "title": "DCA 与 MSFA 的增益来自不同环节",
          "goal": "把字典跨注意力和多尺度聚合的增益分开。",
          "summary": "在小模型上，DCA 先显著改善 BD-rate，MSFA 再进一步改善，同时延迟小幅增加。",
          "interaction": "选择 baseline、+DCA、+MSFA，观察 BD-rate 和延迟柱形及解释同步更新。",
          "next": "继续检验字典规模，以及和全局 token 的差别。",
          "notes": "论文第 7 页表 2：baseline -4.20%/143 ms，+DCA -7.28%/153 ms，+MSFA -8.50%/160 ms。BD-rate 越低越好，均来自较小消融模型。",
          "componentId": "module-ablation",
          "moduleId": "module-ablation"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 性能与代价是否值得",
      "modules": [
        {
          "kind": "module",
          "id": "dictionary-size-token",
          "title": "字典规模与全局 token",
          "desc": "调整字典条目数，并对比 8 个全局 token。",
          "componentId": "dictionary-size-token"
        },
        {
          "kind": "module",
          "id": "rate-speed",
          "title": "码率—延迟散点",
          "desc": "选择模型，查看 Kodak 上的 BD-rate 与总延迟。",
          "componentId": "rate-speed"
        },
        {
          "kind": "module",
          "id": "plug-and-play",
          "title": "替换其他熵模型",
          "desc": "选择 ELIC、TCM 或 FTIC，比较替换前后的 BD-rate。",
          "componentId": "plug-and-play"
        }
      ],
      "scenes": [
        {
          "id": "dictionary-size-token",
          "title": "字典并非越大越好",
          "goal": "识别 128 条目消融峰值，并理解共享字典与全局 token 的差异。",
          "summary": "条目增多会提升容量，但超过 128 后饱和；全局 token 数量少且需逐图传输。",
          "interaction": "拖动 N 从 0 到 256，比较 BD-rate/延迟，再切换到全局 token 对照。",
          "next": "把这一机制收益放回完整模型的码率—速度坐标中。",
          "notes": "论文第 7 页表 3：N=0/64/128/192/256 的 BD-rate 为 -4.20/-6.84/-7.28/-7.26/-6.92%，延迟 143/153/153/154/154 ms。表 5：DCA -7.28%/153 ms，global token -6.59%/152 ms。",
          "componentId": "dictionary-size-token",
          "moduleId": "dictionary-size-token"
        },
        {
          "id": "rate-speed",
          "title": "更低 BD-rate 与更低延迟能否同时成立",
          "goal": "阅读完整模型在 Kodak 协议下的码率—速度位置。",
          "summary": "DCAE 报告 -17.0% BD-rate 和 193 ms；MLIC++ 为 -15.1% 和 772 ms。",
          "interaction": "点选散点上的模型，查看 BD-rate、总延迟与论文条件。",
          "next": "检验这种增益是否能迁移到其他自编码器。",
          "notes": "论文第 6 页表 1，BD-rate 以 VVC VTM-12.1 为锚、越低越好；总延迟单位为 ms，均按 Kodak 条件报告。界面不把不同硬件或未报告的延迟混在一起。",
          "componentId": "rate-speed",
          "moduleId": "rate-speed"
        },
        {
          "id": "plug-and-play",
          "title": "替换其他骨干的熵模型，增益仍出现",
          "goal": "理解 DCAE 在 ELIC、TCM、FTIC 的补充实验中表现出的可替换性。",
          "summary": "三种骨干替换后 BD-rate 都改善，但训练协议与主表不同。",
          "interaction": "选择 ELIC、TCM 或 FTIC，观察替换前后箭头和增益长度。",
          "next": "从数据证据转向对注意力图和适用边界的判断。",
          "notes": "补充材料第 11 页表 6：ELIC -2.62→-6.37，TCM -7.80→-10.21，FTIC -6.52→-9.71；ELIC+ours 为 -9.66。论文采用不同重训设置，不能与主表直接横比。",
          "componentId": "plug-and-play",
          "moduleId": "plug-and-play"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 解释、边界与部署判断",
      "modules": [
        {
          "kind": "module",
          "id": "attention-map",
          "title": "注意力图能说明什么",
          "desc": "选择字典条目和图像区域，检查重复纹理是否倾向同一匹配。",
          "componentId": "attention-map"
        },
        {
          "kind": "module",
          "id": "domain-boundary",
          "title": "训练分布之外的诊断",
          "desc": "移动域偏移程度，观察字典先验相关性如何需要重新验证。",
          "componentId": "domain-boundary"
        },
        {
          "kind": "module",
          "id": "deployment-decision",
          "title": "部署条件与代价判断",
          "desc": "选择使用场景与优先级，综合 BD-rate、延迟、参数和未知域风险。",
          "componentId": "deployment-decision"
        }
      ],
      "scenes": [
        {
          "id": "attention-map",
          "title": "注意力图能提示模式复用，但不能单独证明因果",
          "goal": "区分定性可视化的支持作用与真正因果消融。",
          "summary": "相似局部结构倾向使用同一字典条目，但这仍需要模块消融和定量实验共同支持。",
          "interaction": "选择四个布样区域和字典条目，比较注意力亮区与纹理位置。",
          "next": "如果纹理来自训练集之外，匹配先验可能会失去解释力。",
          "notes": "论文第 8 页图 8 说明同一字典条目与相似局部结构相关。界面热图是教学示意，不伪造像素级注意力数值；因果性由 DCA 消融表支持，而非单张热图。",
          "componentId": "attention-map",
          "moduleId": "attention-map"
        },
        {
          "id": "domain-boundary",
          "title": "训练分布之外的图像，需要重新验证",
          "goal": "识别字典先验在域偏移、跨传感器和新纹理上的潜在失效条件。",
          "summary": "论文没有报告医学、遥感或强域偏移基准，因此不能把自然图像收益直接外推。",
          "interaction": "拖动域偏移程度，观察布样库匹配度和建议验证项变化；所有结果为诊断提示而非实测值。",
          "next": "把技术证据转化为有条件的部署选择。",
          "notes": "这是批判性推断：论文第 6-8 页和补充实验只报告自然图像基准，未给出系统性的未知域评估。应补充留出域 NLL/BD-rate、码率和延迟测试。",
          "componentId": "domain-boundary",
          "moduleId": "domain-boundary"
        },
        {
          "id": "deployment-decision",
          "title": "选择 DCAE 要同时看码率、延迟和部署内存",
          "goal": "用论文实测条件和明确标注的部署启发式，形成有条件的方法选择。",
          "summary": "DCAE 在高性能 GPU 和追求低码率时很有吸引力；移动内存与未知域仍需单独验证。",
          "interaction": "选择服务器、边缘上传或手机解码，并调三项优先级，观察推荐与风险同步变化。",
          "next": "",
          "notes": "实测锚点：119.2M 参数，Kodak 193 ms，BD-rate -17.0/-21.1/-19.7%。设备推荐分数是显式标注的设计启发式，不是论文性能预测。",
          "componentId": "deployment-decision",
          "moduleId": "deployment-decision"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg",
    "rate-length": "./thumbnails/rate-length.jpg",
    "context-limit": "./thumbnails/context-limit.jpg",
    "dcae-overview": "./thumbnails/dcae-overview.jpg",
    "multiscale-texture": "./thumbnails/multiscale-texture.jpg",
    "dictionary-attention": "./thumbnails/dictionary-attention.jpg",
    "slice-autoregression": "./thumbnails/slice-autoregression.jpg",
    "pipeline-lab": "./thumbnails/pipeline-lab.jpg",
    "architecture-workbench": "./thumbnails/architecture-workbench.jpg",
    "module-ablation": "./thumbnails/module-ablation.jpg",
    "dictionary-size-token": "./thumbnails/dictionary-size-token.jpg",
    "rate-speed": "./thumbnails/rate-speed.jpg",
    "plug-and-play": "./thumbnails/plug-and-play.jpg",
    "attention-map": "./thumbnails/attention-map.jpg",
    "domain-boundary": "./thumbnails/domain-boundary.jpg",
    "deployment-decision": "./thumbnails/deployment-decision.jpg"
  }
};

tutorial.chapters[0].modules.unshift({
  kind: 'module',
  id: 'compression-roadmap',
  title: '从图像到码流',
  desc: '逐步查看编码、量化、超先验、熵模型、熵编码和解码各自负责什么。',
  componentId: 'compression-roadmap',
});

tutorial.chapters[0].scenes.unshift({
  id: 'compression-roadmap',
  title: '一张图像怎样变成可解码的码流',
  goal: '先建立学习式图像压缩的整体地图，再理解 DCAE 改的是哪一步。',
  summary: '编码器得到潜变量，量化后由熵模型估概率，码流再经解码器重建图像。',
  interaction: '点击六个阶段或使用下一步，查看当前公式、作用和数据形态如何变化。',
  next: '理解码率为何与概率分布紧密相关。',
  notes: '基础流程对应论文第 1 页与第 3 节式 1-2。页面中的“布纹”是学习类比；潜变量和熵编码步骤与 LIC 流程一致，但未显示实际张量尺寸。',
  componentId: 'compression-roadmap',
  moduleId: 'compression-roadmap',
});

tutorial.chapters[1].modules.unshift({
  kind: 'module',
  id: 'dictionary-prior-map',
  title: '内部上下文与外部字典',
  desc: '开关当前图像内部线索和训练集字典先验，分清这篇论文真正新增的信息通路。',
  componentId: 'dictionary-prior-map',
});

tutorial.chapters[1].scenes.unshift({
  id: 'dictionary-prior-map',
  title: '这篇论文真正新增的是哪一条信息通路',
  goal: '分清 Fz、y<i 与共享字典 D 的来源，理解为什么 DCAE 不是普通自注意力的换名。',
  summary: '内部上下文来自当前图像，字典来自训练集典型纹理；两者共同参与当前切片的预测。',
  interaction: '分别开关内部上下文和外部字典，观察缺失纹理可获得哪些线索以及最终信息通路是否完整。',
  next: '查看共享字典如何同时服务编码与解码，并且不额外传输。',
  notes: '论文第 2-4 节强调已有方法主要利用潜变量内部依赖，DCAE 则显式查询训练集字典；字典共享时不增加逐图码率。信息源数量是教学开关，不是论文指标。',
  componentId: 'dictionary-prior-map',
  moduleId: 'dictionary-prior-map',
});

tutorial.chapters[2].modules.unshift({
  kind: 'module',
  id: 'formula-walkthrough',
  title: 'DCAE 公式逐步展开',
  desc: '选择查询纹理并逐步查看 Q/K/V、相似度、softmax、F_dict 和 μ/σ。',
  componentId: 'formula-walkthrough',
});

tutorial.chapters[2].scenes.unshift({
  id: 'formula-walkthrough',
  title: '把 Q、K、V、softmax 和 μ/σ 串成一条完整公式',
  goal: '逐步读懂 DCAE 从局部纹理到分布参数的计算链，而不是只记最终结构名。',
  summary: '多尺度特征生成查询，字典生成键和值，注意力加权得到 F_dict，再进入熵模块与残差预测。',
  interaction: '选择三种查询纹理并推进五个步骤，观察相似度、softmax 权重、最相近条目和最终 μ/σ 通路。',
  next: '把这些组件放回完整压缩流程，检查分布估计和残差预测。',
  notes: '论文第 5 页式 7-8 定义 Q/K/V 与 A=SoftMax(QKᵀ/τ)、F_dict=AV；第 4 页式 4 说明 F_dict 同时进入 f_E 与 f_LRP。数值为四条目教学示例，真实字典为 128×640。',
  componentId: 'formula-walkthrough',
  moduleId: 'formula-walkthrough',
});

tutorial.thumbnails = {
  ...(tutorial.thumbnails ?? {}),
  'compression-roadmap': './thumbnails/compression-roadmap.jpg',
  'dictionary-prior-map': './thumbnails/dictionary-prior-map.jpg',
  'formula-walkthrough': './thumbnails/formula-walkthrough.jpg',
};

const formulaScene = tutorial.chapters[2]?.scenes.find((scene) => scene.id === 'formula-walkthrough');
if (formulaScene) {
  formulaScene.title = '展开 DCAE 的注意力公式';
  formulaScene.goal = '从局部纹理逐步走到字典加权和分布参数。';
}
