import type { CSSProperties } from 'react';
import type { WidgetProps } from './registry';
import { Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import './cocoop-experiment-plates.css';

type BatchState = {
  images: number;
  classes: number;
  last: 'image' | 'class' | 'preset' | null;
};
const initial: BatchState = { images: 1, classes: 3, last: null };
const countSteps = [
  { batch: initial, title: '先数一张图的提示', detail: '三个类名各接上一份上下文，两边都编码 3 条提示。再放入一张图，哪一边可以复用这一行？', action: '放入第二张图' },
  { batch: { images: 2, classes: 3, last: 'image' }, title: '第二张图带来一整行', detail: 'CoOp 仍是 3 条，第二行直接复用。CoCoOp 要为第二张图生成自己的提示，共 6 条。', action: '增加第四个类别' },
  { batch: { images: 2, classes: 4, last: 'class' }, title: '新类别带来一整列', detail: '新列里，CoOp 新增 1 条，CoCoOp 为两张图各新增 1 条。现在两边分别要编码 4 条和 8 条。', action: '试算 8 张图、100 类' },
  { batch: { images: 8, classes: 100, last: 'preset' }, title: '放大批次，再看差距', detail: '100 个类名对应 100 条固定提示。逐图生成时，同一批次要编码 8 × 100 = 800 条。虚线格标出可跨图复用的位置。' },
] satisfies { batch: BatchState; title: string; detail: string; action?: string }[];
const format = (n: number) => n.toLocaleString('en-US');

function visibleIndices(count: number) {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  return [1, 2, 3, 0, count];
}

function PromptMatrix({ conditional, state }: { conditional: boolean; state: BatchState }) {
  const { images, classes, last } = state;
  const rows = visibleIndices(images), cols = visibleIndices(classes);
  const count = classes * (conditional ? images : 1);
  return <div className="cp9-panel" data-conditional={conditional}>
    <header><span>{conditional ? 'CoCoOp' : 'CoOp'}</span><span>{conditional ? '每图生成' : '跨图共用'}</span></header>
    <div className="cp9-reading"><strong>{format(count)}</strong><span>条提示</span></div>
    <div className="cp9-grid" aria-hidden="true" style={{ '--cols': cols.length } as CSSProperties}>
      <div className="cp9-grid-row cp9-columns"><span>图／类</span>{cols.map(col => <span key={col}>{col === classes && classes > 5 ? '末' : col || '…'}</span>)}</div>
      {rows.map(row => <div className="cp9-grid-row" key={row}>
        <span className="cp9-row-id">{row ? '图' + row : '⋮'}</span>
        {cols.map(col => !col || !row
          ? <span key={col} className="cp9-ellipsis">{!row ? '⋮' : '…'}</span>
          : <i key={col} className="cp9-cell" data-reused={!conditional && row > 1} data-new={last === 'image' && row === images || last === 'class' && col === classes} />)}
      </div>)}
    </div>
    <div className="cp9-equation">{conditional ? images + ' 组 × ' + format(classes) + ' 类' : '1 组 × ' + format(classes) + ' 类'}</div>
  </div>;
}

export function CoCoOpCompute(_props: WidgetProps) {
  const [state, setState] = useMemoryState<BatchState>('compute-prompt-plate-v1', initial);
  const { images, classes, last } = state;
  const stepIndex = countSteps.findIndex(({ batch }) => batch.images === images && batch.classes === classes);
  const feedback = last === 'image'
    ? `加入图${images} 后，CoOp 直接复用第一行，新增 0 条。CoCoOp 的上下文随图像变化，新添一行 ${format(classes)} 条提示。`
    : last === 'class'
      ? `追加第 ${format(classes)} 个类别后，CoOp 只需多编码 1 条。CoCoOp 要把这个类名接到每张图各自的上下文上，共增加 ${images} 条。`
      : last === 'preset'
        ? `当前有 ${images} 张图、${format(classes)} 个类别。CoOp 共用一组，CoCoOp 需要 ${images} 组。`
        : '现在只有一张图，各方法都需要三条。试着加入第二张图，观察新增的一行。';
  return <Widget><section className="cp9-lab" aria-label="提示序列的复用实验">
    <p className="cp9-intro">每一格对应一张图和一个候选类。<strong>实心格需要编码一条完整提示</strong>，例如「上下文＋鸟」。虚线格直接复用已有的文本特征。</p>
    <LabSteps label="逐行逐列数提示" steps={countSteps} index={stepIndex} onChange={next => setState(countSteps[next].batch)} />
    <div className="cp9-plate">
      <div className="cp9-tools">
        <div className="cp9-size"><b>{images}</b> 张图 <span>×</span> <b>{format(classes)}</b> 个类</div>
        <div className="cp9-actions">
          <button type="button" className="cp9-add" disabled={images >= 32} onClick={() => setState(s => ({ ...s, images: Math.min(32, s.images + 1), last: 'image' }))}><span aria-hidden="true">＋</span> 加入一张图</button>
          <button type="button" disabled={classes >= 1000} onClick={() => setState(s => ({ ...s, classes: Math.min(1000, s.classes + 1), last: 'class' }))}><span aria-hidden="true">＋</span> 加入一个类别</button>
        </div>
      </div>
      <div className="cp9-matrices"><PromptMatrix conditional={false} state={state} /><PromptMatrix conditional state={state} /></div>
      {stepIndex < 0 && <p className="cp9-verdict" role="status" aria-atomic="true">{feedback}</p>}
    </div>
    <div className="cp9-presets"><span>也可直接比较</span>
      <button type="button" onClick={() => setState(initial)}>1 张图 × 3 类</button>
      <button type="button" onClick={() => setState({ images: 8, classes: 100, last: 'preset' })}>8 张图 × 100 类</button>
      <button type="button" onClick={() => setState({ images: 32, classes: 1000, last: 'preset' })}>32 张图 × 1,000 类</button>
    </div>
    <details className="cp9-detail"><summary>从序列条数能推断实际耗时吗？</summary><p>这里固定模型参数，只数当前批次中文本编码器要处理的不同提示。实际耗时还受并行、分批和硬件影响。论文在 CoCoOp 训练中使用批大小 1，训练 10 轮。推理时 CoOp 的固定文本特征可以跨图复用；训练更新了提示后，需重新计算。</p><p>依据：论文 p.5 训练设置、p.8 §5。</p></details>
  </section></Widget>;
}
