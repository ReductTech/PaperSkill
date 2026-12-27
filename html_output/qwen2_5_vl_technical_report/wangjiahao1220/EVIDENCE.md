# 事实证据与边界

> 页码均为 PDF 页（arXiv 2502.13923v1，共 23 页）。标注「讲解判断 / 示意」的内容是课程化解释或教学算术，不是论文实验结论。

- F1：推理与训练时输入图片的高/宽会 resize 到 28 的倍数；ViT patch 为 14×14；不把图压成固定尺寸。来源：§2.1、§2.1.1。边界：页面写作「不压固定尺寸、边长对齐 28 的倍数」，不写成「完全不缩放」。

- F2：MLP-based Vision-Language Merger 把空间上相邻的 4 个 patch 特征拼成一组，经两层 MLP 投到文本嵌入维度。来源：§2.1（原文只写 spatially adjacent sets of four patch features，2×2 排布与 28 的倍数对齐相符）。边界：合并器本身一对一（多组输入到多 token 输出，只改表示、不减数量；数量减少发生在 4 块拼 1 组）；「拿掉合并器不报错、LLM 内部投影得自己硬猜」是课堂理解钩子，论文没有该消融。1344×896 → 96×64=6144 patch → 4 合 1 后 1536 token 是页面算术，论文没给这个例子。

- F3：只有四层用全自注意力，其余层用窗口注意力（最多 112×112 = 8×8 个 14px patch，小于窗口的区域不补边）；全注意力固定为第 7、15、23、31 层（1-based）。来源：§2.1.1、Table 1（Full Attention Block Indexes = {7, 15, 23, 31}）。边界：37.7M / 0.39M（N² 与 N×64，N=6144）是教学算账示意，论文只说线性于 patch 数而非二次；「全改全局纯亏本、全改窗口信息局部化、28+4 是取舍」是按信息通路与算力做的讲解判断，全文没有窗口消融。

- F4：模型直接使用输入图片的真实尺寸表示框、点和其他空间特征，而不是把坐标归一化。来源：§2.1.2、§1 特性列表（absolute coordinate 与 JSON formats）。边界：页面框 (780,214)-(1024,455) 是在 1344×896 图上的教学示意；归一化值是按该尺寸算出的算术。「绝对像素自带输入尺寸」是据此的讲解。

- F5：MRoPE（Multimodal Rotary Position Embedding）把旋转位置拆成 temporal（时间）、height（高度）、width（宽度）三个分量。文本三轴用相同 ID；图像 temporal ID 恒定，height / width 按 patch 所在行、列各给唯一 ID；视频 temporal ID 逐帧递增。来源：§2.1.3。边界：Qwen2-VL 的 temporal position IDs tied to the number of input frames；Qwen2.5-VL 的改进是把 MRoPE 的 temporal 分量对齐到 absolute time，用 temporal IDs 之间的间隔学习跨 fps 对齐（Fig.1）。「行/列/帧焊进 patch 的位置向量，是能写出高精度绝对像素坐标的底层原因」是讲解判断，论文没有做因果实验；页面「1 秒记 1 个时间 ID」是示意（论文未给缩放系数）。

- F6：原生动态分辨率与 Dynamic FPS 训练见 §2.1.2；评测中每段视频最多 768 帧、视频 token 总数不超过 24,576。来源：§1、§2.1.2、§3.3.4（p14）。边界：768 与 24,576 为原文；「每帧约 32 token」是 24576÷768 的平均算术，页面标示意。

- F7：预训练三阶段：阶段 1/2/3 的 token 预算为 1.5T / 2T / 0.6T，序列长度 8192 / 8192 / 32768，训练模块为 ViT / ViT & LLM / ViT & LLM（Table 2，p8）；预训练数据从 Qwen2-VL 的 1.2T 扩到约 4T（§2.2.1），摘要与 Table 1 写 4.1T。边界：页面同时标注两种口径；数据组成与比例只说调整过、未给具体数值。

- F8：后训练为 SFT + DPO：SFT 指令数据约 2 million 条、50% 纯文本 / 50% 多模态（§2.3.1）；SFT 与 DPO 阶段 ViT 均冻结（§2.3.4）；DPO 偏好数据仅使用图文和纯文本对。边界：数据过滤与 rejection sampling 有流程描述（§2.3.2–2.3.3），未给具体规模。

- F9：OCR / 文档基准来自 Table 5（p13）：OCRBench 72B 885 / 7B 864 / 3B 797（表内对手 788 / 754 / 736 / 854）；CC-OCR 72B 79.8 / 7B 77.8 / 3B 74.5（对手最高 73.0 / 66.9 / 62.5 / 64.7）。正文 §3.3.2 的 9.6%（英）/ 20.6%（中）提升属于 OCRBench_v2 分语种 track（72B 61.5 / 63.7 vs Gemini 1.5 Pro 51.9 / 43.1），不是 CC-OCR。边界：页面已改正归属并写明两个语种数字；不把分语种 track 当成 Table 5 总分。

- F10：定位基准来自 Table 6（p14）：RefCOCO val 72B 92.7 / 7B 90.0 / 3B 89.1（同表 Grounding DINO 90.6、InternVL2.5-78B 93.7、Gemini 1.5 Pro 73.2）；ODinW（正文写 ODinW-13，对照 13 个子集）72B 43.1 / 7B 37.3 / 3B 37.5（Grounding DINO 55.0）；PointGrounding 72B 67.5 / 7B 67.3 / 3B 58.3。边界：PointGrounding 对手只有 Molmo-72B（69.2），该基准 self-curated；框/点示例坐标为示意，非论文数据表。

- F11：计数基准来自 Table 7（p14）：CountBench 72B 93.6，表内对手 GPT-4o 87.9、Claude-3.5 Sonnet 89.7、Molmo-72b 91.2、InternVL2.5-78B 72.1、Gemini 1.5-Pro 85.5。边界：7B 与 3B 未报 CountBench，页面不编数字。

- F12：GUI / Agent 基准来自 Table 9（p15）：ScreenSpot Pro 43.6（Claude 17.1、Aguvis 23.6、Qwen2-VL 1.6）；ScreenSpot 87.1；Android Control High / Low 的 EM 67.36 / 93.7。边界：数值照录，未四舍五入。

- F13：论文全文没有单模块消融（检索 ablation 出现 0 次），也没有 GPU 小时 / 训练成本数字；窗口注意力、合并器、MRoPE 各自的贡献均未给拆分实验。边界：这是报告未提供的内容，页面 s10「哪些话不能说得太满」按此写边界，不替作者补结论。

- F14：日期口径：PDF 标题页落款 2025-03-05，arXiv 页面 v1 提交时间 2025-02-19。站内 meta 采用 arXiv 提交日 2025-02-19。边界：两者不一致，页面未把 03-05 写成 arXiv 日期。

- F15：页面教学示意（非论文数据）：封面旧法 224/448 缩图对照、s01 的菜单照片与 224–1024 连续缩放、s03 的 6144 patch 算术、s04 的示例框与归一化值、s06 的 32 token/帧、s07 的 1 秒 = 1 ID、s08 的阶段卡片布局。来源边界：仅用于说明几何与机制，页内或 notes 标「示意」。
