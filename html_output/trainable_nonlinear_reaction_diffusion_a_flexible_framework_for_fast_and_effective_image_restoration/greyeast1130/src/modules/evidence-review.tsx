import { useState } from 'react';
import { Choices } from './workbench';
import './evidence-review.css';

const issues = [
  {
    name: 'RAW 跨相机泛化',
    title: '改变训练噪声，能缩小与 BM3D 在未见相机上的差距吗？',
    problem: '在 DND 的直接线性 RAW 去噪评测中，高斯噪声训练的 TNRD 得到 44.98 dB，BM3D 得到 46.63 dB，相差 1.65 dB。',
    improvement: '保留 TNRD 的反应扩散结构，只改训练噪声。在同一批干净 RAW 上，一组添加固定方差的高斯噪声，另一组添加方差随信号强度变化的噪声，用 ax + b 近似模拟 RAW 噪声。x 是干净像素强度，a 和 b 只用训练相机的数据估计。',
    test: '匹配两组训练噪声的平均方差，采用相同的 Bayer 通道处理和训练设置。每次留出一整台相机做测试，在同一批线性 RAW 上比较两组 TNRD 和 BM3D。三组按同一规则计分，需要噪声级时使用同样可获得的噪声信息。',
    criterion: '对每张图，用 BM3D 的 PSNR 分别减去两个 TNRD 模型的 PSNR，再按相机汇总。若信号相关噪声训练让这个差值变小，就支持这项改动在该未见相机上缩小了差距。',
    sources: [
      { label: 'DND 表 3', url: 'https://openaccess.thecvf.com/content_cvpr_2017/papers/Plotz_Benchmarking_Denoising_Algorithms_CVPR_2017_paper.pdf#page=7' },
      { label: 'RAW 噪声模型', url: 'https://openaccess.thecvf.com/content_CVPR_2019/papers/Brooks_Unprocessing_Images_for_Learned_Raw_Denoising_CVPR_2019_paper.pdf#page=2' },
    ],
  },
  {
    name: '固定阶段数',
    title: '能否按图像决定什么时候停止？',
    problem: '原论文的模型预设去噪阶段数。图 4 的单张示例里，第 2 阶段的 PSNR 是 28.40 dB，第 3 阶段降到 28.18 dB，说明中间阶段的质量可能波动。',
    improvement: '尝试自适应早停。每个候选停止点都检查相邻阶段输出的变化量，小于阈值就提前结束。用验证集选阈值，并预先定下可接受的质量损失。',
    test: '用同一模型和权重，在同一设备、同一批带噪图上比较固定跑完和自适应早停。记录 PSNR、实际执行阶段数和端到端耗时，把早停判断也计入耗时。',
    criterion: '如果质量损失在预设范围内，同时耗时确实减少，就支持早停。还要检查个别图有没有因提前停止而残留明显噪声。',
    sources: [{ label: 'TNRD 原文图 4', url: 'https://arxiv.org/pdf/1508.02848#page=7' }],
  },
  {
    name: '局部滤波范围',
    title: '强噪声下，能否利用更大范围的结构信息？',
    problem: '原版 TNRD 在单一尺度上用小卷积核提取局部响应。多阶段能逐步扩大感受野，但在强噪声下，仅靠局部线索仍可能留下伪影。',
    improvement: '将图像建成多尺度金字塔，让较粗尺度提供更大范围的结构信息，较细尺度保留边缘。Feng 等人的多尺度 TNRD 已在合成高斯和泊松噪声上验证过这条路线。',
    test: '用相同的训练图和噪声条件对比单尺度、多尺度 TNRD。增加一个计算成本相近的单尺度大卷积核对照，比较 PSNR、伪影和耗时。',
    criterion: '如果多尺度在相近耗时下仍能减少强噪声图的伪影，就有理由把收益归于多尺度结构。这项改进在真实 RAW 上的收益可再单独验证。',
    sources: [{ label: '多尺度 TNRD 论文', url: 'https://epubs.siam.org/doi/10.1137/16M1093707' }],
  },
];

const issueNames = issues.map(issue => issue.name);

export function EvidenceReview() {
  const [selected, setSelected] = useState(0);
  const issue = issues[selected];

  return (
    <div className="evidence-review">
      <Choices label="选择 TNRD 的问题" items={issueNames} value={selected} onChange={setSelected} />
      <article className="evidence-review-card" aria-label={issue.name}>
        <h5 aria-live="polite">{issue.title}</h5>
        <dl>
          <div><dt>问题</dt><dd>{issue.problem}</dd></div>
          <div><dt>可能的改进</dt><dd>{issue.improvement}</dd></div>
          <div><dt>怎么验证</dt><dd>{issue.test}</dd></div>
          <div><dt>如何判断</dt><dd>{issue.criterion}</dd></div>
        </dl>
        <div className="evidence-review-source">
          {issue.sources.map(source => (
            <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
          ))}
        </div>
      </article>
    </div>
  );
}
