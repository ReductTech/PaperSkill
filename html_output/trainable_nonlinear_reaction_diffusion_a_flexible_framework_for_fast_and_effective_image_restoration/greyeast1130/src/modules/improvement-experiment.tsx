import { useId, useState } from 'react';
import { Choices } from './workbench';
import './improvement-experiment.css';

interface Study {
  label: string;
  title: string;
  training: string;
  evaluation: string;
  relationship: string;
  sources: readonly { text: string; href: string }[];
}

const studies: readonly Study[] = [
  {
    label: 'DND',
    title: 'DND · 真实相机 RAW 基准',
    training: '在 400 张独立图像上合成高斯噪声，训练 10 个噪声档位的 TNRD。',
    evaluation: '真实 RAW 逐通道去噪，在线性 RAW 计分。直接去噪为 44.98 dB，加入方差稳定变换（VST）后为 45.69 dB。',
    relationship: '基准使用 CVPR 2015 版 TNRD 代码，按参考图残差估得的噪声标准差选取最接近的训练档位。',
    sources: [
      {
        text: 'Plötz 与 Roth，CVPR 2017 · §6 与表 3',
        href: 'https://openaccess.thecvf.com/content_cvpr_2017/papers/Plotz_Benchmarking_Denoising_Algorithms_CVPR_2017_paper.pdf#page=7',
      },
    ],
  },
  {
    label: 'SIDD',
    title: 'SIDD · 手机 RAW 基准',
    training: 'TNRD 使用已有的高斯去噪权重。',
    evaluation: '对手机 Bayer RAW 的各个颜色通道分别去噪。TNRD 在 RAW 域的平均 PSNR 为 42.77 dB。',
    relationship: '这是现有 TNRD 权重在真实 RAW 上的基准结果。配对 RAW 重训实验用的是 DnCNN，见 §5.3。',
    sources: [
      {
        text: 'Abdelhamed 等，CVPR 2018 · §§5.1–5.3 与表 1',
        href: 'https://openaccess.thecvf.com/content_cvpr_2018/papers/Abdelhamed_A_High-Quality_Denoising_CVPR_2018_paper.pdf#page=6',
      },
    ],
  },
  {
    label: '泊松 TNRD',
    title: '泊松 TNRD · 按噪声统计重训',
    training: '按泊松噪声统计重新学习滤波器和影响函数。早期稿在自然图像上合成泊松噪声。',
    evaluation: '早期稿用合成泊松噪声图像测试。迁移到真实相机 RAW 的效果还需要单独评估。',
    relationship: 'Feng 等保留 TNRD 的逐阶段扩散结构，为泊松数据项采用近端梯度更新。',
    sources: [
      { text: 'Feng 等，IEEE TCYB 2018 · 正式摘要', href: 'https://pubmed.ncbi.nlm.nih.gov/28644816/' },
      { text: 'Feng 与 Chen · 早期稿 §IV', href: 'https://arxiv.org/pdf/1510.02930v1#page=5' },
    ],
  },
  {
    label: 'Unprocessing',
    title: 'Unprocessing · 为 Bayer RAW 合成训练对',
    training: '把互联网照片逆向转换为 Bayer RAW，再加入信号相关的散粒噪声和信号无关的读出噪声，构造训练对。',
    evaluation: '去噪前后的图像均为 Bayer RAW。在真实 DND 上，以 RAW 域损失训练的版本得到 48.89 dB。',
    relationship: '它用独立的 U-Net 做 RAW 去噪。同一张对照表列出 TNRD+VST 的 45.70 dB，差距涵盖网络、训练数据和处理流程等多项变化。',
    sources: [
      {
        text: 'Brooks 等，CVPR 2019 · §§3–5 与表 1',
        href: 'https://openaccess.thecvf.com/content_CVPR_2019/papers/Brooks_Unprocessing_Images_for_Learned_Raw_Denoising_CVPR_2019_paper.pdf#page=7',
      },
    ],
  },
];

const studyLabels = studies.map(({ label }) => label);

export function ImprovementExperiment() {
  const [selected, setSelected] = useState(0);
  const study = studies[selected];
  const headingId = useId();

  return (
    <div className="improvement-experiment">
      <Choices label="选择研究" items={studyLabels} value={selected} onChange={setSelected} />
      <article className="improvement-study" aria-labelledby={headingId}>
        <h5 id={headingId} aria-live="polite" aria-atomic="true">{study.title}</h5>
        <dl className="improvement-evidence">
          <div>
            <dt>训练数据</dt>
            <dd>{study.training}</dd>
          </div>
          <div>
            <dt>评测设置</dt>
            <dd>{study.evaluation}</dd>
          </div>
          <div>
            <dt>与 TNRD 的关系</dt>
            <dd>{study.relationship}</dd>
          </div>
        </dl>
        <div className="improvement-sources">
          {study.sources.map(({ text, href }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer">{text}</a>
          ))}
        </div>
      </article>
    </div>
  );
}
