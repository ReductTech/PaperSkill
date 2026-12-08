import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Mask-guided cross-image attention for zero-shot in-silico histopathologic image generation with a diffusion model",
    "titleZh": "掩码引导跨图像注意力：零样本生成病理组织学图像",
    "venue": "IEEE ISBI 2025 · arXiv 2407.11664v3",
    "authors": "Dominik Winter, Nicolas Triltsch, Marco Rosati, Anatoliy Shumilov, Ziya Kokaragac, Yuri Popov, Thomas Padel, Laura Sebastian Monasor, Ross Hill, Markus Schick, Nicolas Brieu",
    "affiliation": "AstraZeneca Computational Pathology GmbH · AstraZeneca Discovery Centre",
    "domain": "生成式视觉 · 扩散模型 · 计算病理 · IHC 图像合成",
    "coreProblem": "",
    "coreInsight": "用类别掩码分别对齐源外观统计，并在扩散去噪各步交替处理前景与背景，把 IHC 外观迁移到目标结构而不训练生成模型。",
    "keywords": [
      "cross-image attention",
      "AdaIN",
      "zero-shot generation",
      "IHC",
      "DDIM"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "整图外观迁移",
      "desc": "只有一块外观印章，上皮与间质被迫共享同一种颜色和纹理。",
      "componentId": "hero-ci-baseline"
    },
    "newMethod": {
      "title": "类别掩码 AdaIN",
      "desc": "前景与背景各自匹配源外观，并在去噪过程中交替更新。",
      "componentId": "hero-ci-masked"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "01 · 外观必须跟随组织结构",
      "modules": [
        {
          "kind": "module",
          "id": "m1-gap",
          "title": "整图迁移的背景缺口",
          "desc": "比较单掩码与类别掩码，理解病理图像不能只保护一个前景。",
          "componentId": "ci-gap"
        },
        {
          "kind": "module",
          "id": "m1-io",
          "title": "源外观与目标结构",
          "desc": "组合源图、源掩码和目标结构掩码，观察零样本生成所需的输入角色。",
          "componentId": "ci-io"
        }
      ],
      "scenes": [
        {
          "id": "ci-gap",
          "title": "只迁移一张图，背景会失去自己的外观",
          "goal": "选择单掩码或类别掩码，观察前景与背景是否被分别处理。",
          "summary": "病理任务中的上皮和间质都重要，不能沿用自然图中弱化背景的假设。",
          "interaction": "拖动油墨滚轮跨越前景和背景，并切换单掩码/类别掩码；边缘混色与统计读数同步更新。",
          "next": "先把源外观、源结构和目标结构三个输入拆清。",
          "notes": "来源：第 2 页第 1 节。论文明确指出自然图外观迁移通常强调前景，而病理图像的上皮和间质都可能关键。页面中的油墨是教学示意，不是论文生成结果。",
          "componentId": "ci-gap",
          "moduleId": "m1-gap"
        },
        {
          "id": "ci-io",
          "title": "源外观 + 目标结构，生成新的 IHC 证明",
          "goal": "明确源图像、源掩码和目标结构掩码在零样本外观迁移中的角色。",
          "summary": "给定源 IHC 图像与两类掩码，生成与目标结构对应、但继承源外观的图像。",
          "interaction": "选择正确路由、Q/K 反向或无掩码，比较生成证明的结构、纹理和区域边界。",
          "next": "真正决定外观与结构分工的是 query、key 和 value。",
          "notes": "来源：第 2 页第 2.1 节与图 1a。正确输入是源图像 isource、源掩码 msource 和目标掩码 mtarget；页面印刷图形是信息角色示意。",
          "componentId": "ci-io",
          "moduleId": "m1-io"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "02 · 零样本跨图像注意力",
      "modules": [
        {
          "kind": "module",
          "id": "m2-qkv",
          "title": "Q/K/V 的角色分工",
          "desc": "交换 query 与 key/value 的来源，理解目标结构与源外观怎样保持分离。",
          "componentId": "ci-qkv"
        },
        {
          "kind": "module",
          "id": "m2-guidance",
          "title": "交叉注意力引导强度 α",
          "desc": "调整 α，观察自注意力与跨图像注意力对噪声预测的混合。",
          "componentId": "ci-guidance"
        },
        {
          "kind": "module",
          "id": "m2-adain",
          "title": "类别内 AdaIN 统计匹配",
          "desc": "选择区域并调整匹配强度，观察均值与方差如何对齐。",
          "componentId": "ci-adain"
        }
      ],
      "scenes": [
        {
          "id": "ci-qkv",
          "title": "Q 决定位置，K/V 决定外观",
          "goal": "理解目标结构 query 与源图像 key/value 的信息分工。",
          "summary": "目标结构的 queries 选择空间位置，源图的 keys 和 values 提供被搬移的染色内容。",
          "interaction": "把 Q 卡片拖入源或目标接口，或切换路由；证明的轮廓和纹理同步变化。",
          "next": "Q/K/V 确定内容来源后，还需要控制外观影响有多强。",
          "notes": "来源：第 2 页第 2.1 节与图 1a。论文描述在解码器跨图像注意力中替换键值；Q/K/V 卡片是教学形式化。",
          "componentId": "ci-qkv",
          "moduleId": "m2-qkv"
        },
        {
          "id": "ci-guidance",
          "title": "α 混合自注意力与跨图像外观",
          "goal": "通过 α 理解每步噪声预测的两种来源。",
          "summary": "融合公式为 εt=εself+α(εcross−εself)，α 越强，交叉图像外观影响越大。",
          "interaction": "拖动 α 从 0 到 1，查看两份噪声的占比、证明纹理和结构保留反馈。",
          "next": "外观强度之外，还要控制每一类区域的纹理统计。",
          "notes": "来源：第 2-3 页第 2.1 节。论文给出融合式但没有报告统一最优 α；页面的 0.65 默认值仅用于教学演示。",
          "componentId": "ci-guidance",
          "moduleId": "m2-guidance"
        },
        {
          "id": "ci-adain",
          "title": "在类别掩码内对齐墨色统计",
          "goal": "理解 AdaIN 只对齐所选类别的均值和方差。",
          "summary": "先对源和目标 latent 施加类别掩码，再把目标区域的特征统计对齐到源区域。",
          "interaction": "选择前景、背景或不分区并拖动匹配强度，观察指针、区域纹理与反馈。",
          "next": "两个类别不该共享同一份统计量。",
          "notes": "来源：第 3 页第 2.1-2.2 节。均值/方差表盘是概念图，不是论文实际特征张量。",
          "componentId": "ci-adain",
          "moduleId": "m2-adain"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "03 · 多类别掩码与时间步",
      "modules": [
        {
          "kind": "module",
          "id": "m3-classes",
          "title": "前景与背景独立匹配",
          "desc": "把两组源外观分别分配给前景和背景，避免共享统计量。",
          "componentId": "ci-classes"
        },
        {
          "kind": "module",
          "id": "m3-alternate",
          "title": "时间步交替类别掩码",
          "desc": "拖动去噪时间步，观察前景与背景如何按奇偶步交替更新。",
          "componentId": "ci-alternate"
        }
      ],
      "scenes": [
        {
          "id": "ci-classes",
          "title": "两个区域，两套外观统计",
          "goal": "判断哪一套源外观应该对应哪一类目标区域。",
          "summary": "类别掩码把 latent 分开，保留上皮与间质各自的颜色分布和纹理。",
          "interaction": "点选或拖动两组源外观到目标区块，比较单块与双块印刷的统计表和边界。",
          "next": "同一个去噪过程还要让两类掩码轮流生效。",
          "notes": "来源：第 3 页第 2.2 节。实验是二类设置，教程不把它外推为任意多类别已验证。",
          "componentId": "ci-classes",
          "moduleId": "m3-classes"
        },
        {
          "id": "ci-alternate",
          "title": "偶数步更新前景，奇数步更新背景",
          "goal": "理解类别标签如何映射到去噪时间步。",
          "summary": "二类示例在偶数步应用前景掩码，在奇数步应用背景掩码，使两类都被反复校正。",
          "interaction": "拖动时间步 0–99，观察当前掩码、累积证明和边界修复状态。",
          "next": "方法生成的数据最终要回到下游分割任务检验。",
          "notes": "来源：第 3 页第 2.2 节。实际实现还包含层分辨率和注入时间窗；页面只表达论文明确给出的二类奇偶交替规则。",
          "componentId": "ci-alternate",
          "moduleId": "m3-alternate"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "04 · 数据与分割结果",
      "modules": [
        {
          "kind": "module",
          "id": "m4-data",
          "title": "真实标注与生成折叠",
          "desc": "选择 10% 或 25% 标注子集并添加生成折叠，观察实验预算。",
          "componentId": "ci-data"
        },
        {
          "kind": "module",
          "id": "m4-results",
          "title": "Dice 与显著性比较",
          "desc": "选择四种模型，读取固定 Dice、置信区间和配对检验结论。",
          "componentId": "ci-results"
        }
      ],
      "scenes": [
        {
          "id": "ci-data",
          "title": "用少量真实标注训练下游分割",
          "goal": "理解 25% 真实数据与四倍生成图像的实验组合。",
          "summary": "训练集来自 61 张 NSCLC WSI；论文比较 25% 标注、加入生成数据和全量标注。",
          "interaction": "选择 25%/10% 标注预算和 0–8 个生成折叠，观察数据托盘与反馈。",
          "next": "这些数据组合最终产生了四个 Dice 比较。",
          "notes": "来源：第 3 页第 3 节与第 4 页结果。10% 子集 N=286 用于消融；25% 子集 N=716 是主比较。",
          "componentId": "ci-data",
          "moduleId": "m4-data"
        },
        {
          "id": "ci-results",
          "title": "25% 标注加生成数据，Dice 接近全量基线",
          "goal": "正确读取 Dice 均值、置信区间与统计显著性。",
          "summary": "本文增强平均 Dice 79.88%，相对 25% 基线显著提升，与 80.59% 全量上界无显著差异。",
          "interaction": "点选四个模型行，固定指标不变化；右侧同步解释均值、区间或数值矛盾。",
          "next": "增加更多生成数据是否一直有效？",
          "notes": "来源：第 4 页结果与图 2。上界 80.59 [77.35,83.13]；25% 基线 75.42 [71.44,78.64]；本文 79.88 [76.54,82.51]；基线增强正文均值 75.09，但其置信区间上下界与均值矛盾，教程不绘制该 CI。",
          "componentId": "ci-results",
          "moduleId": "m4-results"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "05 · 生成收益与专家复查",
      "modules": [
        {
          "kind": "module",
          "id": "m5-ablation",
          "title": "生成折叠饱和",
          "desc": "选择 10% 或 25% 子集，找到论文报告的饱和折叠数。",
          "componentId": "ci-ablation"
        },
        {
          "kind": "module",
          "id": "m5-expert",
          "title": "病理专家定性复查",
          "desc": "选择残留形态差异，定位图 4 中对应的真实与生成对比。",
          "componentId": "ci-expert"
        }
      ],
      "scenes": [
        {
          "id": "ci-ablation",
          "title": "生成折叠何时达到饱和",
          "goal": "找到论文报告的 10% 与 25% 子集饱和点。",
          "summary": "论文报告在 25% 子集四折、10% 子集八折后，继续增加生成图像收益趋缓。",
          "interaction": "选择子集并拖动折叠数，查看图 3 和对应饱和状态。",
          "next": "数字之外，还要检查病理专家能看出哪些异常。",
          "notes": "来源：第 4 页结果和图 3。只表达论文报告的饱和点，不从图中猜测未标出的精确数值。",
          "componentId": "ci-ablation",
          "moduleId": "m5-ablation"
        },
        {
          "id": "ci-expert",
          "title": "真实感提升了，但核形态仍会露出破绽",
          "goal": "识别专家报告的三类残留形态差异。",
          "summary": "专家认为多数形态真实，但仍发现核拥挤、缺少支撑间质和核大小形状异常。",
          "interaction": "选择三类问题之一，放大镜定位到图 4 的对应面板，并显示定性反馈。",
          "next": "最后把这些假设和限制转成可用的方法选择。",
          "notes": "来源：第 4 页结果与图 4。专家结论是定性检查，不是额外报告的 Dice 实验。",
          "componentId": "ci-expert",
          "moduleId": "m5-expert"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "06 · 方法适用边界",
      "modules": [
        {
          "kind": "module",
          "id": "m6-boundary",
          "title": "方法适用条件",
          "desc": "组合掩码、类别数和标注质量，判断哪些场景有论文证据。",
          "componentId": "ci-boundary"
        }
      ],
      "scenes": [
        {
          "id": "ci-boundary",
          "title": "这套生成管线何时才适用",
          "goal": "结合掩码、类别数和标注质量，判断论文证据支持的适用范围。",
          "summary": "方法需要可靠掩码，仅在二类实验中验证，也没有评估不准确标注。",
          "interaction": "切换掩码可用、二类别和标注准确三个条件，得到适用或阻塞反馈。",
          "next": "可回到导读首页继续比较不同方法。",
          "notes": "来源：第 4 页第 4.1 节。作者明确说方法需要分割掩码、并非完全无监督，更多类别和不准确标注仍待研究。",
          "componentId": "ci-boundary",
          "moduleId": "m6-boundary"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.png",
    "ci-gap": "./thumbnails/ci-gap.png",
    "ci-io": "./thumbnails/ci-io.png",
    "ci-qkv": "./thumbnails/ci-qkv.png",
    "ci-guidance": "./thumbnails/ci-guidance.png",
    "ci-adain": "./thumbnails/ci-adain.png",
    "ci-classes": "./thumbnails/ci-classes.png",
    "ci-alternate": "./thumbnails/ci-alternate.png",
    "ci-data": "./thumbnails/ci-data.png",
    "ci-results": "./thumbnails/ci-results.png",
    "ci-ablation": "./thumbnails/ci-ablation.png",
    "ci-expert": "./thumbnails/ci-expert.png",
    "ci-boundary": "./thumbnails/ci-boundary.png"
  }
};
