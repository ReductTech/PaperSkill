# FiDeSR：高保真、保细节的一步扩散超分辨率 · 交互式教程

基于论文 **FiDeSR: High-Fidelity and Detail-Preserving One-Step Diffusion Super-Resolution**
（Aro Kim, Myeongjin Jang, Chaewon Moon, Youngjin Shin, Jinwoo Jeong, Sang-hyo Park；
arXiv:2603.02692v1，2026）生成的 React + TypeScript + Vite 交互式教程。

## 本地运行

```bash
npm install
npm run dev       # 开发预览 http://localhost:5173
npm run build     # 构建静态站点到 dist/
npm run preview   # 预览构建结果
```

## 教学结构

统一生活隐喻：**暗房放大照片**。底片＝LQ 输入，一次曝光＝一步扩散，纹理笔触＝高频细节，
整体明暗＝低频结构，遮挡板＝空间加权/空间门，总补偿滤片＝单次全局残差，局部补光笔＝Δr，
低频/高频滤片＝LFIM 的 ΔLP/ΔHP。

| 章 | 页面 | 要点 |
| --- | --- | --- |
| 封面 | 封面 | 多步扩散（50–200 次去噪）与 FiDeSR（1 步 + 稠密精修 + 频率注入）双侧同步对照 |
| 01 一步放大缺了什么 | 试印次数与代价 | 档位切换 → 真实推理耗时（Table 6）与 DRealSR LPIPS（Table 1） |
| | 三类失败各自缺什么 | 原文 Figure 2 五联图 + 三张废片切换（结构歪 / 太平 / 过火） |
| 02 DAW | 难度权重图 W_DAW = D ⊙ E | 拖动遮挡板；切换「仅 D / 仅 E / D⊙E」；读数给出细节区与平坦区权重比 |
| | 感知误差占比 p 与两项加权损失 | 拖动 p，误差图混合、权重图与 λ_mse / λ_lpips 两项加权损失同步变化 |
| 03 LRRB | 从标量补偿到稠密修正 Δr | 先做一次总补偿，再用补光笔沿残差带涂 Δr，比较残余 MSE |
| | LRRB 的位置、形状与实测增益 | 在原文 Figure 4 上点选三条管线，读出流程、张量形状与 Table 3 误差 |
| 04 LFIM | 低频与高频的注入强度 | 拖截止半径与 lf_alpha / hf_beta，落在 Table 4 的真实曲线上 |
| | 空间门与通道门的开合 | 移动空间门开口、开关四个通道，看注入能量落在细节区还是平坦区 |
| 05 证据 | 质量—成本平面上的位置 | 九个方法在「推理时间 × 指标」平面上的真实位置（Table 1 + Table 6） |
| | DAW 与 LRRB 的消融 | Table 2 四点消融 + Table 3 高频误差（含 RealSR 反例） |
| 06 边界 | 强度推到极端会怎样 | hf_beta 推到 0.5 / 0 的代价，一键回到默认 0.2；列出论文未验证范围 |

## 数据与边界

- 所有指标数值取自论文表格，页内注明表号；演示器内部计算的数值（权重读、残余 MSE、
  注入能量占比等）都是按论文公式构造的**演示量**，页面已明确标注，不得当作论文实测。
- 论文没有独立 Limitations 章节：页内只陈述「未验证」（无用户研究、无失败率、无跨骨干、
  无视频实验），不把它写成「已被否定」。
- 原图来源：Figure 2（p.2）、Figure 3（p.4）、Figure 4（p.5），来自论文 PDF 提取。

## 目录

```
src/data/tutorial.ts     章节、场景、讲稿数据
src/modules/*.tsx        每页独立的 Canvas/SVG/DOM 场景组件（12 个）
src/styles/paper.css     暗房主题色与场景样式（不修改框架样式）
public/images/           论文原图
public/thumbnails/       逐页截图（1600×900）
outlines.json            由场景数据派生的页面大纲
```

框架文件（`src/components/*`、`src/lib/*`、`src/styles/{tokens,components,presentation}.css`、
`App.tsx`、`main.tsx`、配置文件）由模板提供，不在此次改动范围内。
