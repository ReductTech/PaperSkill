import './cocoop-late-labs.css';
import type { WidgetProps } from './registry';
import { Choice, Widget, useMemoryState, colors } from './cocoop-kit';
import { EvidenceChart } from './cocoop-evidence-chart';
import { AnswerFeedback } from './cocoop-answer-feedback';
import { LabSteps } from './LabSteps';

type Metric = 'base' | 'fresh' | 'harmonic';
type DatasetKey = 'average' | 'imagenet' | 'pets' | 'aircraft';
type Scores = [number, number, number];
const data: Record<DatasetKey, { name: string; locator: string; scores: [Scores, Scores, Scores] }> = {
  average: { name: '11 数据集平均', locator: '表1(a)', scores: [[69.34, 74.22, 71.70], [82.69, 63.22, 71.66], [80.47, 71.69, 75.83]] },
  imagenet: { name: 'ImageNet', locator: '表1(b)', scores: [[72.43, 68.14, 70.22], [76.47, 67.88, 71.92], [75.98, 70.43, 73.10]] },
  pets: { name: 'OxfordPets', locator: '表1(d)', scores: [[91.17, 97.26, 94.12], [93.67, 95.29, 94.47], [95.20, 97.69, 96.43]] },
  aircraft: { name: 'FGVCAircraft · 反例', locator: '表1(h)', scores: [[27.19, 36.29, 31.09], [40.44, 22.30, 28.75], [33.41, 23.71, 27.74]] },
};
const resultSteps = [
  { dataset: 'average', metric: 'harmonic', title: '先看 11 个数据集的整体表现', detail: '看 H 一行，CoCoOp 比 CoOp 高 4.17 个百分点。如果保持这个指标，只换到飞机数据集，优势还在吗？', action: '固定 H，换到飞机数据集' },
  { dataset: 'aircraft', metric: 'harmonic', title: '在飞机数据集里，差值变号了', detail: '同样比较 H，CoCoOp 现在低 1.01 个百分点。把 H 拆回训练类和新类，找出哪一项拖低了它。', action: '拆开 H，先看训练类' },
  { dataset: 'aircraft', metric: 'base', title: '训练类少了 7.03 个百分点', detail: '在训练类别上，CoOp 得到 40.44%，CoCoOp 得到 33.41%。接着用同一数据集检查新类别。', action: '换到同一数据集的新类' },
  { dataset: 'aircraft', metric: 'fresh', title: '新类有进步，综合成绩仍下降', detail: '新类从 22.30% 升到 23.71%，多了 1.41 个百分点。结合上一步的训练类成绩，两项算出的 H 从 28.75% 降到 27.74%。' },
] satisfies { dataset: DatasetKey; metric: Metric; title: string; detail: string; action?: string }[];
const methods = [{ id: 'clip', name: 'CLIP', color: colors.blue }, { id: 'coop', name: 'CoOp', color: colors.orange }, { id: 'cocoop', name: 'CoCoOp', color: colors.green }];
const metricNames: Record<Metric, string> = { base: '训练类别 Base', fresh: '新类别 New', harmonic: '调和平均 H' };
const index: Record<Metric, number> = { base: 0, fresh: 1, harmonic: 2 };
const signed = (value: number) => (value > 0 ? '+' : '') + value.toFixed(2);
const metricHelp: Record<Metric, string> = {
  base: '只让训练类别互相竞争，检查在这些类别上的识别表现。Base高，不自动代表新类也高。',
  fresh: '只在未参与下游训练的新类别中选择。测试时知道类别名字，但没有用这些类别的图像适配提示。',
  harmonic: 'H把分别测试的Base和New合成一个平衡分数，较低的一项会拉低H。它不是旧类与新类共同竞争的准确率。',
};
const interpretations: Record<DatasetKey, Record<Metric, string>> = {
  average: {
    base: '平均Base最高的是CoOp。CoCoOp低2.22个百分点，但还要切到New看另一面，不能只凭旧类成绩判断泛化。',
    fresh: '平均New最高的仍是CLIP。CoCoOp相对CoOp恢复了8.47个百分点，但还落后CLIP 2.53个百分点：改善短板，并不等于完全消除短板。',
    harmonic: '平均H最高的是CoCoOp。这组结果中，它的Base比CoOp略低，New明显更高，两项合起来的平衡更好；这不是所有数据集都会出现的结果。',
  },
  imagenet: {
    base: 'ImageNet的Base中，CoOp比CoCoOp高0.49个百分点。接着看New，才能判断这个差别是否伴随更好的新类表现。',
    fresh: '这里CoCoOp的New既超过CoOp，也超过CLIP，是条件提示表现好的一个例子；不要把单个数据集的结果推广到全部数据集。',
    harmonic: '与CoOp相比，CoCoOp的Base低0.49个百分点、New高2.55个百分点，H为73.10%。这里的综合取舍有利于CoCoOp。',
  },
  pets: {
    base: 'OxfordPets中，CoCoOp的Base也最高。这说明“基础类精度会下降”是多数数据集的现象，并不是每个数据集的必然代价。',
    fresh: 'OxfordPets的新类结果中，CoCoOp报告值最高，略高于CLIP。这个比较只陈述表中成绩，没有给出差异的统计显著性结论。',
    harmonic: '这里CoCoOp的Base和New都最高，H也最高。它与平均结果中的取舍不同，所以不能拿平均趋势替代每个数据集的检查。',
  },
  aircraft: {
    base: 'Aircraft的Base最高是CoOp；CoCoOp低7.03个百分点，但仍高于CLIP。这个指标上不能说CoCoOp落后于CLIP。',
    fresh: 'Aircraft的New中，CoCoOp比CoOp高1.41个百分点，却仍比CLIP低12.58个百分点。看清比较对象，“有提升”和“最强”是两件事。',
    harmonic: 'Aircraft的New虽然提高1.41个百分点，Base却下降7.03个百分点，H最终比CoOp低1.01个百分点。改善新类，不保证综合H也提高。',
  },
};

export function CoCoOpResults(_props: WidgetProps) {
  const [state, setState] = useMemoryState<{ dataset: DatasetKey; metric: Metric; prediction: string; revealed: boolean }>('evidence-results-state-v4', { dataset: 'average', metric: 'harmonic', prediction: '', revealed: true });
  const [spread, setSpread] = useMemoryState('results-h-spread-v4', 0);
  const selected = data[state.dataset], ix = index[state.metric];
  const values = selected.scores.map(row => row[ix]);
  const winner = values.indexOf(Math.max(...values));
  const runnerUp = values.map((value, method) => ({ value, method })).sort((a, b) => b.value - a.value)[1];
  const predicted = methods.find(method => method.id === state.prediction);
  const stepIndex = resultSteps.findIndex(step => step.dataset === state.dataset && step.metric === state.metric);
  const change = (patch: Partial<typeof state>) => setState(prev => ({ ...prev, ...patch }));
  return <Widget><section className="cr10-lab" aria-label="根据数据集对照三项指标">
    {state.revealed && <LabSteps label="从平均结果追到一个反例" steps={resultSteps} index={stepIndex}
      onChange={next => { const { dataset, metric } = resultSteps[next]; change({ dataset, metric, prediction: '' }); }} />}
    <p>Base 和 New 分别衡量训练类与新类的准确率。H 是两者的调和平均，能反映模型能否兼顾两类。</p>
    <Choice label="数据集" value={state.dataset} guide={false} options={Object.entries(data).map(([value, d]) => ({ value, label: d.name }))} onChange={value => change({ dataset: value as DatasetKey, prediction: '' })} />
    <div className="cr10-metrics" role="group" aria-label="这次观察哪一种成绩？">
      <div className="cr10-heading"><h4>{state.revealed ? 'CoCoOp 与 CoOp 的差值' : '选一项成绩，预测第一名'}</h4>
        {state.revealed && <span>{selected.locator} · 百分点 · 零点居中</span>}
      </div>
      {(['base', 'fresh', 'harmonic'] as const).map((metric, i) => {
        const delta = selected.scores[2][i] - selected.scores[1][i];
        const label = ['Base · 训练类', 'New · 新类', 'H · 两者平衡'][i];
        // All four datasets share one symmetric scale (largest absolute difference 8.47).
        const width = Math.abs(delta) * 5;
        return <button type="button" className="cr10-delta-row" key={metric} aria-label={label}
          aria-pressed={state.metric === metric} onClick={() => change({ metric, prediction: '' })}>
          <span>{label}</span>
          {state.revealed && <>
            <span className="cr10-axis" aria-hidden="true">
              <i style={{ left: (delta < 0 ? 50 - width : 50) + '%', width: width + '%' }} data-gain={delta >= 0} />
            </span>
            <b data-gain={delta >= 0}>{signed(delta)}</b>
          </>}
        </button>;
      })}
    </div>
    {!state.revealed && <div className="co-card"><strong>{metricNames[state.metric]}是在问什么？</strong><p>{metricHelp[state.metric]}</p></div>}
    {!state.revealed && <Choice label="你的预测：谁的这个指标最高？" value={state.prediction} hint={state.prediction ? '下一步：点击“揭示真实结果”。' : '点击一个方法名称，启用下面的揭示按钮。'} options={methods.map(m => ({ value: m.id, label: m.name }))} onChange={prediction => change({ prediction })} />}
    <div className="co-row"><strong>{selected.name} · {metricNames[state.metric]}</strong>{state.revealed ? <button type="button" className="co-button" onClick={() => change({ revealed: false, prediction: '' })}>遮住结果，再预测</button> : <button type="button" className="co-button co-action-primary" data-guide={Boolean(state.prediction)} disabled={!state.prediction} onClick={() => change({ revealed: true })}>{state.prediction ? '揭示真实结果' : '先选择一个预测'}</button>}</div>
    <AnswerFeedback
      title={state.revealed ? (state.prediction ? state.prediction === methods[winner].id ? '判断正确 · ' : '需要修正 · ' : '当前结果 · ') + methods[winner].name + ' 最高' : predicted ? '已选择 ' + predicted.name + '，等待验证' : '当前试题：' + selected.name + ' · ' + metricNames[state.metric]}
      tone={state.revealed ? state.prediction && state.prediction !== methods[winner].id ? 'warn' : 'good' : 'neutral'}
      revision={[state.dataset, state.metric, state.prediction, state.revealed].join('-')}>
      {state.revealed ? <>
        <p><strong>{methods[winner].name} 为 {values[winner].toFixed(2)}%，领先第二名 {methods[runnerUp.method].name} {(values[winner] - runnerUp.value).toFixed(2)} 个百分点。</strong></p>
        <p>{interpretations[state.dataset][state.metric]}</p>
      </> : <p>{predicted ? '下一步：点击“揭示真实结果”，核对最高方法和分数差距。现在仅记录你的预测，还没有判定对错。' : '请在上方选择你预测的最高方法，再揭示真实结果。切换数据集或指标会开启一道新题。'}</p>}
    </AnswerFeedback>
    {state.revealed && <p className="co-muted">{metricHelp[state.metric]}</p>}
    <EvidenceChart rows={methods.map((m, i) => ({ name: m.name, value: values[i], color: m.color }))} hidden={!state.revealed} label={`${selected.name} ${metricNames[state.metric]}：${values.map((v, i) => methods[i].name + ' ' + v.toFixed(2) + '%').join('，')}`} />
    {state.revealed ? <><p className="co-muted">同一表内比较：CoCoOp 相对 CoOp {signed(values[2] - values[1])} 个百分点；相对 CLIP {signed(values[2] - values[0])} 个百分点。出处：论文 p5，{selected.locator}。</p>
    {state.metric === 'harmonic' && <details className="co-card"><summary>这个 H 怎样算？为什么它会关注短板？</summary><p>CoCoOp：2 × {selected.scores[2][0].toFixed(2)} × {selected.scores[2][1].toFixed(2)} ÷ ({selected.scores[2][0].toFixed(2)} + {selected.scores[2][1].toFixed(2)}) ≈ {selected.scores[2][2].toFixed(2)}%。</p>{state.dataset === 'average' && <p>表1(a)先分别平均11个数据集的Base和New，再算H；不能先算每个数据集的H再取算术平均来复现75.83%。</p>}<HarmonicExperiment spread={spread} setSpread={setSpread} /></details>}
    <details className="co-card"><summary>同时查看Base、New、H完整数据</summary><div className="co-scroll"><table className="co-table"><caption>论文 p5，{selected.locator}；单位为%</caption><thead><tr><th scope="col">方法</th><th scope="col">Base</th><th scope="col">New</th><th scope="col">H</th></tr></thead><tbody>{methods.map((m, i) => <tr key={m.id}><th scope="row">{m.name}</th>{selected.scores[i].map((v, j) => <td key={j} style={{ fontWeight: j === ix ? 700 : 400 }}>{v.toFixed(2)}</td>)}</tr>)}</tbody></table></div></details></> : null}
    <details className="co-card"><summary>这些数值的评测条件与完整结论</summary><p>CoOp/CoCoOp仅用Base类别每类16张图训练；CLIP不使用下游训练图。Base与New使用各自的候选类别集合分别测试，学习方法报告3次运行平均。H不是Base+New联合测试准确率。</p><p>完整11个数据集里，CoCoOp的New在11/11上超过CoOp，但仅在4/11上超过CLIP。此处展示其中三个数据集与总体平均。出处：表1、p6 §4.1。</p></details>
    <button className="co-button" type="button" onClick={() => { setSpread(0); setState({ dataset: 'average', metric: 'harmonic', prediction: '', revealed: true }); }}>回到平均结果</button>
  </section></Widget>;
}

function HarmonicExperiment({ spread, setSpread }: { spread: number; setSpread: (value: number) => void }) {
  const base = 70 + spread, fresh = 70 - spread, harmonic = 2 * base * fresh / (base + fresh);
  return <div className="co-harmonic-lab" style={{ marginTop: 20, borderTop: '1px solid var(--ui-border)', paddingTop: 14 }}>
    <p><strong>独立的小实验：</strong>让两项总和保持 140，算术平均始终为 70。拖动滑块，看看差距拉开时 H 会怎样。</p>
    <div className="co-row"><label htmlFor="results-h-spread">两项相差 {spread * 2} 个百分点</label><button type="button" className="co-button" disabled={spread === 0} onClick={() => setSpread(0)}>恢复 70 / 70</button></div>
    <input id="results-h-spread" type="range" min="0" max="30" step="1" value={spread} onChange={e => setSpread(Number(e.target.value))} style={{ display: 'block', width: '100%', margin: '10px 0 16px' }} />
    {[{name:'Base', value:base, color:colors.orange},{name:'New', value:fresh, color:colors.blue},{name:'H', value:harmonic, color:'var(--ui-accent)'}].map(row => <div key={row.name} style={{ display:'grid', gridTemplateColumns:'3em 1fr 3.5em', gap:12, alignItems:'center', margin:'10px 0', fontSize:'var(--co-control-size)', fontVariantNumeric:'tabular-nums' }}><span>{row.name}</span><span style={{height:7,borderRadius:5,background:'#eee8f4'}}><span style={{display:'block',height:'100%',width:row.value+'%',borderRadius:5,background:row.color}} /></span><b style={{textAlign:'right'}}>{row.value.toFixed(2)}</b></div>)}
    <p role="status" className="co-harmonic-readout">算术平均始终为 70.00；H = <strong>{harmonic.toFixed(2)}</strong>。{spread === 0 ? '两项相等时，两种平均也相等。' : '总分没变，较低的一项却拉低了 H。'}</p>
    <p className="co-muted">教学构造，不修改上面的论文成绩，也不表示两个类别集合共同竞争时的准确率。</p>
  </div>;
}
