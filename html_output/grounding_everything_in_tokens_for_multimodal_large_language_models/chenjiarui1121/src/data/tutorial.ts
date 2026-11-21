import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  },
  "meta": {
    "titleEn": "Grounding Everything in Tokens for Multimodal Large Language Models",
    "titleZh": "GETok：用一套格子词，让多模态大模型准确指出图中位置",
    "venue": "arXiv 2512.10554 · CVPR 2026",
    "authors": "Xiangxuan Ren, Zhongdao Wang, Liping Hou, Pin Tang, Guoqing Wang, Chao Ma",
    "affiliation": "上海交通大学 · 华为中央研究院",
    "domain": "多模态大模型 · 视觉定位与分割",
    "coreProblem": "多模态大模型只能一个词一个词地写，用文字或一维编号写位置，词多、还丢了上下左右的关系。",
    "coreInsight": "在词表里加入 32 × 32 个格子词和 10 个偏移词：先用格子词粗定位，再用偏移词挪准或删掉，不改模型结构。",
    "keywords": [
      "网格词",
      "偏移词",
      "统一定位表示",
      "自我修正",
      "GRPO 强化学习",
      "指代分割"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "原来：用文字写坐标",
      "desc": "一串数字一位一位地写，写错一位，点就飞到别处。",
      "componentId": "cover-compare"
    },
    "newMethod": {
      "title": "GETok：先落子，再挪半格",
      "desc": "用格子词说出位置，再用偏移词挪准、删掉落错的点。",
      "componentId": "cover-compare"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "提出问题",
      "modules": [
        {
          "kind": "module",
          "id": "m1",
          "title": "大模型要说出位置，得先决定用什么词来写",
          "desc": "切换四种写法",
          "componentId": "g01-ways"
        },
        {
          "kind": "module",
          "id": "m2",
          "title": "用文字写坐标，写错几位和差多远对不上",
          "desc": "拖动或点选预测值，比较错位数和真实距离",
          "componentId": "g02-digits"
        }
      ],
      "scenes": [
        {
          "id": "g01-ways",
          "title": "大模型要说出位置，得先决定用什么词来写",
          "goal": "同一个方框，有四种写法：文字坐标、图块编号、一维分格词、二维网格词，所需的词数从约 13 个到 2 个不等。",
          "summary": "四种位置写法对比，网格词最短",
          "interaction": "切换四种写法",
          "next": "文字坐标最常见，它的毛病出在哪？",
          "notes": "依据：§1 第 2 段与图 2：(a) 文字坐标（如 Qwen2.5-VL）词元长约 13；(b) 基于图块（如 ClawMachine）约 9；(c) 一维分格词（如 Pix2Seq）为 4；(d) 本文网格词为 2。图块方法的问题：图块大小由视觉编码器固定，纹理与几何纠缠，易混淆纹理相似但位置不同的物体。分格词的问题：一维索引的微小变化不能反映二维拓扑的平滑变化。",
          "componentId": "g01-ways",
          "moduleId": "m1",
          "thumbnail": "./thumbnails/g01-ways.jpg"
        },
        {
          "id": "g02-digits",
          "title": "用文字写坐标，写错几位和差多远对不上",
          "goal": "坐标按数字一位一位写、一位一位地算错：把 199 写成 200 三位全错，写成 999 却只错一位。",
          "summary": "文字坐标的训练误差与真实距离不一致",
          "interaction": "拖动或点选预测值，比较错位数和真实距离",
          "next": "那就换一种自带位置的词：网格词。",
          "notes": "依据：图 2(a)：真值 x1 = 199，x2 = 200，x3 = 999，交叉熵损失 L(x3−x1) < L(x2−x1)，而距离相反。§1：文字方法难以保持空间拓扑，带来语法开销和分词偏差。\n页面按“逐位比较”演示这一现象，实际损失取决于分词方式。",
          "componentId": "g02-digits",
          "moduleId": "m2",
          "thumbnail": "./thumbnails/g02-digits.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "解决：网格词",
      "modules": [
        {
          "kind": "module",
          "id": "m3",
          "title": "把图切成方格，每个格子一个专用的词",
          "desc": "点图上的格子，看它的格子词和邻居",
          "componentId": "g03-grid"
        },
        {
          "kind": "module",
          "id": "m4",
          "title": "点、方框、折线、轮廓，都用同一套格子词写",
          "desc": "切换四种格式，看输出的词和图上的效果",
          "componentId": "g04-formats"
        },
        {
          "kind": "module",
          "id": "m5",
          "title": "把轮廓换成格子词：按重合度贪心地挑格子",
          "desc": "一步步点“试下一块”",
          "componentId": "g05-greedy"
        }
      ],
      "scenes": [
        {
          "id": "g03-grid",
          "title": "把图切成方格，每个格子一个专用的词",
          "goal": "GETok 在词表里加入 n × n 个格子词 <grid 行,列>，每个词对应图上的一个格子，词本身就带着二维位置。",
          "summary": "网格词把位置变成词表里的词",
          "interaction": "点图上的格子，看它的格子词和邻居",
          "next": "有了格子词，各种定位任务都能用它来写。",
          "notes": "依据：§3.1：T_grid = {<grid i,j> | i, j ∈ {0,…,n−1}}；§4.1：grid size 32；§1：不修改自回归结构，只扩充词表。页面为可读性画成 16 × 16。",
          "componentId": "g03-grid",
          "moduleId": "m3",
          "thumbnail": "./thumbnails/g03-grid.jpg"
        },
        {
          "id": "g04-formats",
          "title": "点、方框、折线、轮廓，都用同一套格子词写",
          "goal": "点是一个格子词，方框是左上和右下两个，折线按顺序列出，轮廓是几个关键格子再交给 SAM 画出。",
          "summary": "一套词统一四种定位格式",
          "interaction": "切换四种格式，看输出的词和图上的效果",
          "next": "轮廓是一整块区域，训练数据怎样变成几个格子词？",
          "notes": "依据：图 1(a) 与图 3：<box>…</box>、<pl>…</pl>、<seg>…</seg> 等格式；§3.3.1 与图 7：用 SAM 把预测的框和点转成轮廓；表 1 中 GETok 不训练专门的分割解码器（Mask Dec. ✘）。图中格子位置为示意。",
          "componentId": "g04-formats",
          "moduleId": "m4",
          "thumbnail": "./thumbnails/g04-formats.jpg"
        },
        {
          "id": "g05-greedy",
          "title": "把轮廓换成格子词：按重合度贪心地挑格子",
          "goal": "每个格子点交给 SAM 得到一块候选区域；按和答案的重合度从高到低试，加上后重合度变高才留下。",
          "summary": "贪心算法把分割答案转成最少的格子词",
          "interaction": "一步步点“试下一块”",
          "next": "格子还是太粗，怎样再准一点？",
          "notes": "依据：§3.2.1 与图 5、式 (1)：以 n² 个格点为提示输入 SAM 得到 K 个候选掩码；目标是用最少的格点使并集与真值 IoU ≥ τ；贪心：按 IoU 降序遍历，若加入后 IoU 提高则保留。该转换无需训练。页面用小鸟的几个部件代替 SAM 的候选掩码，重合度在 100 × 100 栅格上计算。",
          "componentId": "g05-greedy",
          "moduleId": "m5",
          "thumbnail": "./thumbnails/g05-greedy.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "解决：偏移词",
      "modules": [
        {
          "kind": "module",
          "id": "m6",
          "title": "格子太粗，就加 10 个偏移词把点挪半格",
          "desc": "点偏移按钮，看红点怎么移动",
          "componentId": "g06-offset"
        },
        {
          "kind": "module",
          "id": "m7",
          "title": "先粗定位、再自我修正：偏的挪回来，错的删掉",
          "desc": "切换第一轮和第二轮",
          "componentId": "g07-refine"
        },
        {
          "kind": "module",
          "id": "m8",
          "title": "偏移词的训练数据：按离边界的远近分四类",
          "desc": "点图上的格子，看它属于哪一类、该配什么词",
          "componentId": "g08-regions"
        }
      ],
      "scenes": [
        {
          "id": "g06-offset",
          "title": "格子太粗，就加 10 个偏移词把点挪半格",
          "goal": "9 个偏移词让点往八个方向挪半格或不动，再加 1 个删除词。1024 + 10 个词就能达到 64 × 64 的精度。",
          "summary": "偏移词用 10 个词换来 4 倍精度",
          "interaction": "点偏移按钮，看红点怎么移动",
          "next": "偏移词不只是更准，还能让模型改正自己的错误。",
          "notes": "依据：§3.1：T_offset = {<OFF δu,δv>} ∪ {<DELETE>}，δu, δv ∈ {−1, 0, 1}；§1：32² 网格加 10 个偏移词达到 64² 有效精度，而不是新增 64² − 32² = 3072 个格子词；§4.1：offset size 64。页面上 <OFF 列,行> 的写法与挪动方向为示意。",
          "componentId": "g06-offset",
          "moduleId": "m6",
          "thumbnail": "./thumbnails/g06-offset.jpg"
        },
        {
          "id": "g07-refine",
          "title": "先粗定位、再自我修正：偏的挪回来，错的删掉",
          "goal": "模型第一轮用格子词给出几个点，第二轮回看自己的答案，用偏移词把偏的点挪准、把落错的点删掉。",
          "summary": "两轮输出：格子词提议，偏移词修正",
          "interaction": "切换第一轮和第二轮",
          "next": "模型怎么学会该往哪挪、该删哪个？",
          "notes": "依据：图 1(b)、图 4、图 7：红点为格子词提议，蓝线为偏移，绿点为修正后的点；§1：<DELETE> 可递归拒绝错误，把一次性预测变成迭代推理。页面中的 7 个点为示例。",
          "componentId": "g07-refine",
          "moduleId": "m7",
          "thumbnail": "./thumbnails/g07-refine.jpg"
        },
        {
          "id": "g08-regions",
          "title": "偏移词的训练数据：按离边界的远近分四类",
          "goal": "物体内部的点不动，边界外侧的点往里挪，远处的点删掉，靠近易混淆物体的难点也删掉。",
          "summary": "四类格点各自对应一个偏移答案",
          "interaction": "点图上的格子，看它属于哪一类、该配什么词",
          "next": "监督训练之后，还可以用强化学习继续提升。",
          "notes": "依据：§3.2.2：Inside → <OFF0,0>；Ring（边界附近的外部点）→ 非零偏移；Far → <DELETE>；Hard-Delete（困难边界情况）→ <DELETE>；采样偏向 Inside 与 Ring；作者称模拟监督优于真实生成。“难删的点”放在虫子旁是本教程的示例，论文未给出具体定义细节（见补充材料）。",
          "componentId": "g08-regions",
          "moduleId": "m8",
          "thumbnail": "./thumbnails/g08-regions.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "解决：强化学习",
      "modules": [
        {
          "kind": "module",
          "id": "m9",
          "title": "强化学习分两步：先奖励选对格子，再奖励改得更好",
          "desc": "切换两个阶段；拖动关键点数量看奖励变化",
          "componentId": "g09-rl"
        }
      ],
      "scenes": [
        {
          "id": "g09-rl",
          "title": "强化学习分两步：先奖励选对格子，再奖励改得更好",
          "goal": "第一步奖励格式、不重复、轮廓、方框和关键点数量；第二步专门奖励修正带来的提升，防止模型干脆不挪。",
          "summary": "两阶段奖励设计",
          "interaction": "切换两个阶段；拖动关键点数量看奖励变化",
          "next": "这些设计的效果如何？",
          "notes": "依据：§3.3 与图 6：从监督训练的冷启动模型开始，两阶段 GRPO；§3.3.1 奖励：格式、不重复、掩码（SAM 生成掩码，分段函数）、方框（IoU 与角点 L1）、语义关键点（命中率与分布，用 1 − e^(−m_p/5) 与 0.02·m_p 平衡点数）；§3.3.2：设计不当会让模型不预测偏移，因此设格式、逐点（−1/0/+1）、方框增益、掩码 IoU 增益奖励；§4.1：第二阶段只训练 200 步。页面曲线把两项相减画出，仅用于说明点数的平衡。",
          "componentId": "g09-rl",
          "moduleId": "m9",
          "thumbnail": "./thumbnails/g09-rl.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "检验：效果",
      "modules": [
        {
          "kind": "module",
          "id": "m10",
          "title": "分割任务上，强化学习版平均 72.7，同类最高",
          "desc": "切换监督训练与强化学习",
          "componentId": "g10-res"
        },
        {
          "kind": "module",
          "id": "m11",
          "title": "严格标准下定位更准：比底座高 1.9",
          "desc": "切换宽松和严格两种判对标准",
          "componentId": "g11-rec"
        },
        {
          "kind": "module",
          "id": "m12",
          "title": "32 × 32 加偏移词，比 64 × 64 更准也更省",
          "desc": "切换四种格子设置",
          "componentId": "g12-resolution"
        },
        {
          "kind": "module",
          "id": "m13",
          "title": "换到自动驾驶，同一套词也能指出路牌和车道",
          "desc": "选择一项驾驶任务",
          "componentId": "g13-drive"
        }
      ],
      "scenes": [
        {
          "id": "g10-res",
          "title": "分割任务上，强化学习版平均 72.7，同类最高",
          "goal": "监督训练版已超过底座模型；强化学习版在推理分割和 RefCOCO 系列上平均最高。偏移词在两种训练下都有贡献。",
          "summary": "RES：SFT 68.2，RL 72.7；偏移词 +1.0 / +1.5",
          "interaction": "切换监督训练与强化学习",
          "next": "框的定位准不准？看指代定位任务。",
          "notes": "依据：表 1：SFT 组 LISA 64.2、Qwen2.5-VL-7B 65.7、GETok-SFT-grid 67.2、GETok-SFT 68.2（ReasonSeg val/test 与 RefCOCO 八个划分共 10 列平均）；RL 组 Seg-Zero 69.8、SAM-R1 70.2、VisionReasoner 70.7、GETok-R1-grid 71.2、GETok-R1 72.7（ReasonSeg val/test、refCOCO/+/g val 共 5 列平均）。§4.2：RL 比 SFT +4.5，偏移词 SFT +1.0、RL +1.5。两组平均所用列不同。",
          "componentId": "g10-res",
          "moduleId": "m10",
          "thumbnail": "./thumbnails/g10-res.jpg"
        },
        {
          "id": "g11-rec",
          "title": "严格标准下定位更准：比底座高 1.9",
          "goal": "按“重合 ≥ 0.5”判对，大家都在 87 分上下；按“重合 ≥ 0.8”判对，GETok 的优势更明显。",
          "summary": "REC：Acc@0.5 +1.6，Acc@0.8 +1.9",
          "interaction": "切换宽松和严格两种判对标准",
          "next": "格子到底该切多细？",
          "notes": "依据：表 2（RefCOCO/+/g 八个划分平均）：Acc@0.5 Shikra 82.9、Ferret 83.9、ClawMachineX 86.8、Qwen2.5-VL-7B 86.6、GETok-SFT-grid 87.8、GETok-SFT 88.2；Acc@0.8 Qwen2.5-VL-7B 70.9、GETok-SFT-grid 71.8、GETok-SFT 72.8。§4.2：RefCOCO 表达较简单，RL 提升空间较小。",
          "componentId": "g11-rec",
          "moduleId": "m11",
          "thumbnail": "./thumbnails/g11-rec.jpg"
        },
        {
          "id": "g12-resolution",
          "title": "32 × 32 加偏移词，比 64 × 64 更准也更省",
          "goal": "16 × 16 太粗，64 × 64 词表太大；32 × 32 加 10 个偏移词，准确率最高，每个轮廓写的词也少。",
          "summary": "格子大小的取舍：32 × 32 + 偏移词最好",
          "interaction": "切换四种格子设置",
          "next": "这套词能不能用到真实场景？",
          "notes": "依据：表 3：16×16 REC 68.9、RES 66.2、每掩码 5.2 词；64×64 71.2/67.1/14.6；32×32 70.9/67.2/8.7；32×32 + offset 72.6/68.2/9.2。§4.3：偏移词只加 10 个词，胜过把分辨率翻倍。新加词数按 n² 计算（偏移版为 1024 + 10）。",
          "componentId": "g12-resolution",
          "moduleId": "m12",
          "thumbnail": "./thumbnails/g12-resolution.jpg"
        },
        {
          "id": "g13-drive",
          "title": "换到自动驾驶，同一套词也能指出路牌和车道",
          "goal": "用格子词指出要问的区域，比在图上画框的提示更准：交通标志颜色识别提高 12.24，车道线召回率提高 0.18。",
          "summary": "驾驶场景：七项任务全部提升",
          "interaction": "选择一项驾驶任务",
          "next": "最后把整条思路串起来。",
          "notes": "依据：§4.4 与表 4：静态障碍物分类 81.69 → 89.64，可见状态 90.60 → 93.49；道路阻塞 86.07 → 87.25，路面 95.46 → 95.68，车流密度 84.31 → 86.39；交通标志颜色 71.43 → 83.67，可见状态 63.27 → 67.35。表 5 车道线：坐标法 0.49/0.47/0.48，GETok 0.52/0.65/0.58。数据为作者的内部驾驶数据集。",
          "componentId": "g13-drive",
          "moduleId": "m13",
          "thumbnail": "./thumbnails/g13-drive.jpg"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "总结",
      "modules": [
        {
          "kind": "module",
          "id": "m14",
          "title": "总结：给大模型一张棋盘，先落子，再挪半格",
          "desc": "点五个步骤查看",
          "componentId": "g14-summary"
        }
      ],
      "scenes": [
        {
          "id": "g14-summary",
          "title": "总结：给大模型一张棋盘，先落子，再挪半格",
          "goal": "从“位置不好写”出发，GETok 用格子词统一各种定位格式，用偏移词做修正，再用两步强化学习提升，各项测试都有提升。",
          "summary": "问题、网格词、偏移词、训练、效果五步",
          "interaction": "点五个步骤查看",
          "next": "",
          "notes": "“棋盘、落子、挪半格”是本教程的比喻。注意事项：轮廓由现成 SAM 生成（图 7(a) 提到与低质量标注的差异）；RL 只在 REC、RES、推理分割上评测（§4.1）；驾驶数据为内部数据（§4.4）。论文没有单独的局限章节，这几点是本教程的归纳。",
          "componentId": "g14-summary",
          "moduleId": "m14",
          "thumbnail": "./thumbnails/g14-summary.jpg"
        }
      ]
    }
  ]
};
