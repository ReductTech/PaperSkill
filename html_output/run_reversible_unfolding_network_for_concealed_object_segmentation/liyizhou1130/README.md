# RUN 中文交互式论文教程

基于《RUN: Reversible Unfolding Network for Concealed Object Segmentation》（ICML 2025）的 React + TypeScript + Vite 教程。包含 10 章、11 个交互模块，讲解掩码与 RGB 分解、重建一致性、残差约束、SOFS/RSS/ROBE、训练监督、消融和实验边界。

## 本地运行

```bash
npm install
npm run dev
npm run build
```

项目用于论文学习，不执行真实网络训练或推理。所有教学算例、类比动画与论文实验数据均在页面区分说明。

## 论文与素材来源

- 正式论文：[ICML 2025 / PMLR](https://proceedings.mlr.press/v267/he25w.html)
- 论文 PDF：[PMLR 原文](https://raw.githubusercontent.com/mlresearch/v267/main/assets/he25w/he25w.pdf)
- 预印本：[arXiv:2501.18783](https://arxiv.org/abs/2501.18783)
- 作者代码：[ChunmingHe/RUN](https://github.com/ChunmingHe/RUN)

教程依据正式论文 PDF（12 页），SHA-256：`37b0659e61ffb80dc01826427341ffe52c32fbdfa09ef4f15242719b345018ae`。

- `public/images/fig2.png`：第 3 页 Figure 2，掩码不确定性与 RGB 失真的对应示例。
- `public/images/fig3.png`：第 4 页 Figure 3，RUN 的整体结构。

论文图示用于解释与评述原文，权利归原作者或相应权利人所有；本项目不对这些图示另行授予许可。Canvas 动画为独立教学示意，不代表模型实际输出。

## 阅读与比较边界

- “可逆”表示前景与背景的双向建模，不等同于严格可逆函数。
- 公式中的背景 B 是 RGB 贡献，不是背景概率图。
- 核心结果对比限定为表 1 普通设置下的 ResNet50 / COD10K；其他骨干、任务和子集另行列出，不混排。
- 内部展开阶段数 K=4 与表 1 的外部多阶段设置不是同一概念。
- 引用 Fβ 时保留原文记号，不与其他论文中的不同 F 指标混用。
- B 站推荐为深度展开背景问答，不是 RUN 作者讲解；平台元数据不可用时保留可访问的视频链接和占位封面。
