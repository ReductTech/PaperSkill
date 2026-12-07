import { useId } from 'react';
import { Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import { Latex } from '../components/Latex';
import { SampleIllustration } from './cocoop-sample-art';
import { LabLock, baseContext, fixedContext, offsetFor, vectorFor, formatPair as format, type PromptSample as Sample } from './cocoop-condition-lab';
import './cocoop-condition-lab.css';

const signed = (value: number) => (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(2);
const comparisons = [
  {sample:'bird', slot:0, title:'记下鸟图的位置 1', detail:'看两行最左侧。CoOp 存着 (0.26, 0.48)，CoCoOp 根据鸟图算出 (0.32, 0.52)。', action:'保持位置，换成花图'},
  {sample:'flower', slot:0, title:'换图，继续看位置 1', detail:'CoOp 的两条短线停在原处。CoCoOp 的偏移换成 (−0.10, +0.15)，位置 1 随之移到 (0.10, 0.75)。', action:'保持花图，检查位置 3'},
  {sample:'flower', slot:2, title:'换位置，核对同一份偏移', detail:'位置 3 从 (0.70, 0.35) 移到 (0.60, 0.50)。它的起点不同，加上的仍是这张花图的 (−0.10, +0.15)。'},
] as const;

type SlotSelection = {
  index: number;
  inspect: (index: number) => void;
  panelId: string;
};

function ContextRibbon({ sample, slot, selection }: { sample: Sample; slot: number; selection?: SlotSelection }) {
  return <div className="cl-context-ribbon" role="group" aria-label={selection ? '选择一个 CoCoOp 上下文位置查看数值' : '不随输入图像变化的四个上下文'}>
    {baseContext.map((_, index) => {
      const values = selection ? vectorFor(sample, index) : fixedContext[index];
      const label = `位置 ${index + 1}：${format(values)}`;
      const content = <>
        <span className="cl-context-symbol">位置 {index + 1}</span>
        <span className="cl-signal-pair" aria-hidden="true">{values.map((value, row) => <span className="cl-signal-track" key={row}>
          <span className="cl-signal-fill" style={{ transform: `scaleX(${value})` }} />
          {selection && <span className="cl-base-mark" style={{ left: `${baseContext[index][row] * 100}%` }} />}
          <i className="cl-signal-tip" style={{ left: `${value * 100}%` }} />
        </span>)}</span>
        <span className="cl-cell-reading">{format(values)}</span>
      </>;
      return selection
        ? <button key={index} type="button" className="cl-context-cell" aria-label={label}
            aria-pressed={selection.index === index} aria-controls={selection.panelId}
            onClick={() => selection.inspect(index)}>{content}</button>
        : <div key={index} className="cl-context-cell" data-aligned={slot === index} aria-label={label}>{content}</div>;
    })}
  </div>;
}

function OffsetDistributor() {
  return <svg className="cl-offset-distributor" viewBox="0 0 400 25" preserveAspectRatio="none" aria-hidden="true">
    <path d="M200 0V8M50 25V14Q50 8 56 8H344Q350 8 350 14V25M150 8V25M250 8V25" />
    <g className="cl-fanout">
      {[50, 150, 250, 350].map(x => {
        const end = x < 200 ? x + 6 : x - 6;
        return <path key={x} pathLength="1" d={`M200 0V8H${end}Q${x} 8 ${x} 14V25`}/>;
      })}
    </g>
  </svg>;
}

function SlotComparison({ sample, slot, panelId }: { sample: Sample; slot: number; panelId: string }) {
  return <section id={panelId} className="cl-slot-inspector cl-image-comparison" aria-label="所选位置的条件向量" aria-live="polite" aria-atomic="true">
    <div className="cl-capture-heading">
      <strong>位置 {slot + 1} 的向量加法</strong>
      <span>每对数字依次对应上、下两条线</span>
    </div>
    <table className="cl-equation-table">
      <thead><tr><th scope="col">输入图像</th><th scope="col">基础向量</th><th scope="col">共享偏移 π</th><th scope="col">条件向量</th></tr></thead>
      <tbody className="cl-capture-pair" data-active={sample}>
        {(['bird', 'flower'] as const).map(kind => <tr className="cl-capture-item" key={kind} data-current={kind === sample}>
          <th scope="row"><span>{kind === 'bird' ? '鸟图' : '花图'}</span><span className="cl-current-marker">{kind === sample ? '当前' : ''}</span></th>
          <td data-caption="基础向量">{format(baseContext[slot])}</td>
          <td data-caption="共享偏移"><i aria-hidden="true">+</i>({offsetFor(kind).map(signed).join(', ')})</td>
          <td data-caption="条件向量"><i aria-hidden="true">=</i><b>{format(vectorFor(kind, slot))}</b></td>
        </tr>)}
      </tbody>
    </table>
  </section>;
}

export function CoCoOpChangeImage() {
  const [sample, setSample] = useMemoryState<Sample>('cocoop-prompt-comparison-v4', 'bird');
  const [slot, inspectSlot] = useMemoryState('cocoop-prompt-inspected-slot', 0);
  const panelId = useId();
  const name = sample === 'bird' ? '鸟' : '花';
  const delta = offsetFor(sample);
  const comparison = comparisons.findIndex(item => item.sample === sample && item.slot === slot);
  const showComparison = (next: number) => {
    setSample(comparisons[next].sample);
    inspectSlot(comparisons[next].slot);
  };
  const changeImage = () => setSample(current => current === 'bird' ? 'flower' : 'bird');
  const reset = () => {
    setSample('bird');
    inspectSlot(0);
  };
  return <Widget><div className="cl-comparison" data-sample={sample} data-playback="fixed">
    <div className="cl-comparison-shell">
      <LabSteps label="同一位置的换图实验" steps={comparisons} index={comparison} onChange={showComparison}/>
      <header className="cl-shared-input">
        <div className="cl-input-art" aria-hidden="true">{(['bird', 'flower'] as const).map((kind, index) => <div className="cl-input-layer" data-active={sample === kind} key={kind}><SampleIllustration sample={index} /></div>)}</div>
        <div className="cl-input-caption"><span>当前输入</span><strong>{name}的图像</strong></div>
        <button type="button" className="cl-switch-image" onClick={changeImage} aria-label={`换成${sample === 'bird' ? '花' : '鸟'}的图像`}><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 6h13m-3-3 3 3-3 3M17 14H4m3 3-3-3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>换成{sample === 'bird' ? '花' : '鸟'}的图像</button>
        <button type="button" className="cl-reset" disabled={sample === 'bird' && slot === 0} onClick={reset}>恢复鸟图和位置 1</button>
        <div className="cl-input-conditions"><span><LabLock />推理时参数固定</span><span>候选名称<span className="cl-ending-names">bird · flower · car</span></span></div>
      </header>
      <div className="cl-comparison-tracks">
        <section className="cl-method-track cl-fixed-track" aria-label="CoOp 固定提示对照">
          <header className="cl-method-heading"><h4>CoOp</h4><span><LabLock />上下文不变</span></header>
          <div className="cl-method-cause">读取训练后保存的四个向量</div>
          <div className="cl-ribbon-area"><ContextRibbon sample={sample} slot={slot} /></div>
        </section>
        <section className="cl-method-track cl-conditional-track" aria-label="CoCoOp 图像条件提示对照">
          <header className="cl-method-heading"><h4>CoCoOp</h4><span><i aria-hidden="true" />上下文随图变化</span></header>
          <div className="cl-method-cause"><span className="cl-meta-path" title="图像编码器先得到图像特征 x，Meta-Net 再由 x 生成共享偏移 π">x <i>→</i> Meta-Net <i>→</i> π</span><strong className="cl-offset-value" key={sample} title="这个二维偏移被同样加到四个上下文上">({signed(delta[0])}, {signed(delta[1])})</strong></div>
          <div className="cl-ribbon-area"><OffsetDistributor /><ContextRibbon sample={sample} slot={slot} selection={{index: slot, inspect: inspectSlot, panelId}} /></div>
        </section>
      </div>
      <div className="cl-reading-key"><span>点选任一位置，核对鸟图与花图的两组加法。</span><span className="cl-key-symbols"><i className="cl-key-base" aria-hidden="true" />基础值<i className="cl-key-dot" aria-hidden="true" />当前值</span></div>
      <SlotComparison sample={sample} slot={slot} panelId={panelId} />
    </div>
    <details className="cl-comparison-numbers"><summary>核对数值：四个位置如何加上同一份 π？</summary><div className="cl-numeric-intro"><span title="v_m 是 CoCoOp 的第 m 个基础上下文；π(x) 是当前图像生成的共享偏移；v_m(x) 是调整后的条件上下文"><Latex tex={String.raw`v_m(x) = v_m + \pi(x)`} /></span><strong>当前 π = {format(delta)}</strong></div><div className="cl-number-scroll"><table><thead><tr><th scope="col">位置</th><th scope="col">CoOp 固定值</th><th scope="col">CoCoOp 基础值</th><th scope="col">CoCoOp 当前值</th></tr></thead><tbody>{baseContext.map((base, index) => <tr key={index}><th scope="row">{index + 1}</th><td>{format(fixedContext[index])}</td><td>{format(base)}</td><td>{format(vectorFor(sample, index))}</td></tr>)}</tbody></table></div><p>两条短线表示向量的两个示意分量。CoOp 与 CoCoOp 各自学习参数，两路数值不能理解为同一组训练结果。</p></details>
    <p className="cl-comparison-note">插画和二维数值用来演示向量加法。真实模型的偏移由 Meta-Net 生成，不同图像也可能产生相同偏移。依据：论文 p.4 §3.2、图 2。</p>
  </div></Widget>;
}
