import { useState, type CSSProperties } from 'react';
import { SampleIllustration } from '../modules/cocoop-sample-art';
import { useMotionEnabled } from '../modules/cocoop-motion';
import './Overview.css';

const methods = [
  ['CLIP', '手写提示'], ['CoOp', '固定提示'], ['CoCoOp', '条件提示'],
] as const;
const measures = [
  { id: 'base', label: '只看训练类', title: '训练类准确率', scores: [69.34, 82.69, 80.47],
    finding: 'CoOp 排第一。换成条件提示后，CoCoOp 的训练类准确率下降了 2.22 个百分点。' },
  { id: 'new', label: '只看新类', title: '新类准确率', scores: [74.22, 63.22, 71.69],
    finding: '手写提示的 CLIP 排第一。CoCoOp 比 CoOp 提高了 8.47 个百分点，仍比 CLIP 低 2.53 个百分点。' },
  { id: 'both', label: '兼顾两者', title: '两项准确率的调和平均 H', scores: [71.70, 71.66, 75.83],
    finding: 'CoCoOp 排第一。调和平均会受较低一项牵制。兼顾训练类和新类时，条件提示得分最高。' },
] as const;

function PromptStrip({ sample }: { sample: 'bird' | 'flower' }) {
  return <div className={'overview-prompt overview-prompt-' + sample}>
    <div className="overview-beads" aria-hidden="true">
      {[0, 1, 2, 3].map((slot) => <span className="overview-cell" key={slot}>
        <i className="overview-base"/><i className="overview-dot"/>
      </span>)}
    </div>
    <span className="overview-end">+ 鸟</span>
  </div>;
}

function Mechanism({ motion }: { motion: boolean }) {
  return <section className="overview-mechanism" aria-labelledby="overview-mechanism-title">
    <h2 id="overview-mechanism-title">让提示先看一眼照片</h2>
    <p>CoCoOp 给每张图算一份调整量，加到四个提示位置上，再接上候选名字。</p>
    <div className="overview-flow" data-motion={motion ? 'on' : 'off'} role="img"
      aria-label="鸟图和花图经过同一个小网络，各自产生一份调整量。同一行的四个提示位置一起调整，两行末尾的候选名都是鸟。">
      <span className="overview-flow-head">输入图像</span>
      <span className="overview-flow-head">生成调整量</span>
      <span className="overview-flow-head">调整提示，再接名字</span>
      <div className="overview-route overview-route-bird" aria-hidden="true"><i/></div>
      <div className="overview-route overview-route-flower" aria-hidden="true"><i/></div>
      <div className="overview-specimen overview-specimen-bird"><SampleIllustration sample={0}/></div>
      <div className="overview-specimen overview-specimen-flower"><SampleIllustration sample={1}/></div>
      <div className="overview-network"><span>同一个</span><b>小网络</b><small>Meta-Net</small></div>
      <PromptStrip sample="bird"/><PromptStrip sample="flower"/>
    </div>
    <p className="overview-figure-note">图示中，两行都在测试候选“鸟”。输入图像不同，<strong>同一个名字前面的提示也会不同</strong>。</p>
  </section>;
}

function Evidence() {
  const [selected, setSelected] = useState(2);
  const measure = measures[selected];
  const high = Math.max(...measure.scores);
  return <section className="overview-evidence" aria-labelledby="overview-evidence-title">
    <h2 id="overview-evidence-title">更在意哪一类照片？</h2>
    <div className="overview-goals" role="group" aria-label="选择评估目标">
      {measures.map((item, i) => <button type="button" key={item.id} aria-pressed={selected===i}
        aria-controls="overview-comparison" onClick={() => setSelected(i)}>{item.label}</button>)}
    </div>
    <div id="overview-comparison" className="overview-comparison" role="group" aria-label={measure.title+'，百分比'}>
      <div className="overview-scale-title">{measure.title}<span>（%）</span></div>
      <div className="overview-axis" aria-hidden="true">
        {[60, 65, 70, 75, 80, 85].map(mark => <span key={mark}>{mark}</span>)}
      </div>
      {methods.map(([method, description], i) => {
        const score = measure.scores[i];
        return <div key={method} className="overview-score" data-leading={score===high}>
          <span className="overview-method"><b>{method}</b><small>{description}</small></span>
          <div className="overview-scale" aria-hidden="true"><i style={{left: ((score-60)/25*100)+'%'} as CSSProperties}/></div>
          <strong>{score.toFixed(2)}<span className="overview-sr">%</span></strong>
        </div>;
      })}
    </div>
    <p className="overview-finding" role="status" aria-live="polite">{measure.finding}</p>
    <small className="overview-source">论文表 1(a)，11 个数据集平均。两种学习提示的方法每个训练类使用 16 张标注图。</small>
  </section>;
}

export function Overview() {
  const motion = useMotionEnabled();
  return <section className="study-overview" aria-labelledby="overview-title">
    <header className="overview-intro">
      <span>论文速览</span>
      <h1 id="overview-title">学过的提示，能认新类别吗？</h1>
      <p>模型通过比较照片和候选文字来识别类别。CoOp 用少量标注图学出一套固定提示，在训练过的类别上表现很好，换到新类别却容易退步。<strong>CoCoOp 让提示随当前照片调整。</strong></p>
    </header>
    <div className="overview-spread"><Mechanism motion={motion}/><Evidence/></div>
  </section>;
}
