# 论文证据对照表

供提交前人工核验：每一行是教程使用的一条事实或数字、原文位置、适用条件和教程中的表述。原文：arXiv 2506.21873v1（10 页，CC BY 4.0），Chien 等，国立清华大学。数字均可在各页“讲稿”中找到对应出处。

## 页面与证据行对应

章节按例会分享的讲解顺序组织：先给结论，再从“模型怎样读一张图”一步步往上搭（第一步到第八步），最后是问答与收尾。这个顺序是教程自己的安排；收尾页按论文的论证顺序（§4.1 → §5）回顾一遍。

| 页 | 页面 | 用到的证据行 |
|---|---|---|
| 1 | 封面：Grounding-Aware Token Pruning | E1、E16、E32 |
| 2 | 第一步：图像被切成小块，每块变成一个 token | E3、E5、E31 |
| 3 | 第一步：排成一行后，靠位置编号表示图块的位置 | E5、E31、E35 |
| 4 | 第二步：剪枝：给 token 打分，只保留 k = N × r 个 | E5、E6、E7、E8 |
| 5 | 第三步：两类任务：问答回答文字，定位写出方框坐标 | E4、E29、E32 |
| 6 | 第三步：现象：剪掉一半，问答几乎不变，定位大幅下降（先预测再对照） | E1、E2、E9、E10、E25、E26、E34 |
| 7 | 第四步：删掉一个 token，后面的编号全部改变 | E11、E12、E31、E32 |
| 8 | 第五步：不删 token，只扰乱编号，定位也显著下降（先预测再对照） | E12、E13 |
| 9 | 第五步：2×2 对照：编号错位的影响大于内容减少 | E1、E13、E36 |
| 10 | 第六步：线性探针：第 23 层几乎读不出位置 | E14、E15 |
| 11 | 第六步：RoPE：注意力打分取决于编号差 | E11、E16、E30、E31、E33 |
| 12 | 第七步：GAP：token 照样删，留下的保持原编号 | E16、E17、E24 |
| 13 | 第七步：GAP 不需要训练，也几乎不增加开销 | E16、E17、E18 |
| 14 | 第八步：五个模型的定位都恢复了大半 | E19、E20、E21、E22 |
| 15 | 第八步：换剪枝方法或保留比例，GAP 同样有提升 | E24、E25 |
| 16 | 第八步：局限：GAP 找不回被删掉的内容 | E16、E23、E26、E27 |
| 17 | 例会问答：三个常见问题 | E11、E17、E18、E20、E23、E26、E27、E37 |
| 18 | 收尾：保留原编号恢复了大部分定位性能 | E1、E9、E11、E12、E13、E14、E16、E17、E18、E20、E24、E25、E26、E27 |

## 已知的原文不一致或含糊处（教程的处理方式）

- 表 1 中 MiniGPTv2 不剪枝 RefCOCO val 为 87.35*（作者复现），表 5 同一模型为 88.69：两处分别照录，不混用。
- 图 2(b) 的“不剪枝”RefCOCO val 柱高约 64，而表 5 中 LLaVA-v1.5-7B 为 56.14：教程不从图 2(b) 读数，只描述柱子的相对高低，并直接展示原图（裁去图例后用中文图例替代）。
- 图 4 图注没有写模型和数据集；50% 处的 17.08 / 59.01 与表 5 的 LLaVA-v1.5-7B RefCOCO testA 一致，教程据此标注为“推断”。曲线其余点为读图近似值（±1）。正文说比例范围 0.2–0.8，图中点实际在约 12%–88%。
- 式 (7) 印作 i = ⌊n·N/r⌋，与“按 r 决定的固定间隔”的文字不一致；教程按文字理解为每隔约 1/r 个取一个。
- 4.2.1 节顺序错位的例子写出 v0（下标应从 1 开始），疑为笔误。
- 摘要称 51.42 约为原性能的 90%，按表 5 计算为 51.42 / 56.14 = 91.6%。
- 表 5 的 RefCOCOg 两列原文标为 val / testA，教程照录。
- 表 8 中 LLaVA 的 VizWiz 加 GAP 后略降（54.00 → 53.86），正文概括为“多数情况略有提升”；教程如实写出略降。

## 教程自行补充、论文没有给出的内容

- 示例图像（放映厅观众照）、12×12 网格（代表 LLaVA-1.5 的 24×24）、四种打分方式的示意得分、目标的真值框。图像内容只是 REC 的一个输入例子，不作类比。
- “按位置编号排布的图块”（第 1、7、8、9、12 页）：把每个保留的图块画在其位置编号按剪枝前逐行规则对应的格子里，用来显示编号与原位置的偏差。它不是模型输出，也不代表模型内部计算；页面上的“编号改变的 token 数”“平均偏离格数”由编号分配规则直接算出。上一版中的“玩具模型预测框 / IoU”已删除。
- 票形标签只是位置编号的图形样式，所有文字都用“位置编号”这一术语。
- 第 11 页的 RoPE 打分：标准公式 θᵢ = 10000^(−2i/d)、d = 128（背景知识），并假设 q = k、每组分量为 (1, 0)，即 s(Δ) = Σ cos(Δθᵢ)/64（softmax 之前、未除以 √d）。真实向量由模型权重决定，数值会不同。编号差与格子的换算（如“差 12 为正下方”）是按逐行编号规则做的推算，不是论文结论。
- 第 13 页的伪代码与 o = 40、N = 144、k = 72、T = 20 等数字是示意；“保留下标按从小到大排列”依据图 3(c) 写出。
- ACC@0.5（IoU ≥ 0.5 记为正确）是 REC 领域惯例，论文只把它用作坐标轴名称。
- 第 6、8 页的“先预测再对照”：第 6 页预测的是表 5、表 8 中的准确率本身；第 8 页的两个选项取自图 2 图注的两种结论（minimal impact / significant degradation）。预测不参与任何计算。
- 局限部分（GAP 不恢复被丢弃的内容；只评测 RefCOCO 系列与 5 个按一维顺序编号的模型；二维/多模态位置编码模型未测试）是教程根据结果归纳的，论文没有单列局限一节。
- 第 18 页底部收尾句对应原文第 1 页 §1 的表述（misaligned position IDs are the primary cause）；原文第 8 页 §6 结论中作者仍称之为假设，页面上已注明。
- 第 3 页的 3×3 简化例子与第 9 页的 2×2 对照表是教程自己的整理（见 E35、E36），论文没有这两张表。第 9 页的“比不剪枝低 4.72，更接近内容减少本身的损失”是我的理解，论文没有单独归因，页面上已标明。
- 第 17 页的三个问题是教程设想的例会提问，不是论文章节；回答只用论文写过的内容，论文没有比较的地方（如重新训练）直接写“论文没有比较”。

## 证据行

| # | 教程主张（英文原意） | 原文位置 | 条件 / 前提 | 指标与方向 | 教程表述 |
|---|---|---|---|---|---|
| E1 | Pruning 50% of visual tokens (CLS-visual) drops LLaVA-v1.5-7B RefCOCO val accuracy from 56.14 to 15.34; GAP restores 51.42 (abstract calls this ~90%; 51.42/56.14 = 91.6%). | p1 Abstract; p1 Fig.1; p7 Table 5 | LLaVA-v1.5-7B, CLS-visual pruning, 50% tokens retained, training-free | ACC@0.5 (%), higher is better; RefCOCO val | LLaVA-v1.5-7B 剪掉一半视觉 token 后 RefCOCO val 从 56.14 跌到 15.34；加 GAP 回到 51.42（约为原来的九成）。 |
| E2 | Fig.1 / Table 5 RefCOCO testA 64.41 -> 17.08 -> 59.01 (GAP); testB 47.52 -> 12.88 -> 44.44. | p1 Fig.1; p7 Table 5 | same setting as row 1 | ACC@0.5 %, higher is better | testA 64.41→17.08→59.01；testB 47.52→12.88→44.44。 |
| E3 | MLLMs encode an image into visual tokens with a visual encoder and feed them to the LLM as prefix content; modern MLLMs do OCR, VQA, REC. | p2 Sec.2.1 | mainstream sequential visual representation | not applicable | 图像先被视觉编码器切成一串视觉 token，接在文字前后一起送进大语言模型。 |
| E4 | REC (visual grounding) localizes the object described by a natural-language referring expression; MLLMs such as Shikra and MiniGPTv2 reach results comparable to specialist models. | p1 Sec.1; p2 Sec.2.2 | not applicable | not applicable | 指代表达理解（REC）：给一句描述，模型要框出被描述的那个目标。 |
| E5 | LLaVA-1.5 encodes 336x336 images into 576 tokens and 672x672 into 2304 tokens; MiniGPTv2 encodes 448x448 into 256 tokens by concatenating four adjacent visual tokens; high-resolution inputs reach 2k-8k tokens; Transformers have quadratic complexity in sequence length. | p1 Sec.1; p2 Sec.2.3 | per model configuration | token counts | LLaVA-1.5：336×336 → 576 个视觉 token；672×672 → 2304 个；MiniGPTv2：448×448 → 256 个（四个相邻 token 拼成一个）；注意力计算随序列长度平方增长。 |
| E6 | PruMerge keeps 6.9% of visual tokens on average and cuts 88% FLOPs; SparseVLM reduces 576 to 64 tokens with 84% fewer FLOPs and 13.1% average accuracy drop; TRIM uses CLIP metric + IQR selection. | p2 Sec.2.3 | numbers as reported by the cited works, quoted by this paper | FLOPs reduction / accuracy drop | PruMerge 平均只留 6.9% 的视觉 token、省 88% FLOPs；SparseVLM 576→64 个 token、省 84% FLOPs。 |
| E7 | Pruning formalism: k = N x r (r in (0,1] is the fraction kept), I = topk(S, k), V_pruned = V[I]. | p2-3 Sec.3 Eq.(1)-(3) | S can be CLS-visual or text-visual similarity; r predefined or adaptive | not applicable | k = N × r；I = topk(S, k)；V_pruned = V[I]。 |
| E8 | Score vectors: CLS-visual S = softmax(q_cls K^T / sqrt(d_k)) (Eq.4, PruMerge setting); text-visual S = sum over text of softmax(Q_text K_visual^T / sqrt(d_k)) (Eq.5); random S ~ U(0,1)^N (Eq.6); spatial pruning samples at regular intervals (Eq.7, printed as i = floor(n*N/r); the text says 'regular intervals determined by r'). | p5 Sec.5.1 Eq.(4)-(7) | Eq.7 as printed is dimensionally inconsistent; tutorial describes it as 'every ~1/r tokens' | not applicable | 四种打分：CLS-视觉相似度、文本-视觉相似度、随机、按固定间隔（空间）采样。 |
| E9 | MiniGPTv2: pruning only 1% of tokens (CLS-visual, 99% kept) drops RefCOCO val from 87.35* to 18.58 while GQA goes 59.6* -> 58.77 (* = reproduced). | p3 Table 1; p3 Sec.4.1 | Table 1 baseline 87.35* differs from Table 5's 88.69 for the same model/split | accuracy %, higher is better | MiniGPTv2 只剪 1%：RefCOCO val 87.35→18.58，而 GQA 59.6→58.77。 |
| E10 | For GQA (VQA), PruMerge and TRIM lose less than 7% even when pruning 75% of tokens; the issue is specific to grounding. | p3 Sec.4.2 | prior methods' reported results | relative drop | 问答任务 GQA 上，PruMerge、TRIM 剪掉 75% 的 token 掉分也不到 7%。 |
| E11 | Authors suspect grounding is more sensitive to position IDs, and the LLM relies on position IDs as the main source of spatial information; two hypotheses: (1) token/position-ID misalignment hurts; (2) spatial info in ViT is insufficient for the LLM. | p3 Sec.4.2 | stated as hypotheses tested on LLaVA | not applicable | 作者的两个假设：①视觉 token 与位置编号错位会伤害定位；②视觉编码器里的位置信息不足以让 LLM 使用。 |
| E12 | Two misalignments: permuted (tokens enter in score order while IDs stay 1..n) and shifted (remaining tokens get consecutive IDs from p1, e.g. v3,v4,v5 -> p1,p2,p3). | p4 Sec.4.2.1; p3 Fig.2a | the paper's permutation example lists v0, a typo | not applicable | 两种错位：按得分顺序输入造成“顺序错位”；剩余 token 从头连续编号造成“平移错位”。 |
| E13 | Isolation experiment on LLaVA without removing any token: both permuted and shifted misalignment degrade RefCOCO val; GQA is barely affected (permuted drop larger than shifted, read from bars). | p3 Fig.2b; p4 Sec.4.2.1 | no numeric table; the Fig.2b no-pruning RefCOCO bar (~64) does not equal Table 5's 56.14, so the tutorial quotes no Fig.2b numbers | Performance, higher is better | 不删任何 token、只打乱或平移编号，RefCOCO 就明显下降（打乱更严重），GQA 几乎不变（读原图）。 |
| E14 | Linear probe predicting position IDs from LLaVA vision-encoder features: top-1 accuracy 98.37 (layer 1), 61.92 (12), 7.30 (17), 2.61 (23); layer 23 is the feature layer fed to LLaVA's LLM. | p4 Table 2; p4 Sec.4.2.2 | linear model trained per layer | Top-1 accuracy %, higher is better | 线性探针从第 1 层 98.37% 跌到第 23 层 2.61%；第 23 层正是送进 LLM 的那一层。 |
| E15 | Therefore the LLM must rely on its own position IDs to recover spatial structure, which amplifies the damage from misalignment. | p4 Sec.4.2.2 | authors' inference from Table 2 | not applicable | 因此 LLM 主要依赖自己的位置编号来判断空间位置，编号一错，定位就错。 |
| E16 | GAP: pruned tokens are fully discarded; kept tokens retain the position IDs they had before pruning; the rotary embedding is applied with the modified IDs, and the update is applied during generation. GAP is an add-on to any pruning method. | p4-5 Sec.4.3; p5 Fig.3 | Fig.3c shows kept tokens in original order with IDs 0,1,2,4,6,7,8 (text after image keeps original IDs 7,8); sorting kept indices is read from Fig.3c | not applicable | GAP：被剪的 token 照样丢掉，保留下来的 token 沿用剪枝前的原编号；RoPE 用这套编号计算，生成阶段也接着原编号。 |
| E17 | GAP needs no additional training, memory, or computational overhead. | p1 Abstract; p2 contributions; p5 Fig.3 caption | relative to the same pruning method without GAP | not applicable | 无需训练，不增加显存或计算。 |
| E18 | Inference efficiency on one RTX 4090, batch 1, RefCOCO average, PruMerge+ adaptive ratio (~25% tokens): TTFT 101.29 ms / memory 14.70 GB (LLaVA-v1.5), 52.22 / 13.96 (PruMerge+), 52.46 / 13.96 (+GAP). | p6 Sec.5.3; p7 Table 6 | memory = allocation up to the first token | TTFT ms and GB, lower is better | 首词元延迟 52.22→52.46 ms，显存 13.96→13.96 GB：GAP 几乎不增加开销。 |
| E19 | Main setting: CLS-visual score, fixed ratio 0.5, five models (LLaVA-v1.5-7B, LLaVA-v1.6-13B, Llama3-LLaVA-NeXT-8B, MiniGPTv2, Shikra). | p6 Sec.5.2; p6 Table 4 | chosen to isolate pruning impact | not applicable | 主实验统一用 CLS-视觉打分、保留 50%，覆盖 5 个模型。 |
| E20 | Table 5 normalized averages (w/o pruning = 100%): LLaVA-v1.5-7B 26.8% -> 92.5%; LLaVA-v1.6-13B 63.3% -> 86.4%; Llama3-LLaVA-NeXT-8B 56.0% -> 85.2%; MiniGPTv2 3.7% -> 79.0%; Shikra 10.1% -> 54.4%. Paper: all models drop by more than 40%; GAP gains range 23%-75%. | p7 Table 5; p6 Sec.5.2 | RefCOCO/+/g 8 splits; * baselines reproduced | ACC %, higher is better; Avg normalized | 5 个模型剪枝后只剩原性能的 3.7%–63.3%，加 GAP 回到 54.4%–92.5%。 |
| E21 | Table 5 per-split values for all five models (see data in src/modules/gap-data.ts). | p7 Table 5 | CLS-visual, 50% tokens | ACC %, higher is better | 逐数据集数值见页面图表。 |
| E22 | Table 4 model configs: LLaVA-v1.5-7B CLIP-L-336px/MLP/Vicuna-7B; Llama3-LLaVA-NeXT-8B anyres/MLP/Llama3-8B; LLaVA-v1.6-13B anyres/MLP/Vicuna-13B; MiniGPTv2 EVA/Linear(concat)/Llama2-chat-7B; Shikra CLIP-L/Linear/Vicuna-7B. | p6 Table 4 | not applicable | not applicable | 模型在视觉编码器、投影层、语言模型和训练数据上各不相同。 |
| E23 | Table 3 on LLaVA-v1.5-7B: TRIM (21% tokens) RefCOCO val/testA/testB 3.15/3.69/3.53 -> +GAP 17.90/26.30/21.05; PruMerge+ (25%) 3.56/3.89/5.63 -> 28.70/30.21/28.38 (full: 56.14/64.41/47.52). | p6 Table 3 | adaptive ratios; only implemented on LLaVA-v1.5 | ACC %, higher is better | TRIM、PruMerge+ 加 GAP 后提升明显，但离不剪枝的 56.14 仍很远。 |
| E24 | Table 7 cross-method results at ratio 0.5 for LLaVA-v1.5-7b, MiniGPTv2 and Shikra with CLS-visual, text-visual, random and spatial pruning (values in gap-data.ts); GAP improves every setting. | p8 Table 7; p7 Sec.5.4 | RefCOCO val/testA/testB; Avg normalized to w/o pruning | ACC %, higher is better | 四种剪枝方法、三个模型，加 GAP 都有提升。 |
| E25 | Fig.4 cross-ratio: CLS-visual vs CLS-visual+GAP over token percentages; GAP is higher at every plotted ratio and exceeds the no-pruning line around 75%-90% tokens. | p8 Fig.4; p7 Sec.5.4 | Caption does not name model/split; 50% points match LLaVA-v1.5-7B RefCOCO testA (17.08 / 59.01) - tutorial's inference. Text says ratios 0.2-0.8 while plotted points span ~12%-88%. Values are read from the plot (approx.) | ACC@0.5, higher is better | 保留比例从约 12% 到 88%，GAP 曲线始终在上方（读图近似值）。 |
| E26 | Table 8 VQA at ratio 0.5: LLaVA-v1.5-7B GQA 61.93/60.43/61.44, VizWiz 54.39/54.00/53.86, OKVQA 53.44/53.41/54.49; MiniGPTv2 GQA 59.56/57.38/57.60, VizWiz 56.04/55.91/56.15, OKVQA 57.99/57.07/57.65 (w/o / CLS-visual / +GAP). Paper: slight improvements in most cases. | p8 Table 8; p7-8 Sec.5.5 | LLaVA VizWiz slightly decreases with GAP (54.00 -> 53.86) | accuracy %, higher is better | 问答任务变化都在约 1 分以内，多数略升，LLaVA 的 VizWiz 略降。 |
| E27 | Conclusion frames the cause as a hypothesis ('hypothesizing that the issue stems from the misalignment'); evidence is the isolation experiment and GAP's recovery. | p8 Sec.6 | not applicable | not applicable | 论文把“位置编号错位”表述为由实验支持的主要原因（结论中称为假设）。 |
| E28 | Contributions: 5 models and 6 pruning methods (PruMerge, TRIM, four baselines). | p1-2 Sec.1 | not applicable | not applicable | 在 5 个模型、6 种剪枝方法上验证。 |
| E29 | Background (not from this paper): ACC@0.5 counts a prediction correct when IoU with the ground-truth box >= 0.5 (standard REC protocol); the paper only labels axes 'ACC@0.5'. | p1 Fig.1 axis label; external REC convention | background knowledge | higher is better | ACC@0.5：预测框与真值框 IoU ≥ 0.5 记为正确（领域惯例）。 |
| E30 | Background (not from this paper): Rotary position embedding rotates query/key feature pairs by angle m*theta_i so that the attention dot product depends only on the position difference (Su et al., RoFormer, 2021). The paper only states that GAP adjusts the rotary embedding function's position IDs. | p4 Sec.4.3 (mention of rotary embedding); external: RoFormer arXiv 2104.09864 | background; dial periods on the slide are toy values | not applicable | 旋转位置编码（RoPE）：点积只取决于两个编号之差（背景知识，非本文内容）。 |
| E31 | Teaching interpretation: patches are numbered in raster (row-major) order before entering the LLM, so in a W-wide grid the ID difference to the next row is W; the tutorial draws each kept patch at the cell its ID corresponds to under this rule to visualise misalignment (not a model output). | p3-4 Sec.4.2.1 ('assigned position IDs based on their order'); p5 Fig.3a | tutorial interpretation; 12x12 grid stands for LLaVA's 24x24 | not applicable | 示意：逐行编号时，下一行同列的 token 编号相差一整行宽度。 |
| E32 | Illustrative elements (example image, 12x12 grid, pruning scores, ID-based patch layout, probe correctness pattern) are teaching demonstrations, not paper measurements. | not applicable | teaching demonstration | not applicable | 页面上标注“示意”的内容均为教学演示。 |
| E33 | Background (not from this paper): RoPE uses θᵢ = 10000^(−2i/d); LLaMA/Vicuna-7B attention heads have d = 128 (64 frequency pairs). Slide 11 computes s(Δ) = Σ cos(Δθᵢ)/64 with these values under the assumption q = k with all pairs (1, 0). | external background (RoFormer; LLaMA architecture) | background; q = k assumption is the tutorial's | not applicable | 标准 RoPE（d = 128，基数 10000）下，打分只依赖编号差（背景知识）。 |
| E34 | Prediction targets on slide 6: LLaVA-v1.5-7B, CLS-visual, 50 % tokens: GQA 61.93 → 60.43 (Table 8), RefCOCO val 56.14 → 15.34 (Table 5). | p7 Table 5; p8 Table 8 | same model and setting in both tables | accuracy %, higher is better | 保留 50% 时 GQA 61.93→60.43，RefCOCO val 56.14→15.34。 |
| E35 | Teaching example: in a 3 x 3 grid numbered row by row, p = r x W + c, so an ID difference of 3 means the cell directly below; for LLaVA-1.5 (24 x 24, from 336 / 14) the same difference is 24. | p3-4 Sec.4.2.1; p5 Fig.3a; extends E31 | tutorial interpretation; the paper gives no 3 x 3 example or this formula | not applicable | 3×3 示例：p = r × W + c，编号差 3 是正下方一格；LLaVA-1.5 每行 24 块，正下方差 24。 |
| E36 | 2 x 2 arrangement (tutorial's own): LLaVA-v1.5-7B RefCOCO val, no pruning 56.14, standard pruning 15.34, pruning + GAP 51.42, Δ 36.08 (Table 5); misalignment without pruning is qualitative (Fig. 2b has no table). 56.14 - 51.42 = 4.72 is computed by the tutorial; the Fig. 2 shift amount is not stated, so the mosaic uses a shift of 12 as an illustration. | p7 Table 5; p3 Fig.2b | one model and split only; the paper does not attribute 4.72 to content loss | ACC %, higher is better | 同样保留 50%，编号正确比编号错位高 36.08；与不剪枝差 4.72（后一条归因是我的理解）。 |
| E37 | Q&A: VQA relies less on positional relations and grounding is more sensitive to position IDs (authors' explanation, not separately proven); the paper does not compare retraining; Shikra + GAP reaches 54.4%; TRIM at 21% reaches 17.90 vs 56.14; Sec.6 still calls misalignment a hypothesis. | p3 Sec.4.2; p7-8 Sec.5.5; p4-5 Sec.4.3; p7 Table 5; p6 Table 3; p7 Table 6; p8 Sec.6 | answers restricted to what the paper states | not applicable | 问答页三问的回答都落到原文；论文没有比较的地方如实说明。 |
