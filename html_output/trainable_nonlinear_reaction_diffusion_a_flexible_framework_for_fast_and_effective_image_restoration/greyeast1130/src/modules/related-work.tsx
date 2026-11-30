import { useId, useState } from 'react';
import { Choices, Feedback } from './workbench';
import './related-work.css';

const papers = [
  {
    name: 'CSF',
    axis: '逐阶段更新',
    detail: 'Schmidt 与 Roth 学习滤波器和收缩函数。级联中的每一级先收缩滤波响应，再用二次子问题更新整幅图像。',
    tnrd: 'TNRD 同样为各级学习滤波器和非线性函数，并将扩散项与反应项合成一次显式更新。',
    question: '在相近的参数量下，哪个更新形式更早达到指定误差？',
    test: '统一训练图、噪声级和测试图，在同一硬件上测到达同一 PSNR 所需的时间。',
    source: 'https://openaccess.thecvf.com/content_cvpr_2014/papers/Schmidt_Shrinkage_Fields_for_2014_CVPR_paper.pdf',
  },
  {
    name: 'DnCNN',
    axis: '预测目标',
    detail: 'DnCNN 用前馈卷积网络预测带噪观测与干净图像之间的残差，再从观测减去该残差。',
    tnrd: '固定噪声级的 DnCNN 可作判别式基线。TNRD 将总修正分成多级，每一级都保留显式的扩散项和反应项。',
    question: '两个模型面对相同的细纹理时，去掉的成分有何不同？',
    test: '用一致的训练图和固定高斯噪声级训练两者。在相同的带噪测试图上对照 PSNR，并和真实噪声残差比较，检查纹理是否被一起抹掉。',
    source: 'https://arxiv.org/abs/1608.03981',
  },
  {
    name: 'FFDNet',
    axis: '噪声级条件',
    detail: 'FFDNet 把噪声标准差图（σ 图）作为额外输入。同一组模型权重可以处理全图恒定或随位置变化的 σ 设定。',
    tnrd: '前一章的 DND 对照用整块图像的一个噪声级来选择 TNRD 模型。FFDNet 的输入图则可以给不同位置指定不同值。',
    question: '在同一张空间变噪图上，提供局部噪声级有多少收益？',
    test: '固定 FFDNet 权重，分别输入已知的噪声级分布图和它的均值常量图。比较各区的 PSNR，并把按全局噪声级选出的 TNRD 作为参照。',
    source: 'https://arxiv.org/abs/1710.04026',
  },
  {
    name: 'Unprocessing',
    axis: 'RAW 训练数据',
    detail: 'Brooks 等人近似逆转相机处理，从普通照片合成传感器 RAW，再加入信号相关噪声。他们还在训练损失中考虑传感器读数之后的图像处理。',
    tnrd: 'TNRD 的原文去噪实验使用合成高斯噪声。迁移到真实 RAW 时，可单独检验训练噪声模型的作用。',
    question: '信号相关噪声能否改善 TNRD 对未见相机的泛化？',
    test: '固定干净 RAW 图、TNRD 架构、训练步数和整体噪声强度，只改变噪声方差是否随信号变化。用留出相机的同一批配对 RAW 比较线性域 PSNR。',
    source: 'https://openaccess.thecvf.com/content_CVPR_2019/html/Brooks_Unprocessing_Images_for_Learned_Raw_Denoising_CVPR_2019_paper.html',
  },
] as const;

const paperNames = papers.map(({ name }) => name);

export function RelatedWork() {
  const [selection, setSelection] = useState(0);
  const headingId = useId();
  const paper = papers[selection];

  return (
    <div className="related-work">
      <Choices label="选择相关工作" items={paperNames} value={selection} onChange={setSelection} />
      <section className="related-work-evidence" aria-labelledby={headingId}>
        <header>
          <h5 id={headingId}>{paper.name} · {paper.axis}</h5>
          <a href={paper.source} target="_blank" rel="noreferrer" aria-label={'阅读 ' + paper.name + ' 原文（新标签页）'}>
            阅读原文
          </a>
        </header>
        <dl>
          <div>
            <dt>论文做法</dt>
            <dd>{paper.detail}</dd>
          </div>
          <div>
            <dt>TNRD 对照</dt>
            <dd>{paper.tnrd}</dd>
          </div>
        </dl>
      </section>
      <Feedback>
        <strong>{paper.question}</strong>
        <div>{paper.test}</div>
      </Feedback>
    </div>
  );
}
