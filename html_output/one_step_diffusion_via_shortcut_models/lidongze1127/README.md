# 捷径模型实现一步扩散

本中文交互教程依据 Kevin Frans、Danijar Hafner、Sergey Levine 和 Pieter Abbeel 的 ICLR 2025 论文 [One Step Diffusion via Shortcut Models](https://arxiv.org/abs/2410.12557v3)。章节和式、图、表的定位使用所给 arXiv v3（2025-06-23）的页码。

## 本地运行

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 18478
npm run build
```

目录可独立运行。左侧目录切换章节，滑块、按钮和部分画布可直接操作。图形是木作放样类比、示意演算或论文数据重绘，网页不加载或运行模型。窄屏沿用 PaperSkill 的固定排版缩放模板。

## 复核说明

- 式 (4) 的第二次小步查询使用预测位置和下一时刻 `t+d`。式 (5) 下方的目标说明存在记号省略，教程按式 (4)、算法 1 中第二步和[作者的目标构造实现](https://github.com/kvfrans/shortcut-models/blob/main/targets_shortcut.py)一致的形式展开。
- `d=0` 表示瞬时速度底座的理论或训练记号。采样实际把状态推进正的时间增量，最细的物理步长为 `1/128`。
- 表 1 的 FID-50k 按 CelebA-HQ-256 无条件和 ImageNet-256 类别条件分别展示。括号保留原表的适用条件标记；DiT-XL、机器人动作预测有单独的结果范围。一轮采样的步数是去噪网络更新的预算，无法直接换算成实际用时。

项目采用 React、TypeScript 和 Vite。论文内容位于 `src/data/tutorial.ts`，交互位于 `src/modules/`。
