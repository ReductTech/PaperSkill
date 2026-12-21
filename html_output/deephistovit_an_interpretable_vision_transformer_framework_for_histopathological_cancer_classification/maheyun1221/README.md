# DeepHistoViT：面向组织病理癌症分类的可解释视觉 Transformer 框架 交互式教程

基于论文 *DeepHistoViT: An Interpretable Vision Transformer Framework for Histopathological Cancer Classification*，由 **paper-skill** 生成的完整 React + TypeScript + Vite 网页项目。

## 论文来源

- 论文：Ravi Mosalpuri, Mohammed Abdelsamea, Ahmed Karam Eldaly. *DeepHistoViT: An Interpretable Vision Transformer Framework for Histopathological Cancer Classification*. arXiv preprint, 2026.
- 原文：[https://arxiv.org/abs/2603.11403v1](https://arxiv.org/abs/2603.11403v1)
- 教程中的马赛克、令牌、注意力、分类头和结果图形均为教学用途重新绘制；未复制论文原始图片。

## 本教程内容

- 6 个章节、10 张 1600×900 幻灯片（含封面）和 9 个交互模块。
- 从肺、结肠与 ALL 三个组织病理分类任务出发，依次讲解 256→224 预处理、16×16 图像块、CLS 令牌、缩放点积自注意力、768→512→256 分类头、最后两个编码块的选择性微调、TTA 概率平均和测量结果。
- 结果页只使用论文表 1–3 中可核对的数据，不补造摘要声称但正文未给出的 95% 置信区间。
- 明确提示论文内部问题：ALL 摘要指标与表 3 不一致；最终激活在图注中写 sigmoid、正文写 softmax；没有分类头、部分微调或 TTA 的单独消融；注意力图仅属定性可视化。
- 方法页中的四维 Q/K/V、TTA 概率与 dropout 探索值均标记为合成教学示例，不代表论文实测结果。

## 本地运行

```bash
npm install
npm run dev       # 开发预览
npm run build     # 产出 dist/ 静态站点
npm run preview   # 预览构建结果
```

最终提交保留整个项目目录，不提交 `node_modules/` 或 `dist/`。

## PPT 演示模式

每章包含多张独立幻灯片，每页固定为 1600×900。顶部翻页，左侧预览选页，
“讲稿”打开演讲者备注，“放映”进入全屏。方向键翻页时不会抢占输入控件。
手机保持原有排版，支持双指缩放、放大后拖动以及缩放复位。

首页的封面动画由 `useCoverPlayback()` 同步驱动。正文交互通过 `chapters[].scenes`
指定页面目标、讲稿和专属 `componentId`，由统一组件注册表注册。
`outlines.json` 由章节组装器生成，`?capture=1&slide=页面ID` 可单独检查页面。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `src/data/tutorial.ts` | 章节、模块、场景与讲稿数据 |
| `src/styles/paper.css` | 博物馆马赛克主题和页面样式 |
| `src/modules/dh-*.tsx` | 论文专属交互组件 |
| `src/modules/hero-dh-*.tsx` | 封面同步对比动画 |
| `src/modules/registry.tsx` | 组件注册表 |
| `outlines.json` | 由场景数据派生的页面大纲 |
| `src/components/*`、`src/lib/*` | 共享演示框架 |

## 配色语义

- `--blue`：指导、当前模型与选中状态
- `--green`：成功、论文方法或被证据支持的状态
- `--red`：失败、冲突或未获支持的条件
- `--orange`：用户控制的强调量
- `--purple`：辅助说明、合成示例或歧义提示
