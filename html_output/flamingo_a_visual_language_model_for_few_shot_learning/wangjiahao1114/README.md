# Flamingo：不改模型，改接口 交互式教程

基于论文 *Flamingo: a Visual Language Model for Few-Shot Learning*（arXiv:2204.14198，NeurIPS 2022，DeepMind），由 **paper-skill** 生成的完整 React + TypeScript + Vite 网页项目。

6 章、12 个教学页 + 封面。主题：「旧灶台不能拆，外面加两个小件」——冻结视觉编码器与语言模型，只训练 Perceiver Resampler（压到固定 64 个视觉 token）与门控交叉注意力层（零初始化 tanh 门控）。

## 章节

1. 旧办法：为什么宁可冻结，也不要重训（Table 3 (viii)）
2. 备菜台：Perceiver Resampler，多少进、64 出
3. 加料口：GATED XATTN-DENSE，初始化时音量为零
4. 多口锅：image-causal masking，一句话只连最近那张图
5. 混料：M3W / 图文对 / 视频文三路数据加权混合
6. Few-shot：摆几组「图 + 问 + 答」接着写
7. 架构、六行消融与三条边界
8. 收束：与 CLIP / LLaVA 的课程对照 + 三个未验证猜想

## 数据与口径说明

- 数字出自原文 Table 3、Table 5、§2.1–§2.5、§3.1、§3.3 与 §5；Table 3 的数值为原值，不做归一化换算。
- 「6/16 个任务超过微调 SOTA」按正文 §3.1；Table 1 图注写 seven，与正文不一致，页面按正文并已标注。
- Perceiver 输入网格、压缩比、「一致度 = 1−tanh(α)」均为教学示意，论文未给这些数值。
- 与 CLIP / LLaVA 的横向对照是课程对照，不是同一实验下的比较；三条猜想未做实验，页面已标「猜想」。
- 架构图裁自原文 Figure 3，来源已记在页面与讲稿中。

## 本地运行

```bash
npm install
npm run dev       # 开发预览 http://localhost:5173
npm run build     # 产出 dist/ 静态站点
npm run preview   # 预览构建结果
```

最终提交应保留整个项目目录，不要只复制 `index.html` 或 `dist/`。
