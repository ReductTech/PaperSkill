import type { WidgetProps } from './registry';
import { Choice, Widget, useMemoryState, colors } from './cocoop-kit';
import { EvidenceChart } from './cocoop-evidence-chart';
import { AnswerFeedback } from './cocoop-answer-feedback';

type Row = { name: string; value: number; color: string };
type Scenario = { title: string; question: string; source: string; train: string; test: string; summary: string; boundary: string; rows: Row[] };
const triples = (v: number[]): Row[] => ['CLIP', 'CoOp', 'CoCoOp'].map((name, i) => ({ name, value: v[i], color: [colors.blue, colors.orange, colors.green][i] }));
const pairs = (v: number[]): Row[] => ['CoOp', 'CoCoOp'].map((name, i) => ({ name, value: v[i], color: [colors.orange, colors.green][i] }));
const defaults: Record<string, string> = { cross: 'mean', domain: 'v2', joint: 'all', dosco: 'b16' };
const details: Record<string, Array<{ value: string; label: string }>> = {
  cross: [{ value: 'mean', label: '10 个目标集平均' }, { value: 'eurosat', label: 'EuroSAT · 例外' }],
  domain: [{ value: 'v2', label: 'ImageNetV2' }, { value: 'sketch', label: 'ImageNet-Sketch' }, { value: 'a', label: 'ImageNet-A' }, { value: 'r', label: 'ImageNet-R' }],
  joint: [],
  dosco: [{ value: 'r50', label: 'ResNet-50' }, { value: 'r101', label: 'ResNet-101' }, { value: 'b32', label: 'ViT-B/32' }, { value: 'b16', label: 'ViT-B/16' }],
};
const checks: Record<string, { question: string; good: string; bad: string; explanation: string }> = {
  cross: { question: '目标数据集的成绩是怎样得到的？', good: '直接迁移，目标集不再训练', bad: '在每个目标集继续训练', explanation: '先在ImageNet学好提示，再替换为目标类别名直接测试。表2检验的是迁移能力，不是每个目标集各自训练后的成绩。' },
  domain: { question: '四个目标域的结果允许说什么？', good: '逐个核对，保留ImageNetV2例外', bad: '已经保证所有图像域都更好', explanation: 'CoCoOp相对CoOp在3/4目标域更好，V2略低；有限基准的结果不能保证任意域偏移都有效。' },
  joint: { question: '表4的联合准确率怎么得到？', good: '合并候选类别后重新测试', bad: '把Base与New分数取平均', explanation: '旧类和新类一起竞争时，某张图可能被另一组类别吸引。必须在合并的候选集合中重新测试，不能从分开测试的分数直接平均出来。' },
  dosco: { question: '这项附录实验沿用哪种训练设置？', good: '1,600训练 / 400验证', bad: '仍是每个类别16张图', explanation: 'DOSCO-2k每个数据集有1,600张训练图和400张验证图，并用验证结果选择模型。它不是正文的16-shot设置，分数不能与正文直接当作同一试卷比较。' },
};
function scenario(protocol: string, detail: string): Scenario {
  if (protocol === 'cross') return {
    title: detail === 'eurosat' ? '跨数据集迁移 · EuroSAT' : '跨数据集迁移 · 10目标集平均',
    question: '在ImageNet学到的提示，换一个数据集还能直接用吗？',
    source: '论文 p7，表2 / §4.2',
    train: '在完整ImageNet的1,000类上，每类用16张图学习提示。这是训练来源，称为源数据集。',
    test: '转到其他10个目标数据集，换用目标类别名，直接测试；不在目标集重新训练。',
    summary: detail === 'eurosat' ? 'EuroSAT中，CoOp为46.39%、CoCoOp为45.37%，后者低1.02个百分点。平均迁移收益不能替代对单个目标的检查。' : '10个目标的平均值为CoOp 63.88%、CoCoOp 65.74%，后者高1.86个百分点。9个目标更好，EuroSAT是例外。',
    boundary: '表2没有CLIP行，所以不能回答“是否超过zero-shot CLIP”。源ImageNet用了全部1,000类，也不同于表1只用Base类训练的设置。',
    rows: pairs(detail === 'eurosat' ? [46.39, 45.37] : [63.88, 65.74]),
  };
  if (protocol === 'domain') {
    const records: Record<string, { name: string; values: number[] }> = { v2: { name: 'ImageNetV2', values: [60.83, 64.20, 64.07] }, sketch: { name: 'ImageNet-Sketch', values: [46.15, 47.99, 48.75] }, a: { name: 'ImageNet-A', values: [47.77, 49.71, 50.63] }, r: { name: 'ImageNet-R', values: [73.96, 75.21, 76.18] } };
    const item = records[detail] ?? records.v2;
    return {
      title: '域泛化 · ' + item.name,
      question: '提示学好后，测试图像的分布变了，还能识别吗？',
      source: '论文 p7，表3 / §4.3',
      train: '在完整ImageNet的1,000类上，每类16张图学习提示；这一训练来源保持不变。',
      test: `改用${item.name}的测试图像。“域”指图像来源、风格等分布条件，域变化不等于在研究新类别学习。`,
      summary: detail === 'v2' ? 'V2中，CoCoOp的64.07%比CoOp的64.20%低0.13个百分点，但两者都高于CLIP的60.83%。同一成绩可能高于一个基线、低于另一个基线。' : `在${item.name}中，CoCoOp比CoOp高${(item.values[2] - item.values[1]).toFixed(2)}个百分点；两者也都高于该基准中的CLIP。请保持比较对象一致。`,
      boundary: '四个目标域中，CoCoOp对CoOp是3/4胜出，ImageNetV2是例外。这是所列基准中的报告值，不是对任意域的保证。',
      rows: triples(item.values),
    };
  }
  if (protocol === 'joint') return {
    title: '类别扩展 · Base + New联合候选池',
    question: '旧类和新类一起出现在答案池里，还能选对吗？',
    source: '论文 p8，表4 / §4.4',
    train: '依旧只用Base类别的训练图像学习提示；New类别没有下游训练图像。',
    test: '改变候选标签集合：Base与New一起竞争。这里报告11个数据集的平均识别准确率。',
    summary: '在联合候选池这张试卷中，CoCoOp为69.13%，高于CoOp的65.55%和CLIP的65.22%。这是直接测试得到的准确率。',
    boundary: '它不是H，也不能由表1的Base/New分数平均得到。模型没有用新类样本继续训练，改变的是测试时的候选范围。',
    rows: triples([65.22, 65.55, 69.13]),
  };
  const records: Record<string, { name: string; values: number[] }> = { r50: { name: 'ResNet-50', values: [60.9, 64.7, 65.5] }, r101: { name: 'ResNet-101', values: [62.9, 68.5, 68.4] }, b32: { name: 'ViT-B/32', values: [62.8, 68.1, 67.4] }, b16: { name: 'ViT-B/16', values: [67.2, 73.3, 72.7] } };
  const item = records[detail] ?? records.b16;
  return {
    title: 'DOSCO-2k · ' + item.name,
    question: '面对更广泛的图像上下文变化，优势还能保持吗？',
    source: '论文 p9，附录A / 表6',
    train: '每个数据集1,600张训练图、400张验证图；选择验证集得分最高时保存的模型（checkpoint）。不是16-shot。',
    test: '测试7个数据集的未见上下文域，展示7个数据集的平均值。这里的上下文是图像场景等环境条件，不是文本提示里的M个上下文向量。',
    summary: detail === 'b16' ? 'ViT-B/16中，CoCoOp虽在4/7个数据集更好，平均72.7%仍低于CoOp的73.3%。获胜次数不考虑每次差距，不能代替平均成绩。' : detail === 'r50' ? 'ResNet-50中，CoCoOp平均65.5%，高于CoOp的64.7%；切换其他架构，会发现这个优势并不总在。' : `${item.name}中，CoCoOp平均${item.values[2].toFixed(1)}%，低于CoOp的${item.values[1].toFixed(1)}%。这一架构的平均结果不支持“条件提示一定更强”。`,
    boundary: '此处的训练协议与测试数据都不同于正文ImageNet变体。可以比较当前图中的方法，不能把跨协议分数差当作同一次实验的性能变化。',
    rows: triples(item.values),
  };
}

export function CoCoOpProtocols(_props: WidgetProps) {
  const [state, setState] = useMemoryState('evidence-protocol-state', { protocol: 'cross', detail: 'mean' });
  const [answer, setAnswer] = useMemoryState('evidence-protocol-answer-v2', '');
  const [explored, setExplored] = useMemoryState('evidence-protocol-explored', false);
  const current = scenario(state.protocol, state.detail), check = checks[state.protocol];
  const co = current.rows.find(r => r.name === 'CoOp')!, coco = current.rows.find(r => r.name === 'CoCoOp')!;
  const places = state.protocol === 'dosco' ? 1 : 2;
  const ranked = [...current.rows].sort((a, b) => b.value - a.value);
  return <Widget>
    <p>“评测协议”就是<strong>怎样训练、怎样测试</strong>。下面四项实验改变的东西不同，先认清试卷，再比较分数。</p>
    <Choice label="这次主要换了什么？" value={state.protocol} guide={!explored || Boolean(answer)} hint={answer ? '本项已检查；再选另一种实验，比较训练与测试条件。' : explored ? '先读当前结果，再完成下方“检查理解”。' : '先点击一种实验；紧邻下方会显示当前最高方法与差值。'} options={[{ value: 'cross', label: '换数据集' }, { value: 'domain', label: '换图像域' }, { value: 'joint', label: '合并新旧候选类' }, { value: 'dosco', label: '换图像上下文域' }]} onChange={protocol => { setState({ protocol, detail: defaults[protocol] }); setAnswer(''); setExplored(true); }} />
    {details[state.protocol].length > 0 && <Choice label={state.protocol === 'dosco' ? '使用哪种视觉编码器？' : '查看哪个测试结果？'} value={state.detail} guide={false} options={details[state.protocol]} onChange={detail => { setState(prev => ({ ...prev, detail })); setAnswer(''); setExplored(true); }} />}
    <h3>{current.title}</h3>
    <AnswerFeedback title={'当前最高：' + ranked[0].name + ' · ' + ranked[0].value.toFixed(places) + '%'} tone={coco.value >= co.value ? 'good' : 'warn'} revision={state.protocol + '-' + state.detail}>
      <p><strong>领先第二名 {ranked[1].name} {(ranked[0].value - ranked[1].value).toFixed(places)} 个百分点。</strong>{current.summary}</p>
    </AnswerFeedback>
    <p><strong>{current.question}</strong></p>
    <div className="co-grid"><div className="co-card"><strong>先训练 · 提示怎样学来</strong><p>{current.train}</p></div><div className="co-card"><strong>再测试 · 这次改变什么</strong><p>{current.test}</p></div></div>
    <p className="co-muted">训练记录指CoOp/CoCoOp；出现的CLIP均为手工提示的零样本对照。当前图的准确率范围是0–100%。</p>
    <EvidenceChart key={state.protocol} rows={current.rows} decimals={places} label={current.title + '：' + current.rows.map(r => r.name + ' ' + r.value.toFixed(places) + '%').join('；')} />
    <div className="co-grid">{current.rows.map(row => <div className="co-card" key={row.name} style={{ borderTop: `3px solid ${row.color}` }}><strong>{row.name}</strong><h3>{row.value.toFixed(places)}%</h3></div>)}</div>
    <p>{current.boundary}</p><p className="co-muted">出处：{current.source}。只比较同一设置下的报告值；选项切换并没有运行新的训练实验。</p>
    <Choice label={`检查理解：${check.question}`} value={answer} guide={explored && !answer} hint={answer ? '下方已给出判断与原因；可返回上方切换另一种协议。' : '读完这项实验后，点击一个回答，立即核对理由。'} options={[{ value: 'wrong', label: check.bad }, { value: 'right', label: check.good }]} onChange={value => { setAnswer(value); setExplored(true); }} />
    {answer && <AnswerFeedback title={answer === 'right' ? '判断正确 · 评测条件已分清' : '需要修正 · 再区分训练与测试条件'} tone={answer === 'right' ? 'good' : 'warn'} revision={state.protocol + '-' + answer}><p>{check.explanation}</p></AnswerFeedback>}
    <button className="co-button" type="button" onClick={() => { setState({ protocol: 'cross', detail: 'mean' }); setAnswer(''); setExplored(false); }}>回到跨数据集迁移</button>
  </Widget>;
}
