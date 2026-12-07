import React from 'react';
import type { WidgetProps } from './registry';
import { Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import { Latex } from '../components/Latex';
import { baseContext, formatPair, offsetFor, vectorFor } from './cocoop-condition-lab';
import './cocoop-candidates.css';

type Pool = 'base' | 'new' | 'joint';
const BASE = ['麻雀', '雏菊'];
const NEW = ['海鸥', '玫瑰'];
const similarities: Record<string, number> = { '麻雀': .66, '雏菊': .31, '海鸥': .62, '玫瑰': .25 };
const temperature = .2;
const trials = [
  {pool:'new', title:'先让两个新类竞争', detail:'鸟图在海鸥和玫瑰之间匹配。看海鸥的相似度和概率，再换一份候选名单。', action:'换成训练类名单'},
  {pool:'base', title:'换名字，沿用鸟图的偏移', detail:'开头四个条件向量仍然一样。两条提示的末尾换成麻雀和雏菊，麻雀在这一组里领先。', action:'把四个候选放在一起'},
  {pool:'joint', title:'同场比较四个名字', detail:'海鸥的相似度仍是 0.62，概率却下降了。四个名字现在共用一个概率分母，麻雀排在第一。'},
] as const;
const POOLS: { id: Pool; label: string; short: string }[] = [{ id: 'base', label: '仅 Base 名称', short: '训练类' }, { id: 'new', label: '仅 New 名称', short: '新类' }, { id: 'joint', label: 'Base + New 名称', short: '两者合并' }];
function Signal() {
  return <span className="candidate-signal" aria-hidden="true"><i /></span>;
}
export const CoCoOpCandidates: React.FC<WidgetProps> = () => {
  const [pool, setPool] = useMemoryState<Pool>('cc-live-pool', 'new');
  const [position, setPosition] = useMemoryState('cc-live-position', 0);
  const candidates = pool === 'base' ? BASE : pool === 'new' ? NEW : [...BASE, ...NEW];
  const total = candidates.reduce((sum, name) => sum + Math.exp(similarities[name] / temperature), 0);
  const percentages = Object.fromEntries(candidates.map(name => [name, (100 * Math.exp(similarities[name] / temperature) / total).toFixed(1) + '%']));
  const winner = candidates.reduce((best, name) => similarities[name] > similarities[best] ? name : best);
  return <Widget><div className="cc-candidates candidate-station">
    <header className="candidate-desk-top">
      <div><h4>同一张鸟图，逐个比较候选</h4><p>相似度是教学设定值，概率按当前候选名单计算。</p></div>
      <div className="candidate-pools" role="group" aria-label="选择候选范围">{POOLS.map(item=>
        <button type="button" key={item.id} aria-pressed={pool===item.id} onClick={()=>setPool(item.id)}>{item.short}</button>)}</div>
    </header>
    <LabSteps label="候选名单实验" steps={trials} index={trials.findIndex(trial => trial.pool === pool)} onChange={next => setPool(trials[next].pool)}/>
    <div className="candidate-ledger" data-pool={pool}>
      <div className="candidate-ledger-head" aria-hidden="true"><span>共享上下文 ＋ 类别名</span><span>文本编码</span><span>与鸟图的相似度 → 概率</span></div>
      {candidates.map(name=><div className="candidate-lane" key={name}>
        <div className="candidate-typeset"><div className="candidate-slots">{baseContext.map((_,i)=>
          <button type="button" key={i} aria-pressed={i===position} aria-label={name+'提示的位置 '+(i+1)}
            onClick={()=>setPosition(i)}>v′<sub>{i+1}</sub></button>)}</div><strong>{name}</strong></div>
        <div className="candidate-text-route"><Signal/><span>编码器 <i>g</i></span><Signal/></div>
        <div className="candidate-score" data-winner={name === winner}>
          <span aria-label={'余弦相似度 '+similarities[name]}>{similarities[name].toFixed(2)}</span>
          <i aria-hidden="true">→</i><strong aria-label={'候选概率 '+percentages[name]}>{percentages[name]}</strong>
          {name === winner && <small>预测</small>}
        </div>
      </div>)}
    </div>
    <div className="candidate-vector" role="status">
      <div><strong>位置 {position+1}</strong><span>{candidates.length} 条提示共用同一个值</span></div>
      <div className="candidate-equation"><span><small>基础向量</small>{formatPair(baseContext[position])}</span>
        <i>＋</i><span><small>这张图的偏移</small>{formatPair(offsetFor('bird'))}</span>
        <i>＝</i><b><small>条件向量</small>{formatPair(vectorFor('bird',position))}</b></div>
    </div>
    <p className="candidate-note">本例取温度 τ = 0.2。相似度先除以温度，再通过 softmax 换算成当前名单内的概率。点选任一行的提示位置，可以核对各行共用的向量。</p>
    <details className="cc-protocol-details"><summary>训练设置、测试协议与概率公式</summary><p>Base 的标注训练图用于学习共享上下文 v 和 Meta-Net 参数 θ。New 没有参与这次下游适配，但不能据此断定 CLIP 预训练从未见过这些概念。本页的类别名称与划分均为教学构造。</p><p>{pool === 'joint' ? '当前 Base + New 联合竞争，对应 Table 4 的联合候选测试。' : '当前分别选择 Base 或 New 候选，对应 Table 1 分开评估的方式。'}联合准确率不能由分开测试的两个准确率简单平均得到。</p><div className="cc-softmax"><strong>当前集合 C = {'{'}{candidates.join('，')}{'}'}</strong><div className="cc-softmax-equation"><Latex display tex={String.raw`p(i\mid I)=\frac{\exp(s_i/\tau)}{\displaystyle\sum_{j\in C}\exp(s_j/\tau)}`} /></div><p><Latex tex={String.raw`s_i=\cos(x,w_i(x))`} />，<Latex tex={String.raw`\tau`} /> 为正温度。更换集合会改变 softmax 的竞争范围；图像、已学参数和 π 不变。</p></div><p className="co-source">来源：论文 p.4 §3.2，p.5 训练设置，p.6 §4.1 与 p.8 Table 4。本页仅展示计算结构，不运行真实模型。</p></details>
  </div></Widget>;
};
