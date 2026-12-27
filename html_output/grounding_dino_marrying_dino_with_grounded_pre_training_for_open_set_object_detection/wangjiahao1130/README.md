# Grounding DINO：给检测器接上语言，让它照话找东西 交互式教程

基于论文 *Grounding DINO: Marrying DINO with Grounded Pre-Training for Open-Set Object Detection*（arXiv:2303.05499，ECCV 2024，清华大学 / IDEA / 微软研究院 等），由 **paper-skill** 生成的完整 React + TypeScript + Vite 网页项目。

14 节、14 个教学页 + 封面。主题：一个只会认闭集清单的检测器，怎么把语言接进「特征增强、查询选择、解码」三个阶段，做到照一句描述就能框出东西。

## 章节

1. 不认识名字，也能照描述挑出来
2. 清单里没有的，就真的找不到
3. 三个阶段，三处对词
4. 特征增强器：扫到哪儿，词就跟到哪儿
5. 查询选择：先按「像不像」插十二面旗（900 个查询）
6. 解码：框贴住了，名字也得对
7. 别让拖鞋干扰杯子（三种融合表示与遮罩）
8. 训练：损失组成与三类数据
9. 零样本 COCO 52.5，微调只是追平（Table 2）
10. 稀有类落后六个多点（Table 3）
11. ODinW 平均打平，中位数多三点（Table 4）
12. RefCOCO：五十、七十四、八十九（Table 5）
13. 消融：最值钱的是编码器融合（Table 7）
14. 边界与总结

## 数据与口径说明

- 数值逐表核对：Table 2（COCO minival AP）、Table 3（LVIS minival，O365+GoldG 设置）、Table 4（ODinW zero-shot，T 行 22.3/11.9 vs GLIPv2 22.3/8.9）、Table 5（RefCOCO val）、Table 7（O365，Swin-T 消融）。
- 对比口径不对称处已标：Table 3 对照行为 GLIP-T 的 O365+GoldG+Cap4M；Table 4 L 行含 COCO 与 RefC 数据，只作参考。
- 正文 §4.5 的 +3.0/+1.8/+0.5 与表格差值不一致：页面按表格差值呈现并标注，不断言作者错。
- 亲和度、强度条、矩阵、惩罚刻度等为教学示意，不是论文前向结果；文本输入上限 256 token 见 §4.1。

## 本地运行

```bash
npm install
npm run dev       # 开发预览 http://localhost:5173
npm run build     # 产出 dist/ 静态站点
npm run preview   # 预览构建结果
```

最终提交应保留整个项目目录，不要只复制 `index.html` 或 `dist/`。
