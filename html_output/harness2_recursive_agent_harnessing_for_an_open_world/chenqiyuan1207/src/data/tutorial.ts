import type { TutorialData } from '../types';

export const tutorial: TutorialData = {
  "meta": {
    "titleEn": "Harness²: Recursive Agent Harnessing for an Open World",
    "titleZh": "Harness²：让智能体迭代自己的运行配置",
    "venue": "arXiv · 2026",
    "authors": "Ruiyao Xu, Yanfei Chen, Zhongying CuiZhu, Bhavana Dalvi Mishra, Yifei Ming, Han Yu, Rujun Han, Chen-Yu Lee, Tomas Pfister",
    "affiliation": "Northwestern University、Google Cloud AI Research",
    "domain": "智能体运行配置",
    "coreProblem": "没有标准答案时，智能体怎么判断运行配置值得改？",
    "coreInsight": "用同条件重跑获得执行证据，并将可迁移的改进经验留给后续任务。",
    "keywords": [
      "Harness",
      "对照执行",
      "递归改进"
    ]
  },
  "hero": {
    "oldMethod": {
      "title": "固定执行配置",
      "desc": "直接跑任务，记录轨迹和交付物。",
      "componentId": "hero-old"
    },
    "newMethod": {
      "title": "Harness²",
      "desc": "提出改动、对照重跑，再组合并执行。",
      "componentId": "hero-new"
    }
  },
  "chapters": [
    {
      "kind": "chapter",
      "id": "chap-1",
      "title": "模型与执行配置",
      "modules": [
        {
          "kind": "module",
          "id": "1.1",
          "title": "Agent 的 Harness 能改哪些东西？",
          "desc": "点击八类组件，查看它们何时进入执行流程。",
          "componentId": "anatomy"
        },
        {
          "kind": "module",
          "id": "1.2",
          "title": "为什么先跑一遍基础配置？",
          "desc": "切换轨迹和交付物，定位可观察的执行问题。",
          "componentId": "baseline"
        }
      ],
      "scenes": [
        {
          "id": "anatomy",
          "title": "Agent 的 Harness 能改哪些东西？",
          "goal": "点击八类组件，查看它们何时进入执行流程。",
          "summary": "点击八类组件，查看它们何时进入执行流程。",
          "interaction": "点击八类组件，查看它们何时进入执行流程。",
          "next": "",
          "notes": "图 2、附录 D.3 表 5。可编辑对象是 Harness 组件文件，模型权重固定。",
          "thumbnail": "./thumbnails/anatomy.jpg",
          "componentId": "anatomy",
          "moduleId": "1.1"
        },
        {
          "id": "baseline",
          "title": "为什么先跑一遍基础配置？",
          "goal": "切换轨迹和交付物，定位可观察的执行问题。",
          "summary": "切换轨迹和交付物，定位可观察的执行问题。",
          "interaction": "切换轨迹和交付物，定位可观察的执行问题。",
          "next": "",
          "notes": "§2.2.1、式 1。一次执行记录由轨迹和交付物组成。库存表是教学模拟，没有使用论文题目或评测数据。",
          "thumbnail": "./thumbnails/baseline.jpg",
          "componentId": "baseline",
          "moduleId": "1.2"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-2",
      "title": "提出、对照、组合",
      "modules": [
        {
          "kind": "module",
          "id": "2.1",
          "title": "两个候选分别要改什么？",
          "desc": "对照通用执行问题与任务领域约束。",
          "componentId": "propose"
        },
        {
          "kind": "module",
          "id": "2.2",
          "title": "同条件重跑后，应该比较什么？",
          "desc": "切换参考配置和两个候选，分别观察轨迹与交付物。",
          "componentId": "probe"
        },
        {
          "kind": "module",
          "id": "2.3",
          "title": "怎样把有证据的改动合在一起？",
          "desc": "勾选改动，重跑组合配置并对照反馈。",
          "componentId": "compose"
        },
        {
          "kind": "module",
          "id": "2.4",
          "title": "增加预算时，可以加宽还是加深？",
          "desc": "切换并行与顺序，再调节递归预算。",
          "componentId": "recursion"
        },
        {
          "kind": "module",
          "id": "2.5",
          "title": "下一道题如何用这一次的经验？",
          "desc": "切换证据充分、证据不足和新任务三种情境。",
          "componentId": "library"
        }
      ],
      "scenes": [
        {
          "id": "propose",
          "title": "两个候选分别要改什么？",
          "goal": "对照通用执行问题与任务领域约束。",
          "summary": "对照通用执行问题与任务领域约束。",
          "interaction": "对照通用执行问题与任务领域约束。",
          "next": "",
          "notes": "§2.2.1 Propose。候选由当前配置编辑得到，可检查文件差异；受任务、参考执行、历史与经验库条件化。",
          "thumbnail": "./thumbnails/propose.jpg",
          "componentId": "propose",
          "moduleId": "2.1"
        },
        {
          "id": "probe",
          "title": "同条件重跑后，应该比较什么？",
          "goal": "切换参考配置和两个候选，分别观察轨迹与交付物。",
          "summary": "切换参考配置和两个候选，分别观察轨迹与交付物。",
          "interaction": "切换参考配置和两个候选，分别观察轨迹与交付物。",
          "next": "",
          "notes": "§2.2.1 Probe。使用匹配任务、执行模型、环境配置。对照受采样波动与共同模型偏差影响。",
          "thumbnail": "./thumbnails/probe.jpg",
          "componentId": "probe",
          "moduleId": "2.2"
        },
        {
          "id": "compose",
          "title": "怎样把有证据的改动合在一起？",
          "goal": "勾选改动，重跑组合配置并对照反馈。",
          "summary": "勾选改动，重跑组合配置并对照反馈。",
          "interaction": "勾选改动，重跑组合配置并对照反馈。",
          "next": "",
          "notes": "§2.2.1 Compose。可合并、修订冲突、只选一个或保留当前配置；组合后执行并保存证据。教学交互使用确定性示意。",
          "thumbnail": "./thumbnails/compose.jpg",
          "componentId": "compose",
          "moduleId": "2.3"
        },
        {
          "id": "recursion",
          "title": "增加预算时，可以加宽还是加深？",
          "goal": "切换并行与顺序，再调节递归预算。",
          "summary": "切换并行与顺序，再调节递归预算。",
          "interaction": "切换并行与顺序，再调节递归预算。",
          "next": "",
          "notes": "§2.2.2、图 4。并行 k 控制每类候选和组合的数目，作者实现做一次种群更新。顺序 k 对应串联步数。",
          "thumbnail": "./thumbnails/recursion.jpg",
          "componentId": "recursion",
          "moduleId": "2.4"
        },
        {
          "id": "library",
          "title": "下一道题如何用这一次的经验？",
          "goal": "切换证据充分、证据不足和新任务三种情境。",
          "summary": "切换证据充分、证据不足和新任务三种情境。",
          "interaction": "切换证据充分、证据不足和新任务三种情境。",
          "next": "",
          "notes": "§2.3、式 4、附录 D.2。新任务重回公共执行配置 H₀。改进库提供可按需查阅的可执行 Harness 和 EXPERIENCE.md。证据不足不新增条目。",
          "thumbnail": "./thumbnails/library.jpg",
          "componentId": "library",
          "moduleId": "2.5"
        }
      ]
    },
    {
      "kind": "chapter",
      "id": "chap-3",
      "title": "实验与适用边界",
      "modules": [
        {
          "kind": "module",
          "id": "3.1",
          "title": "单轮改进在哪些设置下提高了分数？",
          "desc": "切换基准和四种执行组合，分别看相对各自基线的增益。",
          "componentId": "results"
        },
        {
          "kind": "module",
          "id": "3.2",
          "title": "执行证据能支持哪些结论？",
          "desc": "区分改配置的信号、评测正确性和计算开销。",
          "componentId": "limits"
        }
      ],
      "scenes": [
        {
          "id": "results",
          "title": "单轮改进在哪些设置下提高了分数？",
          "goal": "切换基准和四种执行组合，分别看相对各自基线的增益。",
          "summary": "切换基准和四种执行组合，分别看相对各自基线的增益。",
          "interaction": "切换基准和四种执行组合，分别看相对各自基线的增益。",
          "next": "",
          "notes": "§3.2、表 1–2。最大值：GLM-5/OpenCode 的 WorkBuddy 64.2→75.7、LAB Partial 59.6%→71.4%；Gemini 3.5 Flash/OpenCode 的 JobBench 31.5→36.0。LAB Partial 是评分条目通过率。",
          "thumbnail": "./thumbnails/results.jpg",
          "componentId": "results",
          "moduleId": "3.1"
        },
        {
          "id": "limits",
          "title": "执行证据能支持哪些结论？",
          "goal": "区分改配置的信号、评测正确性和计算开销。",
          "summary": "区分改配置的信号、评测正确性和计算开销。",
          "interaction": "区分改配置的信号、评测正确性和计算开销。",
          "next": "",
          "notes": "§2.2.1、附录 F。优化阶段无需标准答案，分数仍由各基准评测提供。应用层弃权与证据门控是教程延伸，其效果未在论文中验证。",
          "thumbnail": "./thumbnails/limits.jpg",
          "componentId": "limits",
          "moduleId": "3.2"
        }
      ]
    }
  ],
  "thumbnails": {
    "cover": "./thumbnails/cover.jpg"
  }
};
