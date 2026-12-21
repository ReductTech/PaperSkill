import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "DeepHistoViT: An Interpretable Vision Transformer Framework for Histopathological Cancer Classification",
    "titleZh": "DeepHistoViT：面向组织病理癌症分类的可解释视觉 Transformer 框架",
    "venue": "arXiv:2603.11403v1 · 2026",
    "authors": "Ravi Mosalpuri, Mohammed Abdelsamea, Ahmed Karam Eldaly",
    "affiliation": "University of Exeter · UCL Hawkes Institute",
    "domain": "医学图像 · 计算病理 · 视觉 Transformer · 可解释分类",
    "coreProblem": "局部卷积偏重局部纹理；临床阅片还需要跨区域的组织上下文与可检查的注意力证据。",
    "coreInsight": "把 224×224 组织图像切成 196 个 16×16 图像块，用 ImageNet 预训练 ViT 的全局自注意力汇总到 CLS，再由自定义分类头完成三地数据集分类。",
    "keywords": [
      "Vision Transformer",
      "histopathology",
      "self-attention",
      "selective fine-tuning",
      "test-time augmentation"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "局部卷积视角",
      "desc": "修复师只放大一块马赛克，难以同时比较远处重复的纹样。",
      "componentId": "hero-dh-old"
    },
    "newMethod": {
      "title": "DeepHistoViT 全局注意力",
      "desc": "全幅令牌彼此核对，CLS 汇总结论，注意力线显出跨区域证据。",
      "componentId": "hero-dh-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 三类组织病理任务",
      "modules": [
        {
          "kind": "module",
          "id": "m1-tasks",
          "title": "三座展馆的任务",
          "desc": "切换肺、结肠与 ALL，核对类别、测试支持数与输入条件。",
          "componentId": "dh-tasks"
        }
      ],
      "scenes": [
        {
          "id": "dh-tasks",
          "title": "三个数据集，三种分类问题",
          "goal": "分清肺三分类、结肠二分类与 ALL 四分类，并读取各自测试样本数。",
          "summary": "LC25000 的肺与结肠被作为两个独立任务；ALL 包含四个血液细胞类别。",
          "interaction": "点击三座博物馆展馆，切换组织纹样、类别清单、支持数和任务提示；数据与论文表 1–3 对齐。",
          "next": "模型究竟怎样把一张 224×224 图像变成可注意的令牌序列？",
          "notes": "来源：第 9–10 页第 3.1 节与第 17–18 页表 1–3。肺每类 1000、结肠每类 1000、ALL 四类支持 101/197/193/161。马赛克只是教学主题，不是组织图像生成结果。",
          "componentId": "dh-tasks",
          "moduleId": "m1-tasks"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 图像块、位置与 CLS",
      "modules": [
        {
          "kind": "module",
          "id": "m2-tokens",
          "title": "256→224 的裁剪与分块",
          "desc": "移动裁剪窗，观察哪些 16×16 图块进入模型以及为什么得到 197 个令牌。",
          "componentId": "dh-tokens"
        }
      ],
      "scenes": [
        {
          "id": "dh-tokens",
          "title": "224×224 如何变成 197 个令牌",
          "goal": "从图像尺寸推出 14×14 个图像块，并理解 CLS 和位置嵌入各负责什么。",
          "summary": "输入先缩放到 256×256 再中心裁剪到 224×224；P=16 时得到 196 个块，加一个可学习 CLS 共 197 个令牌。",
          "interaction": "拖动裁剪窗或使用方向键，改变保留区域；网格、被裁掉的边缘、令牌数和说明同步更新。",
          "next": "令牌进入 Transformer 后，Q 与 K 如何决定该关注谁？",
          "notes": "来源：第 10–12 页第 3.2–3.3 节。论文实际使用中心裁剪，偏移 0 是论文配方；其他偏移只用于揭示裁剪后果，不报告性能。P=16、N=196、D=768。",
          "componentId": "dh-tokens",
          "moduleId": "m2-tokens"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · 缩放点积自注意力",
      "modules": [
        {
          "kind": "module",
          "id": "m3-attention",
          "title": "查询、键与值的加权",
          "desc": "改变查询图块，按点积与 Softmax 计算权重并混合值向量。",
          "componentId": "dh-attention"
        }
      ],
      "scenes": [
        {
          "id": "dh-attention",
          "title": "一个图块怎样向其他图块取证",
          "goal": "通过可计算的 5×5 示例理解 QKᵀ/√dₖ、Softmax 权重和 V 的加权输出。",
          "summary": "查询与每个键算相似度，缩放后经 Softmax 得权重，再用权重汇总值；全局注意力可直接连接远距离图块。",
          "interaction": "点击或键盘选择查询图块，观察相似度条、归一化权重、连线粗细和混合输出颜色。",
          "next": "注意力产出 CLS 后，自定义分类头怎样逐层压缩特征？",
          "notes": "来源：第 12 页式 (1) 与第 12–14 页第 3.3 节。页面的四维键值与颜色是合成教学例子，用来精确展示运算，不是论文图像或实测权重。",
          "componentId": "dh-attention",
          "moduleId": "m3-attention"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 分类头与选择性微调",
      "modules": [
        {
          "kind": "module",
          "id": "m4-head",
          "title": "768→512→256 分类头",
          "desc": "调整 dropout 与类别数，观察特征宽度、训练/推理差异和输出维度。",
          "componentId": "dh-head"
        },
        {
          "kind": "module",
          "id": "m4-finetune",
          "title": "只微调最后两个编码块",
          "desc": "调整解冻深度，比较冻结前层、论文配方和全量微调的反事实差异。",
          "componentId": "dh-finetune"
        }
      ],
      "scenes": [
        {
          "id": "dh-head",
          "title": "分类头把 CLS 从 768 维压到类别概率",
          "goal": "理解两级全连接、批归一化、ReLU 和可配置 dropout 的作用与维度变化。",
          "summary": "CLS 经 768→512→256 两级特征变换，每级含 BN、ReLU、dropout，再由输出层映射到 C 个类别。",
          "interaction": "拖动 dropout 滑块并切换 C=3/2/4，观察被屏蔽的单元、三层宽度与训练/推理反馈。",
          "next": "这些新加的层之外，ViT 骨干的哪些层真正参与训练？",
          "notes": "来源：第 13–14 页图 2 与第 3.3 节。论文选定 dropout=0.2；其他值只是课程探索。图注写 sigmoid、正文写 softmax，页面不把最终激活当作已消歧事实；矩阵是维度示意而非真实权重。",
          "componentId": "dh-head",
          "moduleId": "m4-head"
        },
        {
          "id": "dh-finetune",
          "title": "为什么只解冻最后两个编码块",
          "goal": "比较冻结前层、末两块微调和全量微调对梯度路径与训练成本的含义。",
          "summary": "论文从 ImageNet 预训练权重出发，只更新最后两个 Transformer 编码块，以保留通用表示并适配病理域。",
          "interaction": "拖动解冻深度到 0、2 或 12，观察可训练块、梯度通路和风险提示；2 是论文实际配方。",
          "next": "模型预测一次还不够，测试时为何还要翻转与旋转？",
          "notes": "来源：第 12 页第 3.3 节与第 21–23 页讨论。ViT-Base 共 12 个编码块；0 与 12 是反事实控制，论文没有报告其性能。",
          "componentId": "dh-finetune",
          "moduleId": "m4-finetune"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 测试增强与论文结果",
      "modules": [
        {
          "kind": "module",
          "id": "m5-tta",
          "title": "TTA 多视角概率平均",
          "desc": "开关水平/垂直翻转与 ±10° 旋转，观察合成概率的平均值与分歧。",
          "componentId": "dh-tta"
        },
        {
          "kind": "module",
          "id": "m5-results",
          "title": "三项测试结果核对",
          "desc": "切换数据集，读取正确/错误计数与 ALL 类别指标，不补造置信区间。",
          "componentId": "dh-results"
        }
      ],
      "scenes": [
        {
          "id": "dh-tta",
          "title": "测试时多看几个视角，再平均概率",
          "goal": "理解 TTA 对多个几何变换的预测概率求平均，以及它对方向敏感预测的影响。",
          "summary": "论文在推理时使用水平/垂直翻转与 ±10° 旋转并对概率取平均；具体视图数量未在正文明确。",
          "interaction": "勾选五个视角，观察每个视角的合成类别概率、平均概率、最高类别和分歧幅度。",
          "next": "这些机制最终在独立测试集上得到什么可核对的结果？",
          "notes": "来源：第 16 页第 4.2 节。纸张只明确“包括翻转与 ±10°，平均概率”，未给出确切增强数或 TTA 消融。概率数值为合成演示，绝不能标成论文实测。",
          "componentId": "dh-tta",
          "moduleId": "m5-tta"
        },
        {
          "id": "dh-results",
          "title": "100% 与 99.85% 分别在说什么",
          "goal": "按数据集读取独立测试集的正确/错误数与 ALL 的类别指标，并识别论文内部不一致。",
          "summary": "肺 3000/3000、结肠 2000/2000 全对；ALL 为 651/652，一例良性被预测为 Early。",
          "interaction": "点击肺、结肠或 ALL 展签，查看测试样本的固定正确/错误条和 ALL 类别指标。",
          "next": "数字之外，摘要和表格之间还有哪些需要核对的地方？",
          "notes": "来源：第 17–18 页表 1–3、第 18–19 页图 3 与第 4.4 节。ALL 宏平均 P/R/F1 为 99.87/99.75/99.81，ROC-AUC 99.99% 只在正文报告；摘要的 99.84/99.86 与表 3 不一致。摘要声称有 95% CI，但本版本没有区间数值，故不画误差条。",
          "componentId": "dh-results",
          "moduleId": "m5-results"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "06 · 证据与适用边界",
      "modules": [
        {
          "kind": "module",
          "id": "m6-audit",
          "title": "论文证据审计",
          "desc": "核查区间、激活函数、消融与注意力解释四类证据缺口。",
          "componentId": "dh-audit"
        },
        {
          "kind": "module",
          "id": "m6-limits",
          "title": "从公开集到临床的边界",
          "desc": "组合数据同源性、域偏移和校准需求，判断论文证据能支持到哪一步。",
          "componentId": "dh-limits"
        }
      ],
      "scenes": [
        {
          "id": "dh-audit",
          "title": "哪些结论能直接写，哪些必须保留",
          "goal": "区分论文明确报告的结果、内部矛盾与缺失验证，避免把可解释性当作因果证明。",
          "summary": "置信区间未列表、最终激活叙述冲突、三组件无单独消融、注意力仅作定性展示。",
          "interaction": "点击四枚馆藏审计印章，查看对应原文位置、证据状态和允许写进结论的措辞。",
          "next": "最后把这些证据边界应用到真实选择：什么时候可以采信，什么时候还必须外部验证？",
          "notes": "来源：摘要第 3–4 页；图 2 第 13 页与正文第 14 页；第 15–23 页第 4–5 节。缺失不是伪造，也不等于作者没有做过；只能说明此 v1 全文没有给出对应数值或实验。",
          "componentId": "dh-audit",
          "moduleId": "m6-audit"
        },
        {
          "id": "dh-limits",
          "title": "换一座展厅，鉴定还可靠吗",
          "goal": "根据作者讨论判断：公开集测试、染色/扫描偏移与校准需求分别得到多少证据支持。",
          "summary": "LC25000 的来源与扩增限制外推；跨中心、新染色和扫描条件未验证；作者呼吁不确定性与校准分析。",
          "interaction": "切换三个部署条件，观察证据支持度、风险与符合论文结论的建议；只有同分布公开集条件直接受支持。",
          "next": "可回到任意机制页继续实验，或回到首页重新比较方法。",
          "notes": "来源：第 20–24 页第 5 节与结论。这里的支持度是依据作者陈述的证据分级，不是新的临床验证结果。",
          "componentId": "dh-limits",
          "moduleId": "m6-limits"
        }
      ]
    }
  ]
};
