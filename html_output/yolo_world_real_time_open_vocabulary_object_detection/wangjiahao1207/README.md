# YOLO-World：把开放词表装进实时检测器 交互式教程

基于论文 *YOLO-World: Real-Time Open-Vocabulary Object Detection*（arXiv:2401.17270v3，CVPR 2024，腾讯 AI Lab / ARC Lab / 华中科技大学），由 **paper-skill** 生成的完整 React + TypeScript + Vite 网页项目。

9 章、15 个教学页 + 封面。主题：开放词表检测的能力早就有（GLIP / Grounding DINO 等），缺的是实时速度——YOLO-World 把视觉语言融合搬进 PAN，配合重参数化，做到零样本 35.4 AP / 52 FPS。

## 章节

1. 分类牌上没写的，架上就没有（闭集定义）
2. 能力早就有，缺的是速度（Table 2）
3. 三件套：主干、CLIP、RepVL-PAN
4. 一条把词推进图像，一条把图像推回词（T→I / I→T）
5. 同一条公式，在三层各算一遍（Eq.2 max-sigmoid）
6. 先看一圈书架，再回头改卡片（Image-Pooling Attention，Eq.3）
7. 框贴住了，名字才配得上（Eq.1 对比损失）
8. 出库前，把词贴到书脊上（重参数化，52.0 FPS）
9. 本次对照实验：阈值 0.25、稀有/小目标/大物体
10. 快是真快，大物体稳，小目标会漏
11. 猜想一：高层特征里，它不到一格
12. 猜想二：换个说法，分数就变了
13. 三条路线：GLIP / Grounding DINO / YOLO-World
14. 速度、通用性、小目标，三个角拿不满
15. 它能框出你说的，但不保证是你要的（Table 2/6/7/8）

## 数据与口径说明

- 论文数字取自 Table 2（LVIS minival Fixed AP，单卡 V100 无 TensorRT：YOLO-World-L 35.4 @52.0 FPS；重参数化版 52.0 FPS/48M，原始版 17.6 FPS/110M），以及 §4.4、Table 6/7/8。
- 第 9–12 页的阈值 0.25、三组样本与定性观察是本次课程实验口径，不是论文实测；论文侧参考 APr 27.6 vs APf 38.0。
- 三条路线对比与小目标漏检解释中，凡属本次猜想或未实测的，页面已明确标出；几何事实（物体边长 = 像素边长 ÷ stride）与模型结论分开写。
- 嵌入维数、α=12、门控曲线亮度为教学设定，不是论文权重。

## 本地运行

```bash
npm install
npm run dev       # 开发预览 http://localhost:5173
npm run build     # 产出 dist/ 静态站点
npm run preview   # 预览构建结果
```

最终提交应保留整个项目目录，不要只复制 `index.html` 或 `dist/`。
