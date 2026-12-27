import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "thumbnails": {
    "cover": "./thumbnails/cover.png",
    "s02": "./thumbnails/s02.png",
    "s03": "./thumbnails/s03.png",
    "s04": "./thumbnails/s04.png",
    "s05": "./thumbnails/s05.png",
    "s06": "./thumbnails/s06.png",
    "s07": "./thumbnails/s07.png",
    "s08": "./thumbnails/s08.png",
    "s09": "./thumbnails/s09.png",
    "s10": "./thumbnails/s10.png",
    "s11": "./thumbnails/s11.png",
    "s12": "./thumbnails/s12.png",
    "s13": "./thumbnails/s13.png"
  },
  "meta": {
    "titleEn": "RoTA-Bench: Evaluating 3D Spatial Reasoning through Interactive Projection Alignment",
    "titleZh": "影子对上了，就等于看懂了三维吗",
    "venue": "新芽计划 · 周复盘 · 论文导读",
    "authors": "Qingchuan Ma, Yuexiao Ma, Xiang Meng, Yixuan Zou, Tianyu Xie, Wang Chen, Yuhui Zeng, Yuhang Wu, Rongrong Ji, Xiawu Zheng",
    "affiliation": "厦门大学 · NTU s-lab",
    "domain": "3D 空间推理 · 基准设计",
    "coreProblem": "模型能描述一张图，却未必能把二维观察变成一步三维动作。",
    "coreInsight": "影子对上只是必要条件：表面正确，不等于三维理解正确。",
    "keywords": ["投影对齐", "二维捷径", "交互闭环", "对抗样本", "深度先验"]
  },
  "hero": {
    "oldMethod": {
      "title": "照着影子猜",
      "desc": "看一眼，凭感觉拨一下，影子总差一截",
      "componentId": "rota-hero-life"
    },
    "newMethod": {
      "title": "转一步，看一眼",
      "desc": "每一步都判断方向与大小，直到影子对上",
      "componentId": "rota-hero-method"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "问题",
      "modules": [{ "kind": "module", "id": "1.1", "title": "两种问法", "desc": "看图答题与动手转，考的是两种能力。", "componentId": "guide-purpose" }],
      "scenes": [{
        "id": "s02",
        "title": "看得懂图，不等于看得懂三维",
        "goal": "分开「靠二维规律蒙对」和「真的知道朝向」这两件事。",
        "summary": "同一张图，问「哪个更像」可以靠形状与位置的经验答对；问「往哪转、转多少」就必须真的知道物体朝哪边。",
        "interaction": "对照左右两种问法，看同一个画面能问出什么、问不出什么。",
        "next": "那怎么才能问出真本事？让它动手转。",
        "notes": "左边这类题，模型可以靠形状相似、位置常识蒙对，不需要建三维；右边必须给出可执行的动作。RoTA‑Bench 只考右边。",
        "componentId": "guide-purpose",
        "moduleId": "1.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "任务",
      "modules": [{ "kind": "module", "id": "2.1", "title": "转一转，看影子", "desc": "一个物体、一个目标影子、三条规则。", "componentId": "guide-task" }],
      "scenes": [{
        "id": "s03",
        "title": "转一转，看影子对不对得上",
        "goal": "用三句话说清任务规则，并看到人机差距的量级。",
        "summary": "给一个目标影子，模型每次只能转固定一小档，转完再看一眼，直到影子重合九成以上。人类全对，最好的模型 17%。",
        "interaction": "看三步流程：看一眼 → 转一档 → 再看一眼；再对照右侧两条成功率。",
        "next": "影子对上了，是不是就等于东西摆正了？",
        "notes": "规则只有三条：只能转不能挪、每次固定一小档、步数有上限。人类 100%（20 人各做 4 轮），最好的模型 17%，多数不到 10%。",
        "componentId": "guide-task",
        "moduleId": "2.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "发现一",
      "modules": [{ "kind": "module", "id": "3.1", "title": "两个读数会背离", "desc": "影子更像了，东西却更歪了。", "componentId": "guide-shadow-pose" }],
      "scenes": [{
        "id": "s04",
        "title": "影子对上了，东西却是歪的",
        "goal": "理解「二维吻合」与「三维朝向」可以指向相反方向。",
        "summary": "影子是三维物体压平后的结果，压平会丢信息。模型更常选「影子更像、姿态更歪」的动作（19% vs 人类 11%）；人更愿意先退一步（33% vs 24%）。",
        "interaction": "点四个方向中的一个，看两个读数是同向还是反向。",
        "next": "如果只看一张图，能测出这个差别吗？",
        "notes": "这是全篇最反直觉的一页。影子对上只是必要条件；模型偏爱表面得分，人愿意用短期变差换真正摆正。数字取自论文对 211 个状态的统计，四舍五入。",
        "componentId": "guide-shadow-pose",
        "moduleId": "3.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-4",
      "title": "发现二",
      "modules": [{ "kind": "module", "id": "4.1", "title": "必须闭环", "desc": "静态问答只比一张图，不给动作。", "componentId": "rota-static-vs-loop" }],
      "scenes": [{
        "id": "s05",
        "title": "只看一张图，测不出这个能力",
        "goal": "说清为什么静态看图问答不够，必须看一眼、动一下、再看一眼。",
        "summary": "静态问答能答「哪个更像」，却答不出「往哪转、转多少」。能力要在闭环里才显形。",
        "interaction": "拖动影子试着补缺口，看「碰巧对一点」和「知道方向」的区别。",
        "next": "那模型到底是看得少，还是选得错？",
        "notes": "少掉「动一下」这一环，评测就退化成比较题。闭环不是形式，它是能力本身的一部分。",
        "componentId": "rota-static-vs-loop",
        "moduleId": "4.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-5",
      "title": "发现三",
      "modules": [{ "kind": "module", "id": "5.1", "title": "不是看得少", "desc": "看过的表面差不多，方向却接近瞎猜。", "componentId": "rota-direction-sense" }],
      "scenes": [{
        "id": "s06",
        "title": "不是看得少，是选错方向",
        "goal": "排除「探索不足」这个解释，把问题定位到判断上。",
        "summary": "模型看过的表面和人类只差 3.5 个百分点，但方向选对的比例只比瞎猜高 5 个点。",
        "interaction": "点六个方向中的一个，看它把东西转得更正还是更远。",
        "next": "为什么规则要限制成「只能转」？",
        "notes": "数字：看过的表面 79.58% vs 83.07%；方向选对 58.75% vs 83.91%；瞎猜 53.78%。差距不在探索，在把观察翻译成动作。",
        "componentId": "rota-direction-sense",
        "moduleId": "5.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-6",
      "title": "设计",
      "modules": [{ "kind": "module", "id": "6.1", "title": "为什么只能转", "desc": "平移会把大小也改掉，判断就不再唯一。", "componentId": "rota-pure-rotation" }],
      "scenes": [{
        "id": "s07",
        "title": "为什么只许转、不许挪",
        "goal": "理解纯旋转这个限制不是简化，而是让问题可判定。",
        "summary": "往前挪会让影子整体变大，「对上」可能只是因为离灯近了。只允许转，影子的变化就只能来自朝向。",
        "interaction": "拖动前后把手与转向把手，对比影子的变化方式。",
        "next": "这个设计换来了什么，又牺牲了什么？",
        "notes": "这一步把朝向从平移、抓取、摩擦里剥出来，只留一个纯视觉问题；代价是它不再覆盖真实操作。",
        "componentId": "rota-pure-rotation",
        "moduleId": "6.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-7",
      "title": "边界",
      "modules": [{ "kind": "module", "id": "7.1", "title": "能测与不能测", "desc": "它测的是翻译能力，不是操作能力。", "componentId": "rota-boundary" }],
      "scenes": [{
        "id": "s08",
        "title": "它能测什么，不能测什么",
        "goal": "明确能力边界，避免把结论说过头。",
        "summary": "能测纯旋转下的朝向判断与逐步纠错；不测平移、抓取、连续动作与真实接触。",
        "interaction": "对照三栏：能测、不测、留下什么。",
        "next": "回到我这周做的事：它和这道题有多像？",
        "notes": "边界要主动说，评委常问。最后一条「更明确的训练信号」是推论，不是论文结论。",
        "componentId": "rota-boundary",
        "moduleId": "7.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-8",
      "title": "本周实验",
      "modules": [{ "kind": "module", "id": "8.1", "title": "两条路线", "desc": "框内平均深度 vs 越靠下越近。", "componentId": "guide-routes" }],
      "scenes": [{
        "id": "s09",
        "title": "两条路线，同一个陷阱",
        "goal": "讲清本周实验的两条路线，以及它们为什么在普通样本上一致。",
        "summary": "路线 A 用框内平均深度，路线 B 用上下位置。普通样本上两条路永远一致，一致很容易被误当成「方法有效」。",
        "interaction": "对照两条流水线，看它们从哪里出发、在哪里汇合。",
        "next": "那要怎样才能把它们分开？",
        "notes": "普通照片里，位置和深度高度相关，所以两条路看起来总是同向。一致只说明这批样本分不开它们。",
        "componentId": "guide-routes",
        "moduleId": "8.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-9",
      "title": "本周实验",
      "modules": [{ "kind": "module", "id": "9.1", "title": "对抗样本与尺子", "desc": "把两条路分开，还要防着一把歪尺子。", "componentId": "guide-adversarial" }],
      "scenes": [{
        "id": "s10",
        "title": "造一个让两条路打架的样本",
        "goal": "说明对抗样本的作用，并解释为什么模型输出不能当真值。",
        "summary": "把远处物体放下方、近处物体放上方，路线 B 必错；路线 A 若跟着错，说明它也在用位置规律。Depth‑Anything 同样可能学到二维规律。",
        "interaction": "对照左右两块：左边是能分开两条路的样本，右边是可能歪掉的尺子。",
        "next": "把这套逻辑和论文并排放，会看到什么？",
        "notes": "两个提醒：一致不等于正确；模型输出不等于真值。这两条正好是 RoTA‑Bench 设计背后的同一件事。",
        "componentId": "guide-adversarial",
        "moduleId": "9.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-10",
      "title": "对照",
      "modules": [{ "kind": "module", "id": "10.1", "title": "并排看", "desc": "五组对应关系，同一句话的两种说法。", "componentId": "guide-map" }],
      "scenes": [{
        "id": "s11",
        "title": "两张表，同一个结构",
        "goal": "把论文的说法与本周实验逐条对上。",
        "summary": "影子重合对应两条路线同向，姿态摆正对应真的知道远近；模型挑表面、人肯先退一步在两边都有对应。",
        "interaction": "逐行对照三列：论文怎么说、我怎么做、共同的结论。",
        "next": "落回自己身上：有哪些地方要改？",
        "notes": "不要逐行念，挑第 3 行和第 5 行讲就够：二维捷径长得一样；表面正确不等于三维理解。",
        "componentId": "guide-map",
        "moduleId": "10.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-11",
      "title": "思考",
      "modules": [{ "kind": "module", "id": "11.1", "title": "四条结论", "desc": "从这次实验里能带走的判断。", "componentId": "guide-think" }],
      "scenes": [{
        "id": "s12",
        "title": "我的四条结论与下一步",
        "goal": "说清现有不足，并给出可执行的下一步。",
        "summary": "一致不是证据；对抗样本要成体系；预训练输出不能当真值；静态单图评测有缺陷。下一步四件事：建对抗集、报分歧子集、加独立证据、评测带动作。",
        "interaction": "按卡片顺序讲，每张一句结论加一句理由。",
        "next": "评委可能会从哪儿问？",
        "notes": "这四条都能对应到具体的不足，不要泛泛而谈。下一步四条要说得具体，比如「控制变量：只改位置、只改深度」。",
        "componentId": "guide-think",
        "moduleId": "11.1"
      }]
    },
    {
      "kind": "chapter",
      "id": "chap-12",
      "title": "备答",
      "modules": [{ "kind": "module", "id": "12.1", "title": "六个问题", "desc": "每题两三句话的口述版。", "componentId": "guide-qa" }],
      "scenes": [{
        "id": "s13",
        "title": "可能被追问的六个问题",
        "goal": "准备现场口述答案。",
        "summary": "测什么、为什么不让挪、17% 公不公平、和实验什么关系、怎么证明不是捷径、模型能不能当真值。",
        "interaction": "按 Q1–Q6 顺序过一遍，每题控制在三句话内。",
        "next": "",
        "notes": "被追问细节时，先回到「一致不等于正确」，再补一条具体做法。",
        "componentId": "guide-qa",
        "moduleId": "12.1"
      }]
    }
  ]
};
