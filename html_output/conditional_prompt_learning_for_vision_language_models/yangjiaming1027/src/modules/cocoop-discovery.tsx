import { useId } from 'react';
import { Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import './cocoop-discovery.css';

const names = ['鸟', '花', '汽车'] as const;
const specimens = [
  { name: '重瓣花', scores: [-.26, .97, -.71] },
  { name: '鹤望兰', scores: [.64, .59, -.53] },
];
type Selection = { pool: boolean[]; previous: boolean[] | null };
const poolTrials = [
  { pool: [true, false, true], title: '两张花图都被认成了鸟', detail: '候选里只有鸟和汽车。先想一想，把「花」加进来，两张图都会改判吗？', action: '把「花」加入候选' },
  { pool: [true, true, true], title: '重瓣花改判，鹤望兰仍被认成鸟', detail: '在鹤望兰这张图上，鸟的匹配分是 0.64，花是 0.59。移去竞争对手「鸟」，观察第二张图。', action: '移去候选「鸟」' },
  { pool: [false, true, true], title: '现在两张图都选中了花', detail: '鹤望兰与花的分数仍是 0.59。原先分数更高的鸟退出了名单，花成为剩余候选中的第一名。' },
];

function Specimen({ folded }: { folded: boolean }) {
  const uid = useId().replace(/:/g, '');
  const fill = (name: string) => 'url(#' + uid + name + ')';
  return <svg viewBox="0 0 256 174" aria-hidden="true" className="cd-botany">
    <defs>
      <linearGradient id={uid+'wash'} x2="1" y2="1"><stop stopColor={folded ? '#eee8fa' : '#eeeaf1'} /><stop offset="1" stopColor={folded ? '#f5eddc' : '#f6eade'} /></linearGradient>
      <linearGradient id={uid+'petal'} x1=".2" y1=".2" x2=".9" y2="1"><stop stopColor="#fbe6ee" /><stop offset=".45" stopColor="#c79cce" /><stop offset="1" stopColor="#795388" /></linearGradient>
      <linearGradient id={uid+'leaf'} x2="1" y2=".8"><stop stopColor="#45695d" /><stop offset="1" stopColor="#a9b199" /></linearGradient>
      <linearGradient id={uid+'orange'} x1=".1" y1=".8" x2=".8" y2=".1"><stop stopColor="#744763"/><stop offset=".52" stopColor="#c87961"/><stop offset="1" stopColor="#f2b47a"/></linearGradient>
      <pattern id={uid+'grid'} width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#69587a" opacity=".10" strokeWidth=".6"/></pattern>
    </defs>
    <rect width="256" height="174" fill={fill('wash')} /><rect width="256" height="174" fill={fill('grid')} />
    <circle cx="133" cy="72" r="58" fill="#fff8ef" opacity=".42"/>
    {folded ? <g>
      <path d="M94 178Q120 144 138 95" fill="none" stroke="#587564" strokeWidth="5"/>
      <path d="M95 179q-14-36-41-52 39 6 52 38m-1 0q25-32 70-39-40 22-64 45" fill={fill('leaf')}/>
      <path d="M124 114Q150 107 190 78Q151 86 118 87L76 77Q93 94 124 114Z" fill={fill('leaf')} stroke="#5a6b60" strokeWidth="1"/>
      <path d="M117 90Q106 59 99 34q25 16 40 51Q137 59 143 17q18 24 11 61 17-34 47-48-12 32-38 55Z" fill={fill('orange')} stroke="#b4756e" strokeWidth="1"/>
      <path d="M126 88q15-27 34-42-7 28-16 42l56-14-29 14-38 11Z" fill="#79689c"/>
      <path d="m83 81 43 24 55-24m-55 8-20-44m38 39 1-54m12 50 30-36" fill="none" stroke="#eed5b2" opacity=".8" strokeWidth="1"/>
    </g> : <g>
      <path d="M134 177q13-44-2-98" fill="none" stroke="#5a786c" strokeWidth="4"/>
      <path d="M139 149q-33-5-49-33 31-1 49 30m1-14q17-24 45-32-4 26-45 35" fill={fill('leaf')}/>
      <path d="m96 120 40 25m8-16 34-24" fill="none" stroke="#cbd4ba" strokeWidth="1.1"/>
      <g transform="translate(132 73)">
        {Array.from({length:10},(_,i)=><g key={i} transform={`rotate(${i*36-9})`}>
          <path d="M-2 6C-6-6-21-15-22-31-23-45-13-56-4-49 2-58 13-56 18-45 27-30 13-11 4 4Z" fill={fill('petal')} stroke="#a17da7" strokeWidth=".75"/>
          <path d="M0-1q-5-23-15-37M1-3q3-22 11-39" fill="none" stroke="#8c6a96" strokeWidth=".75" opacity=".54"/>
        </g>)}
        <circle r="11" fill="#a5784a" />{Array.from({length:15},(_,i)=><circle key={i} cx={Math.cos(i*2.4)*Math.sqrt(i)*2.4} cy={Math.sin(i*2.4)*Math.sqrt(i)*2.4} r="1.9" fill={i%2?'#f1cf7f':'#d8a956'}/>)}
      </g>
    </g>}
    <path d="M10 21V10h11m214 0h11v11m0 132v11h-11m-214 0H10v-11" fill="none" stroke="#8f7e8e" strokeWidth="1"/>
  </svg>;
}

export function CoCoOpDiscovery() {
  const [selection, setSelection] = useMemoryState<Selection>('cd-two-specimens-1', {pool:[true,false,true], previous:null});
  const {pool, previous} = selection;
  function toggle(index: number) {
    setSelection(current=>({pool:current.pool.map((included,i)=>i===index?!included:included), previous:current.pool}));
  }
  const picks = specimens.map(s => s.scores.reduce((winner, score, i) =>
    pool[i] && (winner < 0 || score > s.scores[winner]) ? i : winner, -1));
  const count = picks.filter(pick => pick===1).length;
  const trial = poolTrials.findIndex(row => row.pool.every((included, i) => included === pool[i]));
  return <Widget><div className="cd-folio">
    <LabSteps label="两张花图的候选实验" steps={poolTrials} index={trial}
      onChange={next => setSelection(current => ({ pool: poolTrials[next].pool, previous: current.pool }))}/>
    <div className="cd-contact">
      <div className="cd-contact-head"><strong>同一份名单，测试两张花图</strong><span>真实类别均为「花」</span></div>
      <div className="cd-specimens">{specimens.map((sample,i)=><figure className="cd-specimen" key={sample.name}>
        <div className="cd-art"><Specimen folded={i===1}/><span className="cd-plate-letter">{i===0?'A':'B'}</span></div>
        <figcaption><span><b>{sample.name}</b><small>{i===0?'圆形花冠':'鸟形花冠'}</small></span>
          <span className="cd-verdict" data-correct={picks[i]===1} key={picks[i]}><small>模型预测</small><strong>{names[picks[i]] ?? '待选'}</strong></span></figcaption>
      </figure>)}</div>
    </div>
    <div className="cd-editor">
      <div className="cd-choices"><h4>模型可以选哪些名字？</h4><div className="cd-pool" role="group" aria-label="允许模型使用的候选名称">{names.map((name,i)=>
        <button type="button" aria-pressed={pool[i]} key={name} onClick={()=>toggle(i)} aria-label={name+(pool[i]?'，移出候选':'，加入候选')} data-invite={i===1&&!pool[i]}>
          <span className="cd-switch-icon" aria-hidden="true">{pool[i]?'✓':'＋'}</span><b>{name}</b><small>{pool[i]?'已加入':'加入候选'}</small>
        </button>)}</div></div>
      <div className="cd-report" role="status" aria-live="polite" aria-atomic="true"><span className="cd-count" aria-label={`正确识别 ${count} 张，共 2 张`}><b>{count}</b><i>/</i>2</span><div><strong>{picks[0]<0?'候选名单为空':!pool[1]?'名单里还没有「花」':count===1?'加入了「花」，只认对一张':'两张图都选中了「花」'}</strong>
        <p>{picks[0]<0?'至少加入一个名字，模型才有可选的答案。':!pool[1]?'观察两张花图目前被叫什么，再把「花」加入候选。':count===1?'重瓣花与「花」最接近。鹤望兰与「鸟」的匹配分略高，所以仍被认成鸟。':'试着把「鸟」也加入名单，看看哪张图的判断会改变。'}</p></div></div>
    </div>
    <div className="cd-tools"><details><summary>查看两张图的匹配分</summary><table><caption>每张图与三个文字提示的余弦相似度（教学示例）</caption><thead><tr><th>样本</th>{names.map(n=><th key={n}>{n}</th>)}</tr></thead><tbody>{specimens.map((s,i)=><tr key={s.name}><th>{s.name}</th>{s.scores.map((score,j)=><td key={j} data-leading={j===picks[i]}>{score.toFixed(2)}<small>{pool[j] ? j===picks[i]?'第一名':'入围':'未入围'}</small></td>)}</tr>)}</tbody></table></details>
    <button type="button" disabled={!previous} onClick={()=>setSelection(current=>current.previous?{pool:current.previous,previous:current.pool}:current)}>↶ 对照上次名单</button></div>
    <p className="cd-evidence-note">插图与匹配分为教学构造。修改候选名单只改变比较范围，每张图已有的匹配分都保持原值。</p>
  </div></Widget>;
}
