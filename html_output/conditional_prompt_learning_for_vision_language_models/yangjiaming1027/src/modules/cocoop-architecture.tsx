import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { WidgetProps } from './registry';
import { Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import { Latex } from '../components/Latex';
import { SampleIllustration } from './cocoop-sample-art';
import './cocoop-architecture.css';

type Mode = 'train' | 'test';
const meanings: Record<string, string> = {
  I: 'I：当前输入图像。图中用鸟的插画代表一张图。', f: 'f：预训练图像编码器；训练和测试时权重都冻结。',
  x: 'x = f(I)：图像特征。同一个 x 用于生成偏移，也用于最后的图文比较。',
  'hθ': 'hθ：Meta-Net。θ 是它的参数，只有训练时允许更新。', 'π': 'π = hθ(x)：当前图像产生的一个共享偏移；不是每个候选各生成一个。',
  'vⱼ': 'vⱼ：第 j 个位置的基础上下文向量。训练时可学习，测试时固定。', 'vⱼ(x)': 'vⱼ(x)：条件上下文，等于该位置的 vⱼ 加上共享偏移 π。',
  'cᵢ': 'cᵢ：第 i 个候选类别名的词嵌入；不由 Meta-Net 生成。',
  'tᵢ(x)': 'tᵢ(x)：全部条件上下文与候选类别名拼成的完整提示。',
  g: 'g：预训练文本编码器。权重始终冻结；训练时仍可传回提示输入的梯度。',
  'wᵢ(x)': 'wᵢ(x) = g(tᵢ(x))：该图像条件下，第 i 个候选的文本特征。',
  'sᵢ': 'sᵢ：图像特征与第 i 个候选文本特征的原始余弦相似度。随后除以温度 τ，再让所有候选共同做 softmax。',
  'pᵢ': 'pᵢ：softmax 后第 i 个候选的概率。所有候选共同归一化，概率和为 1。',
  τ: 'τ：softmax 的温度系数，用于缩放相似度分数。',
};
const termTex: Record<string, string> = {
  'hθ': 'h_\\theta', 'π': '\\pi', 'τ': '\\tau',
  'vⱼ': 'v_j', 'vⱼ(x)': 'v_j(x)', 'cᵢ': 'c_i', 'tᵢ(x)': 't_i(x)',
  'wᵢ(x)': 'w_i(x)', 'sᵢ': 's_i', 'pᵢ': 'p_i',
};
function Term({ name }: { name: string }) {
  const id = useId(), [open, setOpen] = useState<'hover' | 'focus' | 'click' | null>(null);
  const term = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = term.current?.getBoundingClientRect(), box = tip.current;
      if (!anchor || !box) return;
      const width = Math.min(innerWidth - 20, 300);
      box.style.width = width + 'px';
      box.style.left = Math.max(10, Math.min(innerWidth - width - 10, anchor.left + anchor.width / 2 - width / 2)) + 'px';
      const height = box.getBoundingClientRect().height;
      box.style.top = (anchor.top > height + 12 ? anchor.top - height - 8 : Math.max(8, Math.min(innerHeight - height - 8, anchor.bottom + 8))) + 'px';
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [open]);
  useEffect(() => {
    if (open !== 'click') return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !term.current?.contains(event.target)) setOpen(null);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return <span ref={term} className="ca8-term"><button type="button" aria-label={`解释 ${name}`} aria-describedby={open ? id : undefined} aria-expanded={!!open}
    onMouseEnter={() => setOpen(previous => previous ?? 'hover')} onMouseLeave={() => setOpen(previous => previous === 'hover' ? null : previous)} onFocus={() => setOpen('focus')} onBlur={() => setOpen(null)}
    onClick={() => setOpen(previous => previous === 'click' ? null : 'click')} onKeyDown={event => { if (event.key === 'Escape') setOpen(null); }}><Latex tex={termTex[name] ?? name} /></button>
    {open && createPortal(<span ref={tip} className="ca8-hint" role="tooltip" id={id}>{meanings[name]}</span>, document.body)}</span>;
}
function Formula({ step }: { step: number }) {
  if (step === 0) return <><Term name="x" /><span> = </span><Term name="f" /><span>(</span><Term name="I" /><span>)</span></>;
  if (step === 1) return <><Term name="x" /><span> → </span><Term name="hθ" /><span className="ca8-formula-divider">和</span><Term name="x" /><span> → 图文比较</span></>;
  if (step === 2) return <><Term name="π" /><span> = </span><Term name="hθ" /><span>(</span><Term name="x" /><span>)</span></>;
  if (step === 3) return <><Term name="vⱼ(x)" /><span> = </span><Term name="vⱼ" /><span> + </span><Term name="π" /><span className="ca8-formula-divider">再拼</span><Term name="cᵢ" /></>;
  if (step === 4) return <><Term name="wᵢ(x)" /><span> = </span><Term name="g" /><span>(</span><Term name="tᵢ(x)" /><span>)</span></>;
  return <>
    <span className="ca8-formula-part"><Term name="sᵢ" /><Latex tex={String.raw`=\cos( `} /><Term name="x" /><span>,</span><Term name="wᵢ(x)" /><span>)</span></span>
    <span className="ca8-formula-part"><Term name="pᵢ" /><Latex tex={String.raw`=\big[\operatorname{softmax}(\mathbf{s}/`} /><Term name="τ" /><Latex tex={String.raw`)\big]_i`} /></span>
  </>;
}

const nodes = [
  { title:'图像编码', tag:'编码器 f', body:'输入是一张鸟的照片，输出是一份图像特征。增加候选名字时，这张照片依然只编码一次。' },
  { title:'图像特征', tag:'同一份 x', body:'两路的起点完全相同。保留图像特征的那条路绕开了 Meta-Net 和文本编码器。' },
  { title:'生成偏移', tag:'Meta-Net', body:'沿用第五章的鸟图示例，输出 π = (+0.12, −0.08)。只需计算一次即可供两个候选使用。' },
  { title:'拼接提示', tag:'接上类名', body:'两条提示的位置 1 都从 (0.20, 0.60) 变为 (0.32, 0.52)。两条提示末尾的类别名分别是鸟和花。' },
  { title:'文本编码', tag:'编码器 g', body:'现在有一份鸟类文本特征、一份花类文本特征。两个候选分别编码，使用相同的文本编码器权重。' },
  { title:'图文匹配', tag:'类别概率', body:'例如得到鸟 60%、花 40% 时，模型选鸟。两者之和为 100%；这些概率和图中的二维向量均为教学示例。' },
] as const;

const forwardSteps = [
  {title:'把照片编码一次', detail:'看鸟图所在的第一个节点。编码器 f 从这张图提取特征 x。', action:'让图像特征走两条路'},
  {title:'留下一份 x 用于比较', detail:'沿图中的两个分支看，x 一路送入 Meta-Net，另一路直接通往末端，等候选文本特征到达。', action:'从 x 生成偏移'},
  {title:'为这张图算出 π', detail:'条件分支先产生一个共享偏移。当前所有候选类别都会用到它。', action:'把偏移加到四个位置'},
  {title:'分别接上鸟和花的名字', detail:'四个基础向量都加上 π，再接上各自的类别名。现在有两条条件提示。', action:'分别编码两条提示'},
  {title:'得到两份文本特征', detail:'同一个文本编码器 g 处理两条提示，各得到一份文本特征。', action:'与保留的 x 汇合'},
  {title:'在汇合处读出分类结果', detail:'保留的 x 与两份文本特征分别比较。将相似度除以温度并做 softmax，概率最高的候选就是预测结果。'},
] as const;

const routes = {
  wide: [
    'M80 120H237',
    'M237 120C277 120 268 56 312 56H744C800 56 808 120 917 120',
    'M237 120C276 120 268 181 313 181H758C823 181 816 120 917 120',
  ],
  narrow: [
    'M239 45H742',
    'M742 45V374',
    'M742 45V54C742 79 592 83 463 83H363Q239 83 239 117V337Q239 374 363 374H742',
  ],
} as const;

const inspectedRoutes = {
  wide: ['', 'M80 120H237M237 120C277 120 268 56 312 56M237 120C276 120 268 181 313 181',
    'M237 120C277 120 268 56 312 56H390','M390 56H570','M570 56H740',
    'M740 56H744C800 56 808 120 917 120 ' + routes.wide[2]],
  narrow: ['', 'M239 45H742M742 45V90M742 45V54C742 79 592 83 463 83',
    'M742 45V130','M742 130V210','M742 210V290','M742 290V374 ' + routes.narrow[2]],
};
function Tracks({ narrow, selected }: { narrow: boolean; selected: number }) {
  const kind = narrow ? 'narrow' : 'wide';
  return <svg className={'ca8-wires ca8-wires-'+kind} viewBox={narrow?'0 0 1000 420':'0 0 1000 222'} preserveAspectRatio="none" aria-hidden="true">
    {routes[kind].map((path, i) => <g key={i} className={'ca8-wire ca8-wire-'+i}>
      <path d={path} className="ca8-track"/>
      {[0,1].map(copy=><path key={copy} d={path} pathLength="100" className={'ca8-pulse ca8-copy-'+copy}/>)}
    </g>)}
    {selected>0 && <path className="ca8-current-path" d={inspectedRoutes[kind][selected]}/>}
  </svg>;
}

function NodeIcon({ index }: { index: number }) {
  if (index===0) return <span className="ca8-bird"><SampleIllustration sample={0}/></span>;
  if (index===1) return <i>x</i>;
  if (index===2) return <span className="ca8-bottleneck-icon" aria-hidden="true"><i/><i/><i/></span>;
  if (index===3) return <span className="ca8-token-icon" aria-hidden="true"><i/><i/><i/><i/><b>名</b></span>;
  if (index===4) return <i>g</i>;
  return <i>pᵢ</i>;
}

export function CoCoOpArchitecture({ moduleId }: WidgetProps) {
  const [selected, select] = useMemoryState('cocoop-architecture-inspected-node', 0);
  const [mode,setMode] = useMemoryState<Mode>('cocoop-architecture-map-mode', 'test');
  return <Widget><section className="ca8-atlas" aria-label="CoCoOp 前向计算全图" data-mode={mode}>
    <LabSteps label="亲手走完一次前向计算" steps={forwardSteps} index={selected} onChange={select}/>
    <div className="ca8-atlas-map" role="group" aria-label="选择计算节点查看该步的路线和公式">
      <Tracks narrow={false} selected={selected}/><Tracks narrow selected={selected}/>
      <span className="ca8-route-title ca8-route-text">条件文本路线</span>
      <span className="ca8-route-title ca8-route-direct">保留同一个 <i>x</i></span>
      {nodes.map((n,i)=><button className={'ca8-node ca8-node-'+i} key={n.title} data-learning={mode==='train'&&(i===2||i===3)}
        data-visited={i<selected}
        type="button" aria-label={'查看'+n.title+'的解释'} aria-controls={'ca8-detail-'+moduleId} aria-pressed={selected===i} onClick={()=>select(i)}>
        <span className="ca8-node-icon" aria-hidden="true"><NodeIcon index={i}/></span>
        <strong>{n.title}</strong><small>{n.tag}</small>
      </button>)}
    </div>
    <div className="ca8-legend"><span role="status">{mode==='train'?<>训练时，<strong>Meta-Net 参数和基础上下文</strong>可以更新。两个编码器仍冻结。</>:<>测试时，<strong>全部参数固定</strong>。换图仍会产生不同的偏移。</>}</span>
      <div className="ca8-mode" role="group" aria-label="切换训练或测试">
        {(['test','train'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==='test'?'测试':'训练'}</button>)}
      </div>
    </div>
    <div id={'ca8-detail-'+moduleId} className="ca8-inspect" aria-label="节点解释">
      <div><h4>{nodes[selected].title}</h4><p>{nodes[selected].body}</p></div>
      <div className="ca8-formula" aria-label="节点公式，可悬停或轻点符号查看含义"><Formula step={selected}/></div>
      {selected===2&&<details className="ca8-inside"><summary>查看 Meta-Net 的内部结构</summary><p>第一层线性映射把宽度压到输入维度的 1/16。ReLU 保留正值，再由第二层线性映射输出与上下文向量同维的 π。</p></details>}
    </div>
  </section></Widget>;
}
