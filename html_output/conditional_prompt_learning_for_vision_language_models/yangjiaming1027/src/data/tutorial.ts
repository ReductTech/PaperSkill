import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Conditional Prompt Learning for Vision-Language Models",
    "titleZh": "CoCoOp：让提示随图像而变",
    "venue": "CVPR 2022 · arXiv v2",
    "authors": "Kaiyang Zhou · Jingkang Yang · Chen Change Loy · Ziwei Liu",
    "affiliation": "S-Lab · Nanyang Technological University",
    "domain": "视觉语言模型 · 提示学习 · 泛化",
    "coreProblem": "提示能否既适应训练类别，又保留识别新类别的能力？",
    "coreInsight": "在训练过的类别上更准，换一批新类别时却可能退步。CoCoOp 想解决这个问题：让学好的提示根据当前图像作调整。<br><small>Kaiyang Zhou · Jingkang Yang · Chen Change Loy · Ziwei Liu<br><a href=\"https://arxiv.org/abs/2203.05557\" target=\"_blank\" rel=\"noopener noreferrer\">阅读论文原文 ↗</a></small>",
    "keywords": [
      "CLIP",
      "CoOp → CoCoOp",
      "条件提示",
      "16-shot",
      "Base / New"
    ]
  },
  "hero": {
    "oldMethod": {
      "desc": "CoOp：一组学好的提示，面对所有图像。",
      "componentId": "cocoop-hero-static"
    },
    "newMethod": {
      "desc": "CoCoOp：共享的基础提示，随当前图像调整。",
      "componentId": "cocoop-hero-conditional"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "照片没变，谁能成为答案？",
      "badge": "both",
      "badgeLabel": "从一次识别开始",
      "bridge": "照片里是一朵花。假如相册只给你“鸟”和“汽车”两个标签，你会怎么选？模型也面临这个限制：<strong>它只能在给定的名字里选第一名。</strong>",
      "analogy": {
        "title": "同一朵花，两份候选名单",
        "text": "沿两条线看同一朵花。上面只能从鸟和汽车中选；下面多了“花”，这张示例图的第一名随之改变。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "actionLabel": "试两张花图",
          "inlineGuide": true,
          "title": "同一份名单，能认出两朵花吗？",
          "desc": "两张图画的都是花。把“花”加入候选，看看哪张会改判。匹配分为教学示意。",
          "componentId": "cocoop-discovery"
        }
      ],
      "insight": "<strong>可以提供新名字，不等于一定能认准</strong>。能用文字描述类别的模型，先在大量图文上学过关联，才有了这种使用方式。论文接下来关心：用少量样本调整提示后，面对没有参与这次训练的类别，还能保留这种能力吗？",
      "takeaways": [
        {
          "icon": "①",
          "title": "候选，就是允许选择的答案",
          "desc": "比较范围里没有正确类别时，最高匹配也可能是错误答案。"
        },
        {
          "icon": "②",
          "title": "新名字不等于新训练",
          "desc": "对于已学过图文联系的模型，提供候选名称与更新模型参数是两件事。"
        },
        {
          "icon": "③",
          "title": "留下一个问题",
          "desc": "图像与文字是两种不同的东西，模型怎样判断它们是否相似？"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "图像和一句话，怎样比较？",
      "badge": "inf",
      "badgeLabel": "认识图文匹配",
      "bridge": "CLIP 从大量图文配对中学会建立联系。它把照片和每句候选描述分别编码成向量。<strong>图像向量朝向哪个类别，哪个类别的得分就更高。</strong>",
      "analogy": {
        "title": "一个方向，两个投影",
        "text": "橙色箭头代表图像。它在某个文字方向上的投影越长，余弦得分越高。转到中间时，鸟和花的得分都是 0.50。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "actionLabel": "换图，观察方向",
          "title": "把图文放在一起比较，亲手找到分类边界",
          "desc": "点击「下一步」把图像方向移到鸟与花的分界线上，再转动 1°，观察第一名。你也可以拖动指针寻找这条边界。数值为教学示意，依据论文 §3.1 式 (1)。",
          "componentId": "cocoop-cosine"
        }
      ],
      "insight": "编码器把图像或文字转换成特征向量，让两种输入可以比较。<strong>方向更接近的候选，余弦相似度更高</strong>；预测只要求相对最接近，不要求两个方向完全重合。网页的二维特征不是真实模型输出。",
      "formula": {
        "lead": "图像和文字各自变成特征。给每个候选计算余弦相似度，将得分除以温度 τ，再用 softmax 换算成当前候选集合内的概率。",
        "unicode": "<div>x = f(I)，wᵢ = g(tᵢ)</div><div>p(y=i|I) = exp(cos(x, wᵢ)/τ) / Σⱼ exp(cos(x, wⱼ)/τ)</div>",
        "lines": [
          {
            "label": "图像与文本特征",
            "tex": "\\sym{x}=\\sym{f}(\\sym{I}),\\quad\\sym{wᵢ}=\\sym{g}(\\sym{tᵢ})"
          },
          {
            "label": "候选得分",
            "tex": "\\sym{sⱼ}=\\sym{cos}\\!\\left(\\sym{x},\\sym{wⱼ}\\right)"
          },
          {
            "label": "类别概率",
            "tex": "\\sym{p(y=i|I)}=\\frac{\\sym{exp}(\\sym{sᵢ}/\\sym{τ})}{\\sym{Σⱼ}\\sym{exp}(\\sym{sⱼ}/\\sym{τ})}"
          }
        ],
        "symbols": [
          {
            "sym": "p(y=i|I)",
            "tex": "p(y=i\\mid I)",
            "desc": "给定输入图像 I，模型在当前候选集合内预测为第 i 类的概率。"
          },
          {
            "sym": "x",
            "desc": "图像编码器产生的图像特征。"
          },
          {
            "sym": "f",
            "desc": "预训练图像编码器；本文下游适配时冻结其参数。"
          },
          {
            "sym": "I",
            "desc": "当前输入图像。"
          },
          {
            "sym": "wᵢ",
            "tex": "w_i",
            "desc": "第 i 个候选类别提示经过文本编码器得到的文本特征。"
          },
          {
            "sym": "g",
            "desc": "预训练文本编码器；本文下游适配时冻结其参数。"
          },
          {
            "sym": "tᵢ",
            "tex": "t_i",
            "desc": "包含第 i 个候选类别名称的文本提示。"
          },
          {
            "sym": "exp",
            "tex": "\\exp",
            "desc": "指数函数，把经温度缩放后的分数变为正数。"
          },
          {
            "sym": "cos",
            "tex": "\\cos",
            "desc": "余弦相似度，比较向量方向，数值范围为 −1 到 1。"
          },
          {
            "sym": "τ",
            "tex": "\\tau",
            "desc": "大于 0 的温度，控制归一化概率的集中程度。"
          },
          {
            "sym": "Σⱼ",
            "tex": "\\sum_{j}",
            "desc": "对当前所有候选类别 j 求和，作为归一化分母。"
          },
          {
            "sym": "wⱼ",
            "tex": "w_j",
            "desc": "求和时第 j 个候选类别的文本特征。"
          },
          {
            "sym": "sⱼ",
            "tex": "s_j",
            "desc": "图像特征和第 j 个候选类别文本特征的余弦相似度，范围是 −1 到 1。换算概率时再除以温度 τ。"
          },
          {
            "sym": "sᵢ",
            "tex": "s_i",
            "desc": "图像与目标候选类别 i 的余弦相似度。分子先用温度 τ 缩放这个得分，再计算指数。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "①",
          "title": "名字先成为向量",
          "desc": "类别名称组成提示，文本编码器把提示变成可比较的特征。"
        },
        {
          "icon": "②",
          "title": "方向越近，余弦越高",
          "desc": "温度大于 0 时，softmax 不改变候选的相似度排序；相似度分数与概率仍是不同的量。"
        },
        {
          "icon": "③",
          "title": "分类看相对比较",
          "desc": "不必完全对齐；只要某个候选的相似度超过其他候选，它就能胜出。并列最高时，仅凭这些分数还不能唯一确定类别。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "一句提示里，什么可以学？",
      "badge": "both",
      "badgeLabel": "从文字到可学习提示",
      "bridge": "在“a photo of a flower”中，flower 指定类别，前面的词提供上下文。CoOp 保留类别名，把上下文交给训练调整。<strong>同一个 a 出现两次，后来还会一样吗？</strong>",
      "analogy": {
        "title": "两个 a 从同一点出发",
        "text": "在 a photo of a 中，两个 a 起初使用相同的词嵌入。训练分别调整这两个位置，图中的两条轨迹逐渐分开。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "actionLabel": "追踪两个 a",
          "title": "同一起点，两个 a 会走向哪里？",
          "desc": "先看训练后的两个 a，再回到它们的共同起点，亲手执行一次更新。冻结提示后，换张图检查同一位置的数值。轨迹为教学示意，方法见论文 §3.1。",
          "componentId": "cocoop-static"
        }
      ],
      "insight": "这种学习上下文向量的做法叫 CoOp。它更新的是提示中的连续向量，图像与文本编码器的权重保持冻结。训练结束后，<strong>这组上下文仍对所有测试图像相同</strong>。下一章再给它接入当前图像的信息。",
      "formula": {
        "lead": "本文使用类别共享的 CoOp：所有候选类别复用同一组上下文，只替换类别名称的嵌入。下面省略起止符等编码细节，保留论文提示结构。",
        "unicode": "tᵢ = [v₁, …, v_M, cᵢ]",
        "lines": [
          {
            "tex": "\\sym{tᵢ}=\\bigl[\\sym{v₁},\\,\\ldots,\\,\\sym{v_M},\\,\\sym{cᵢ}\\bigr]"
          }
        ],
        "symbols": [
          {
            "sym": "tᵢ",
            "tex": "t_i",
            "desc": "提供给文本编码器的第 i 个类别提示序列。"
          },
          {
            "sym": "v₁",
            "tex": "v_1",
            "desc": "第一个可学习上下文向量；训练更新它，测试时参数固定。"
          },
          {
            "sym": "v_M",
            "desc": "最后一个基础上下文向量；M 是上下文位置总数，论文主实验 M=4。小写 m 用来指其中某一个位置。"
          },
          {
            "sym": "cᵢ",
            "tex": "c_i",
            "desc": "第 i 个类别名称的词嵌入；各类别名称不同，但上下文共享。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "①",
          "title": "文字本来就要转成向量",
          "desc": "从词语的嵌入开始，把上下文向量设为可学习；这并不是从词典里挑新词。"
        },
        {
          "icon": "②",
          "title": "训练时变，测试时固定",
          "desc": "训练调整上下文；测试只使用学好的向量，不会继续更新它们。"
        },
        {
          "icon": "③",
          "title": "新的问题由此出现",
          "desc": "能否保留学好的基础上下文，又让实际使用的提示参考当前图像？"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "一个偏移，怎样移动四个位置？",
      "badge": "both",
      "badgeLabel": "机制 · 共享偏移",
      "bridge": "CoCoOp 给 CoOp 加了一个小网络。它读入当前图像特征，输出向量 π。<strong>把同一份 π 加到每个上下文位置</strong>，就得到了这张图专用的上下文。",
      "analogy": {
        "title": "一张透明片，四个提示位置",
        "text": "把四个点想成印在同一张透明片上。偏移 π 推动整张片，四个点同步平移，它们之间的距离保持不变。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "4.1",
          "actionLabel": "拖动共享偏移",
          "title": "把一个偏移加到每个位置",
          "desc": "逐步改变偏移的水平方向和竖直方向，观察四个位置怎样移动。也可以拖动一个绿点，检查位置 1 和位置 2 的间距。依据论文 §3.2、图 2。",
          "componentId": "cocoop-offset"
        }
      ],
      "insight": "<strong>同一图像的 π 在所有上下文位置、所有候选类别之间共享</strong>。图像特征 x 已由图像编码器产生；π = hθ(x) 并不是直接对原始像素加偏移。依据：第 4 页 §3.2。",
      "formula": {
        "lead": "对同一张图，每个上下文都加上同一个 π。因此，进入文本编码器之前，两位置的差向量不变。",
        "unicode": "π = hθ(x)<br/>vₘ(x) = vₘ + π<br/>(v₁ + π) − (v₂ + π) = v₁ − v₂",
        "lines": [
          {
            "label": "生成图像偏移",
            "tex": "\\sym{π}=\\sym{hθ}(\\sym{x})"
          },
          {
            "label": "调整上下文",
            "tex": "\\sym{vₘ(x)}=\\sym{vₘ}+\\sym{π}"
          },
          {
            "label": "比较两个位置",
            "tex": "(\\sym{v₁}+\\sym{π})-(\\sym{v₂}+\\sym{π})=\\sym{v₁}-\\sym{v₂}"
          }
        ],
        "symbols": [
          {
            "sym": "π",
            "tex": "\\pi",
            "desc": "Meta-Net 根据当前图像特征生成的共享偏移，维度与文本词嵌入相同。"
          },
          {
            "sym": "hθ",
            "tex": "h_{\\theta}",
            "desc": "参数为 θ 的 Meta-Net；接收图像特征并输出一个偏移向量。"
          },
          {
            "sym": "x",
            "desc": "冻结图像编码器输出的图像特征，而非原始像素。"
          },
          {
            "sym": "vₘ",
            "tex": "v_m",
            "desc": "第 m 个基础上下文向量，m 是位置编号；共有 M 个位置，论文主实验 M=4。"
          },
          {
            "sym": "vₘ(x)",
            "tex": "v_m(x)",
            "desc": "图像特征 x 对应的第 m 个条件上下文，等于基础向量 vₘ 加上共享偏移 π。括号中的 x 表示它依赖当前图像；不是把 vₘ 乘以 x。"
          },
          {
            "sym": "v₁",
            "tex": "v_1",
            "desc": "第一个基础上下文向量。"
          },
          {
            "sym": "v₂",
            "tex": "v_2",
            "desc": "第二个基础上下文向量。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "↗",
          "title": "一图一个偏移",
          "desc": "同一个 π 加给所有上下文位置，而不是生成 M 个独立偏移。"
        },
        {
          "icon": "＋",
          "title": "原上下文仍然保留",
          "desc": "条件上下文是 vₘ + π；不同位置仍有各自的基础向量 vₘ。"
        },
        {
          "icon": "⌁",
          "title": "加法直觉有边界",
          "desc": "输入端差向量不变，不代表经过非线性文本编码器后仍保持这种关系。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "换一张图，哪组提示会动？",
      "badge": "inf",
      "badgeLabel": "推理 · 同图对照",
      "bridge": "让 CoOp 和 CoCoOp 看到相同的候选名字，再把鸟图换成花图。<strong>盯住同一个上下文位置</strong>，就能分清基础向量和图像偏移各起什么作用。",
      "analogy": {
        "title": "一卷样本，两行提示",
        "text": "每一列是一张图，四根短柱各代表一个上下文位置的同一维分量。沿胶片看，CoOp 每列相同，CoCoOp 随图变化。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "5.1",
          "actionLabel": "换图并比较数值",
          "inlineGuide": true,
          "title": "换图后，同一位置怎样变化？",
          "desc": "点击「下一步」从鸟图换到花图，先比较同一位置，再去位置 3 核对花图的偏移。数值为二维示意。",
          "componentId": "cocoop-change-image"
        }
      ],
      "insight": "<strong>偏移跟图像走，类别名称跟候选类别走</strong>。对同一图像，所有类别共用 v + π；但 cᵢ 不同，所以完整提示与最终文本特征一般不同。训练好的 v 与 θ 不随本次切换而更新。",
      "formula": {
        "lead": "先把当前图像的共享偏移加到每个上下文，再接上候选类别的名称。文本编码器处理这条完整提示。",
        "unicode": "tᵢ(x) = [v₁ + π, …, v_M + π, cᵢ]<br/>wᵢ(x) = g(tᵢ(x))",
        "lines": [
          {
            "label": "拼接提示",
            "tex": "\\sym{tᵢ(x)}={\\bigl[\\sym{v₁}+\\sym{π},\\ldots,\\sym{v_M}+\\sym{π},\\sym{cᵢ}\\bigr]}"
          },
          {
            "label": "编码提示",
            "tex": "\\sym{wᵢ(x)}=\\sym{g}\\!\\left(\\sym{tᵢ(x)}\\right)"
          }
        ],
        "symbols": [
          {
            "sym": "tᵢ(x)",
            "tex": "t_i(x)",
            "desc": "针对当前图像特征 x 与候选类别 i 构造的完整文本提示。"
          },
          {
            "sym": "wᵢ(x)",
            "tex": "w_i(x)",
            "desc": "文本编码器输出的类别文本特征；它也依赖当前图像。"
          },
          {
            "sym": "v₁",
            "tex": "v_1",
            "desc": "第一个基础上下文向量。"
          },
          {
            "sym": "v_M",
            "desc": "最后一个基础上下文向量；M 是上下文位置总数，论文主实验 M=4。小写 m 用来指其中某一个位置。"
          },
          {
            "sym": "π",
            "tex": "\\pi",
            "desc": "由当前图像特征产生，且对该图像的所有候选类别共享。"
          },
          {
            "sym": "cᵢ",
            "tex": "c_i",
            "desc": "候选类别 i 的名称词嵌入；类别名称可能占用多个 token。"
          },
          {
            "sym": "g",
            "desc": "冻结参数的 CLIP 文本编码器。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "▧",
          "title": "换图：重新计算条件",
          "desc": "图像特征、π 与条件文本特征可以变化；已训练参数保持固定。"
        },
        {
          "icon": "名",
          "title": "换类：替换类别名称",
          "desc": "同一图像的 π 和条件上下文不变，但 cᵢ 与完整文本提示改变。"
        },
        {
          "icon": "≠",
          "title": "共享不等于同一输出",
          "desc": "共享偏移和上下文，不代表各类别的最终文本特征相同。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "没见过新类样本，怎样测试？",
      "badge": "inf",
      "badgeLabel": "推理 · 新类名称",
      "bridge": "下游训练没有用过海鸥和玫瑰的图像，测试时仍可以给出这两个名字。<strong>同一张图产生一套条件上下文</strong>，分别接上不同名字，就有了可以逐一比较的文本提示。",
      "analogy": {
        "title": "同一组上下文，接上不同名字",
        "text": "固定一张图像，每行开头的四个位置完全相同。右端分别接上麻雀、海鸥，便得到两条不同的候选提示。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "6.1",
          "actionLabel": "选择测试候选",
          "title": "给出候选名称，走完一次测试",
          "desc": "固定同一张鸟图，依次用新类、训练类和合并名单做预测。留意海鸥的相似度和概率，哪一个会随名单改变？",
          "componentId": "cocoop-candidates"
        }
      ],
      "insight": "<strong>“新类”指没有参与下游提示学习的类别</strong>，测试时仍提供类别名称。表 1 分开评估 Base 与 New；表 4 将它们放进同一个候选集合。候选范围不同，准确率也需要按各自的测试条件解读。",
      "formula": {
        "lead": "测试时，在给定候选集合 C 内，选择与图像最相似的条件文本特征。这个步骤只需要前向计算，不更新参数。",
        "unicode": "预测类别 = argmaxᵢ∈C cos(x, g(tᵢ(x)))",
        "lines": [
          {
            "label": "预测类别",
            "tex": "\\sym{ŷ}=\\mathop{\\sym{argmax}}\\limits_{i\\in\\sym{C}}\\sym{cos}\\!\\left(\\sym{x},\\,\\sym{g}(\\sym{tᵢ(x)})\\right)"
          }
        ],
        "symbols": [
          {
            "sym": "ŷ",
            "tex": "\\hat{y}",
            "desc": "模型选出的类别编号。帽子表示这个值来自预测，y 则通常用于表示真实标签。"
          },
          {
            "sym": "C",
            "desc": "本次测试允许预测的候选类别集合。"
          },
          {
            "sym": "argmax",
            "tex": "\\operatorname{arg\\,max}",
            "desc": "返回使后面相似度最大的候选类别编号。"
          },
          {
            "sym": "cos",
            "tex": "\\cos",
            "desc": "图像特征与文本特征的余弦相似度。"
          },
          {
            "sym": "x",
            "desc": "测试图像经冻结图像编码器得到的特征。"
          },
          {
            "sym": "g",
            "desc": "冻结文本编码器。"
          },
          {
            "sym": "tᵢ(x)",
            "tex": "t_i(x)",
            "desc": "由当前图像的条件上下文与候选类别 i 名称构成的提示。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "",
          "title": "新类测试仍需要名称",
          "desc": "没有 New 类的下游训练图，不代表不知道 New 类的候选名称。"
        },
        {
          "icon": "",
          "title": "候选集合决定竞争范围",
          "desc": "分别测试与混合测试是不同协议；联合准确率不是 Base、New 准确率的简单平均。"
        },
        {
          "icon": "",
          "title": "新类是相对下游训练而言",
          "desc": "论文没有保证这些概念从未出现在 CLIP 的大规模预训练数据中。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "编码器冻结，提示还能学吗？",
      "badge": "both",
      "badgeLabel": "训练与推理 · 梯度",
      "bridge": "训练时，模型用预测与真实标签计算损失。为了调整提示，它要把损失的梯度传回来。<strong>冻结编码器的权重，梯度还能穿过它吗？</strong>",
      "analogy": {
        "title": "梯度沿原路返回",
        "text": "文本编码器参与求导，权重保持固定。梯度可以经过它传到上下文，再沿条件分支传给 Meta-Net。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "7.1",
          "actionLabel": "跟随梯度回传",
          "title": "跟随一次训练，再切换到推理",
          "desc": "逐步计算预测、对照真实标签、追踪梯度，看看一次训练更新了谁。再切到推理，用同一张图对照这条路线。依据论文 §3.1–3.2。",
          "componentId": "cocoop-training"
        }
      ],
      "insight": "冻结的是 CLIP 权重，而非其输入到输出的可微关系。<strong>损失梯度可经过冻结的文本编码器</strong>，回传到上下文 v 与 Meta-Net 参数 θ；原始 CoCoOp 在推理时不做梯度更新。",
      "formula": {
        "lead": "交叉熵把真实类别的预测概率变成一个要减小的损失：真实类概率越高，−log 概率越小。优化器根据梯度调整上下文和 Meta-Net 参数，朝减小损失的方向学习。",
        "unicode": "L = −log p(y_true | I)<br/>更新参数：{v₁, …, v_M, θ}",
        "lines": [
          {
            "label": "训练损失",
            "tex": "\\sym{L}=\\sym{−log}\\,\\sym{p}\\!\\left(\\sym{y_true}\\mid\\sym{I}\\right)"
          },
          {
            "label": "可更新参数",
            "tex": "\\left\\{\\sym{v₁},\\,\\ldots,\\,\\sym{v_M},\\,\\sym{θ}\\right\\}"
          }
        ],
        "symbols": [
          {
            "sym": "L",
            "desc": "分类交叉熵损失；鼓励模型提高真实类别的预测概率。"
          },
          {
            "sym": "−log",
            "tex": "-\\log",
            "desc": "先取自然对数，再加负号：真实类别的概率越接近 1，损失越接近 0；概率越小，损失越大。例如概率 0.5 对应损失约 0.693。"
          },
          {
            "sym": "p",
            "desc": "由图文相似度经 softmax 得到的类别概率。"
          },
          {
            "sym": "y_true",
            "tex": "y_{\\mathrm{true}}",
            "desc": "训练图像的真实 Base 类别标签。"
          },
          {
            "sym": "I",
            "desc": "训练输入图像。"
          },
          {
            "sym": "v₁",
            "tex": "v_1",
            "desc": "第一个可学习共享上下文向量。"
          },
          {
            "sym": "v_M",
            "desc": "最后一个基础上下文向量；M 是上下文位置总数，论文主实验 M=4。小写 m 用来指其中某一个位置。"
          },
          {
            "sym": "θ",
            "tex": "\\theta",
            "desc": "Meta-Net 的可训练网络参数。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "锁",
          "title": "冻结权重不阻断输入梯度",
          "desc": "文本编码器不更新自己的参数，但仍把梯度传回输入提示。"
        },
        {
          "icon": "改",
          "title": "只更新两类参数",
          "desc": "共享上下文 v 与 Meta-Net 参数 θ 学习；CLIP 图像和文本编码器保持固定。"
        },
        {
          "icon": "→",
          "title": "推理只做前向计算",
          "desc": "换图像可以改变 π，但这不是测试时训练，也不需要新类标注来更新参数。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "一份图像特征，为何用两次？",
      "badge": "both",
      "badgeLabel": "完整网络",
      "bridge": "把前面几章拼回完整模型。一张图只经过一次图像编码器。<strong>同一份特征 x</strong> 先帮模型为这张图生成提示，随后又参与最后的图文匹配。",
      "analogy": {
        "title": "从 x 出发的两条路线",
        "text": "上支路生成偏移，影响候选文本的特征。下支路留下原来的 x，等候选文本编码完再比较。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "8.1",
          "actionLabel": "追踪图像特征",
          "inlineGuide": true,
          "title": "沿着两条路线，看一次识别",
          "desc": "跟着「下一步」走过同一张网络图，追踪图像特征怎样生成提示，又在哪里参与匹配。也可以直接点节点看公式。",
          "componentId": "cocoop-architecture"
        }
      ],
      "insight": "Meta-Net 用图像特征生成一个共享偏移；<strong>同一个图像特征还直接参与最后的相似度比较</strong>。它输出的是向量，不是文字描述；测试时只做前向计算，不需要额外的训练循环。出处：p.4 §3.2。",
      "formula": {
        "lead": "“维度”就是一个向量有多少个数字。两次 Linear（线性变换）之间接 ReLU 激活函数；中间向量的长度缩到输入的 1/16，最后输出与一个上下文向量同样长的偏移。",
        "unicode": "hθ: ℝ<sup>dᵥ</sup> → ℝ<sup>dᵥ/16</sup> → ℝ<sup>dₜ</sup>；π = hθ(x)",
        "lines": [
          {
            "label": "Meta-Net 的维度变化",
            "tex": "\\sym{hθ}\\colon\\sym{ℝ}^{\\sym{dᵥ}}\\to\\sym{ℝ}^{\\sym{dᵥ/16}}\\to\\sym{ℝ}^{\\sym{dₜ}}"
          },
          {
            "label": "输出偏移",
            "tex": "\\sym{π}=\\sym{hθ}(\\sym{x})"
          }
        ],
        "symbols": [
          {
            "sym": "x",
            "desc": "冻结图像编码器输出的当前图像特征，不是原始像素。"
          },
          {
            "sym": "hθ",
            "tex": "h_{\\theta}",
            "desc": "由 Linear–ReLU–Linear 构成的 Meta-Net，θ 是其可学习参数。"
          },
          {
            "sym": "dᵥ",
            "tex": "d_v",
            "desc": "图像特征的维度；隐藏层宽度为 dᵥ/16。"
          },
          {
            "sym": "dᵥ/16",
            "tex": "d_v/16",
            "desc": "Meta-Net 隐藏层的维度是输入维度的十六分之一，由线性变换得到。例如输入维度为 512 时，这层输出 32 个数；下一层再映射到文本上下文维度 dₜ。"
          },
          {
            "sym": "dₜ",
            "tex": "d_t",
            "desc": "一个文本上下文向量的维度，也是 π 的输出维度。"
          },
          {
            "sym": "π",
            "tex": "\\pi",
            "desc": "一张图像的共享偏移，加到所有上下文位置，并在候选类别间共享。"
          },
          {
            "sym": "ℝ",
            "tex": "\\mathbb{R}",
            "desc": "ℝ 表示实数的集合；带上标时表示相应维度的向量空间。例如上标 dᵥ 表示这里的每个向量包含 dᵥ 个实数。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🧭",
          "title": "一个特征，两条路线",
          "desc": "x 既用于生成偏移，也与最终文本特征比较相似度。"
        },
        {
          "icon": "🧩",
          "title": "小网络输出一个向量",
          "desc": "Meta-Net 的隐藏层宽度为输入维度的 1/16；最后输出一个共享偏移 π。"
        },
        {
          "icon": "🔒",
          "title": "结构相同，更新不同",
          "desc": "训练时只更新上下文和 Meta-Net；测试时仍生成偏移，但不更新参数。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "参数很少，计算一定少吗？",
      "badge": "both",
      "badgeLabel": "代价与消融",
      "bridge": "训练一个小网络只需增加少量参数，运行模型要付出的计算是另一回事。<strong>如果提示跟着图像变，上一张图算好的文本特征还能复用吗？</strong>",
      "analogy": {
        "title": "把每条待编码的提示画成一格",
        "text": "三张图都要和四个类别比较。左边三张图共用一排文本特征，右边每张图都要编码自己那一排提示。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "9.1",
          "actionLabel": "改变图像数与类别数",
          "title": "数一数不同的文本提示序列",
          "desc": "改变一批图像数 B 与候选类别数 K，比较 CoOp 的 K 条和 CoCoOp 的 B×K 条序列。先观察计数，再解释为什么参数少仍可能开销大。结构推导依据：p.8 §5；训练设置见 p.5。",
          "componentId": "cocoop-compute"
        },
        {
          "kind": "module",
          "id": "9.2",
          "title": "只是参数更多，所以表现更好吗？",
          "desc": "选择一组模型，同时比较可训练参数量和新类准确率。打开论文表 5 可核对 ImageNet 的训练类、新类与调和平均成绩。",
          "componentId": "cocoop-ablation"
        }
      ],
      "insight": "提示随图像变化后，<strong>文本特征也需要按图像重新计算</strong>。表 5 显示，更长的静态提示未达到 CoCoOp 的新类表现；这个对照只能说明当前设置，不能推广到所有更大的模型。出处：p.8 表 5、§5。",
      "formula": {
        "lead": "固定模型参数，数一批图像在当前候选集合中需要处理的不同文本提示。这个结构计数不等于串行调用次数，也不等于耗时倍数。",
        "unicode": "CoOp：N_text = K；CoCoOp：N_text = B × K",
        "lines": [
          {
            "label": "CoOp",
            "tex": "\\sym{N_text}=\\sym{K}"
          },
          {
            "label": "CoCoOp",
            "tex": "\\sym{N_text}=\\sym{B}\\times\\sym{K}"
          }
        ],
        "symbols": [
          {
            "sym": "N_text",
            "tex": "N_{\\mathrm{text}}",
            "desc": "当前批次中的不同文本提示序列数量，不是模型参数量或毫秒数。"
          },
          {
            "sym": "B",
            "desc": "一批输入图像的数量；每张图的条件提示由自己的特征生成。"
          },
          {
            "sym": "K",
            "desc": "当前分类任务的候选类别数量；对每张图像，每个候选类别对应一条文本提示。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "🧮",
          "title": "数参数，也数计算",
          "desc": "参数量小，不代表文本编码的工作量或激活内存开销小。"
        },
        {
          "icon": "📐",
          "title": "计数不是测速",
          "desc": "K 与 B×K 数的是不同序列；实际时间取决于实现、批处理与硬件。"
        },
        {
          "icon": "🔍",
          "title": "消融限定解释范围",
          "desc": "表 5 不支持把收益简单归因于参数增加，也不证明所有更大的静态模型都无效。"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "平均分变高，代价在哪里？",
      "badge": "inf",
      "badgeLabel": "证据与边界",
      "bridge": "回到论文的出发点：训练类别上的进步，能保留到新类别吗？先用 11 个数据集的平均成绩看趋势，再<strong>拿一个数据集检验这个结论的边界</strong>。",
      "analogy": {
        "title": "从 CoOp 到 CoCoOp",
        "text": "空心点是 CoOp，实心点是 CoCoOp。新类平均提高 8.47 个百分点，训练类平均下降 2.22 个百分点。数据见论文表 1(a)。",
        "componentId": "cocoop-kit"
      },
      "modules": [
        {
          "kind": "module",
          "id": "10.1",
          "actionLabel": "对照平均值与反例",
          "title": "平均改善，是否每个数据集都成立？",
          "desc": "先比较 11 个数据集的平均成绩，再切到 Aircraft，分别查看 Base（训练类别）、New（新类别）与综合分数 H，解释新类改善为何不保证 H 改善。出处：p.5 表 1、p.6 §4.1。",
          "componentId": "cocoop-results"
        },
        {
          "kind": "module",
          "id": "10.2",
          "title": "同样叫泛化，试卷可能完全不同",
          "desc": "分别检查跨数据集迁移、ImageNet 域偏移、Base+New 联合候选和 DOSCO 上下文域变化。切换实验时，先阅读训练与测试安排，再比较结果。出处：p.7 表 2–3、p.8 表 4、p.9 附录 A 表 6。",
          "componentId": "cocoop-protocols"
        }
      ],
      "insight": "在论文测试的 11 个数据集中，<strong>CoCoOp 的 New 准确率都高于 CoOp，但只有 4 个高于 CLIP</strong>；在 Aircraft 上，CoCoOp 的 H 低于 CoOp。泛化改善需要结合实验条件理解，不能保证对任意类别和域都成立。出处：表 1、表 6。",
      "formula": {
        "lead": "调和平均让我们同时看 Base 和 New。表 1(a) 先分别对各数据集的 Base、New 准确率取平均，再计算 H。因此，这里的 H 既不是各数据集 H 的算术平均，也不是联合候选集合上的准确率。",
        "unicode": "H = 2 × Base × New / (Base + New)<br/>2 × 80.47 × 71.69 / (80.47 + 71.69) ≈ 75.83%",
        "lines": [
          {
            "label": "调和平均",
            "tex": "\\sym{H}=\\frac{2\\,\\sym{Base}\\,\\sym{New}}{\\sym{Base}+\\sym{New}}"
          },
          {
            "label": "代入平均准确率",
            "tex": "\\frac{2\\times80.47\\times71.69}{80.47+71.69}\\approx75.83\\%"
          }
        ],
        "symbols": [
          {
            "sym": "Base",
            "tex": "\\mathrm{Base}",
            "desc": "参与下游适配的类别上的测试准确率。这里用百分数数值，例如 80.47。"
          },
          {
            "sym": "New",
            "tex": "\\mathrm{New}",
            "desc": "没有参与下游适配的类别上的测试准确率；测试时有类别名字。"
          },
          {
            "sym": "H",
            "desc": "Base 与 New 的调和平均，与输入准确率一样用百分比表示。"
          }
        ]
      },
      "takeaways": [
        {
          "icon": "⚖️",
          "title": "收益伴随取舍",
          "desc": "相较 CoOp，平均新类准确率提高，但训练类别准确率和部分数据集的 H 会下降。"
        },
        {
          "icon": "🗂️",
          "title": "先认协议，再读分数",
          "desc": "分别测试、联合候选池、跨数据集与域泛化回答不同问题，不能直接混算。"
        },
        {
          "icon": "📝",
          "title": "保留反例，讲准贡献",
          "desc": "CoCoOp 改善了静态提示的新类泛化表现，但并未在所有数据集和指标上超过 CLIP 或 CoOp。"
        }
      ]
    }
  ],
  "bilibili": [
    {
      "bvid": "BV1Zw411T7fZ",
      "illustration": "code",
      "title": "CLIP和CoOp工作的简单Pytorch复现和理解",
      "reason": "跟着代码看 CLIP 怎样比较图文，以及 CoOp 怎样训练上下文向量。",
      "views": "约1.3万播放（检索缓存）"
    },
    {
      "bvid": "BV1SL4y1s7LQ",
      "illustration": "alignment",
      "title": "CLIP 论文逐段精读【论文精读】",
      "reason": "回到 CLIP 原论文，梳理图文对齐与零样本分类。",
      "views": "约38.6万播放（检索缓存）"
    }
  ]
};
