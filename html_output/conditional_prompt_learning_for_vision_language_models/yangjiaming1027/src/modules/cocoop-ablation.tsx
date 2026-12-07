import type { WidgetProps } from './registry';
import { Widget, useMemoryState } from './cocoop-kit';
import './cocoop-experiment-plates.css';

const runs = {
  short: { name: 'CoOp · 4 个位置', params: 2048, base: 76.47, fresh: 67.88, harmonic: 71.92 },
  long: { name: 'CoOp · 60 个位置', params: 30720, base: 76.16, fresh: 65.34, harmonic: 70.34 },
  conditional: { name: 'CoCoOp · 4 个位置', params: 34816, base: 75.98, fresh: 70.43, harmonic: 73.10 },
};
type Run = keyof typeof runs;
const comparisons: { label: string; models: [Run, Run]; takeaway: string }[] = [
  { label: '只加长静态提示', models: ['short', 'long'], takeaway: '同样使用 CoOp，把上下文从 4 个位置加长到 60 个，参数量变为 15 倍。新类准确率却低了 2.54 个百分点。' },
  { label: '改为随图像调整', models: ['short', 'conditional'], takeaway: '两边都使用 4 个上下文位置。加入 Meta-Net 后，提示能随图像调整，同时可训练参数也增加。这里的新类成绩提高了 2.55 个百分点。' },
  { label: '对齐相近参数量', models: ['long', 'conditional'], takeaway: '长静态提示和条件提示的参数量接近，后者的新类成绩高出 5.09 个百分点。这组对照削弱了“只要参数更多就能解释收益”的说法。' },
];
const integer = (n: number) => n.toLocaleString('en-US');
const delta = (n: number, decimals: number) => (n < 0 ? '−' : '+') + (decimals ? Math.abs(n).toFixed(decimals) : integer(Math.abs(n)));

function Measure({ title, first, second, low, high, decimals, suffix, startLabel, endLabel }: {
  title: string; first: number; second: number; low: number; high: number; decimals: number; suffix: string; startLabel: string; endLabel: string;
}) {
  const percent = (value: number) => 100 * (value - low) / (high - low);
  const a = percent(first), b = percent(second);
  const format = (n: number) => (decimals ? n.toFixed(decimals) : integer(n)) + (decimals ? '%' : '');
  return <div className="ca9-measure">
    <div className="ca9-measure-head"><h4>{title}</h4><span><i className="ca9-symbol" />{format(first)}<em>→</em><i className="ca9-symbol ca9-b" />{format(second)}</span></div>
    <div className="ca9-scale" aria-hidden="true"><div className="ca9-baseline" /><div className="ca9-interval" style={{ left: Math.min(a,b) + '%', width: Math.abs(a-b) + '%' }} /><i className="ca9-pin ca9-symbol" style={{ left: a + '%' }} /><i className="ca9-pin ca9-symbol ca9-b" style={{ left: b + '%' }} /></div>
    <div className="ca9-axis"><span>{startLabel}</span><span>{endLabel}</span></div>
    <div className="ca9-change">{delta(second - first, decimals)} <small>{suffix}</small></div>
  </div>;
}

export function CoCoOpAblation(_props: WidgetProps) {
  const [selection, setSelection] = useMemoryState('ablation-pair-v1', 0);
  const pair = comparisons[selection];
  const [first, second] = pair.models.map(key => runs[key]);
  return <Widget><section className="ca9-lab" aria-label="表5的配对实验">
    <p className="cp9-intro">选择一组对照，看<strong>参数量</strong>和<strong>新类成绩</strong>如何一起变化。三种模型都在 ImageNet 的训练类上做 16-shot 适配。</p>
    <div className="ca9-tabs" role="group" aria-label="选择要检验的改动">{comparisons.map((comparison, i) =>
      <button type="button" key={comparison.label} aria-pressed={i === selection} onClick={() => setSelection(i)}>{comparison.label}</button>)}</div>
    <div className="ca9-plate">
      <div className="ca9-key"><span><i className="ca9-symbol" />{first.name}</span><span aria-hidden="true">→</span><span><i className="ca9-symbol ca9-b" />{second.name}</span></div>
      <div className="ca9-measures">
        <Measure title="可训练参数" first={first.params} second={second.params} low={0} high={36000} decimals={0} suffix="个参数" startLabel="0" endLabel="36,000" />
        <Measure title="新类准确率" first={first.fresh} second={second.fresh} low={64} high={72} decimals={2} suffix="个百分点" startLabel="64%" endLabel="72%" />
      </div>
      <p role="status" aria-atomic="true" className="cp9-verdict">{pair.takeaway}</p>
    </div>
    <details className="cp9-detail"><summary>核对表 5 的完整结果</summary><div className="co-scroll"><table className="co-table"><caption>ImageNet · Base、New、H 的单位为 %。H 是 Base 和 New 的调和平均。</caption><thead><tr><th scope="col">模型</th><th scope="col">可训练参数</th><th scope="col">Base</th><th scope="col">New</th><th scope="col">H</th></tr></thead><tbody>{Object.values(runs).map(r => <tr key={r.name}><th scope="row">{r.name}</th><td>{integer(r.params)}</td><td>{r.base.toFixed(2)}</td><td>{r.fresh.toFixed(2)}</td><td>{r.harmonic.toFixed(2)}</td></tr>)}</tbody></table></div><p>参数只统计可训练部分。CoCoOp 与长静态提示的参数量仍相差 4,096，表中对照支持对条件化作用的解释，无法单独证明因果。</p></details>
    <details className="cp9-detail"><summary>图 4 为什么还要控制初始化方式？</summary><p>论文观察到，用有意义的词嵌入初始化，在平均结果上更有利。为了比较 4、8、16 个上下文位置的影响，图 4 的长度实验统一使用随机初始化。</p></details>
  </section></Widget>;
}
