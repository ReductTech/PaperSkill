# RGB 与红外一起看：DualVision 交互式教程

论文：*DUALVISION: RGB-Infrared Multimodal Large Language Models for Robust Visual Reasoning*（Abrar Majeedi、Zhiyuan Ruan、Ziyi Zhao、Hongcheng Wang、Jianglin Lu、Yin Li；UW–Madison / Amazon / Northeastern；arXiv 2604.18829，CVPR Findings 2026）
论文链接：https://arxiv.org/abs/2604.18829 （CC BY-SA 4.0）

由 **paper-skill 1.5.0**（ReductTech/PaperSkill，commit `80cbbed`）生成的 React + TypeScript + Vite 网页项目，PPT 式固定 1600×900 幻灯片，共 18 页（封面 + 8 章 17 页）。

## 本地运行

```bash
npm install
npm run dev       # 开发预览 http://localhost:5173
npm run build     # 产出 dist/ 静态站点
npm run preview   # 预览构建结果
```

顶部翻页，左侧缩略图选页，“讲稿”打开每页的出处与说明，“放映”进入全屏。手机保持原排版，可双指缩放、拖动。

## 教学结构

按读者会问的问题推进：先让读者自己在暗光、雾、模糊下答题，体会只看可见光会答错；再看红外能补什么、把红外当第二张图的代价，然后讲 DualVision 的“只问附近”、多尺度半径、退化感知训练和数据，最后看评测结果与对齐前提。术语第一次出现时解释并给出论文原词。

| 章 | 页面标题 | 读者的操作 |
| --- | --- | --- |
| 封面 | DUALVISION: RGB-Infrared Multimodal Large Language Models for Robust Visual Reasoning | 对照旧方法与本文方法 |
| RGB 看不清时为何答错？ | 天黑起雾时，你能答对几题？ | 选退化与强度 → 只看 RGB 答题 → 打开红外再答 → 揭晓 |
|  | 只看可见光，退化越重分越低 | 点“暗光 / 模糊 / 雾”，拖动强度滑块 |
| 红外能补什么？ | 红外拍的是热，不是光 | 拖动“光照”和“雾”两个滑块 |
| 把红外当第二张图行不行？ | 模型怎样读图：一张图变成 576 个词元 | 移动或拖动选块（方向键也可），切换 24×24 与 3×3 |
|  | 词元翻倍，注意力计算变成 4 倍 | 点词元，切换一张图 / 两张图 |
|  | 把红外当第二张图：能用，但序列变成 2N | 点选四种融合方案，拖动“文字词元 T” |
| 怎样只问附近？ | 只问附近：RGB 词元只看对应位置周围的红外 | 在左侧 RGB 图上悬停或拖动（也可用方向键），切换半径 |
|  | 手算一次：RGB 提问，红外作答 | 点一格选查询位置，切换 RGB 明暗与邻域范围 |
| 为何用三个半径？ | 为什么三层分别用半径 1、2、3 | 切换三种注意力设计和退化类型 |
| 怎样教模型依赖红外？ | 训练时故意弄坏可见光图 | 切换 p_d，点“再抽一批” |
|  | 每道训练题都标明：答案要看哪张图 | 点“看 RGB”或“看红外”，再点“下一题”；勾选“把 RGB 调到最暗” |
|  | 红外图没人写描述，就让模型提候选、再打分挑 | 点“第 1 轮 / 第 2 轮 / 第 N 轮 / 汇总” |
| 怎么考，考得如何？ | 怎么考：13 种退化条件下的是非题 | 点图 4 样张中的任意一格 |
|  | 主结果：13 种条件中 11 种排第一 | 切换退化类型，点模型名查看它的下降幅度 |
|  | 拆开看：少一种图、换一种融合都会变差 | 切换“模态 / 融合方式”和退化类型 |
| 局限与回顾 | 前提：两张图必须逐像素对齐 | 拖动半透明红外照片（或用方向键） |
|  | 回顾：从答错到答对 | 点六个环节 |

## 素材与许可

- `public/images/`：裁自论文图 1、2、3、4、7（原始图像来自 HDRT 与 LLVIP 数据集）。论文以 CC BY-SA 4.0 发布，版权归原作者；本项目对这些图片的裁切同样按 CC BY-SA 4.0 提供，逐图来源见 EVIDENCE.md 第 7 节。
- 街景与双相机支架示意图为本项目用 SVG 绘制；`public/thumbnails/` 为本项目页面截图。
- 无外部字体、CDN 或运行时网络依赖。

## 目录结构

| 路径 | 说明 |
| ---- | ---- |
| `src/data/tutorial.ts` | 章节、页面、讲稿（由组装器生成） |
| `src/modules/*.tsx` | 每页的交互组件；`dv-kit.tsx` 是共用的结果表、退化参数和邻域计算 |
| `src/styles/paper.css` | 本教程样式 |
| `src/components/*`、`src/lib/*`、其余样式 | paper-skill 框架文件，未修改 |
| `outlines.json` | 每页目标与讲稿摘要（派生） |

## 验收记录（2026-11-21，按问题链重排后）

- 章节按读者的问题重新组织为 8 章 17 页；页面上不再出现章节号、表号、“示意”等出处标注，出处、示例说明和原文核对记录全部移入每页讲稿。
- `syntax-check.js --require-parser`、`validate-output.js`、`npm run build` 均通过；逐页截图检查无溢出，缩略图按当前页面重新生成。
