import { useId } from 'react';
import { Widget, useMemoryState } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import { useMotionEnabled } from './cocoop-motion';
import { SampleIllustration } from './cocoop-sample-art';
import './cocoop-static.css';

const slots = [
  {word:'a', start:[.48,.32], target:[.16,.82], decay:[.72,.89], color:'#77519c'},
  {word:'photo', start:[.26,.22], target:[.13,.45], decay:[.88,.78], color:'#957d76'},
  {word:'of', start:[.55,.79], target:[.80,.87], decay:[.75,.91], color:'#9186a1'},
  {word:'a', start:[.48,.32], target:[.88,.59], decay:[.88,.69], color:'#337b73'},
];
const lastStep = 12;
const valueAt = (index:number, step:number) => slots[index].start.map((value,axis) => {
  const {target,decay} = slots[index];
  return target[axis] + (value-target[axis])*Math.pow(decay[axis],step);
});
const coord = ([a,b]:number[]) => [36+a*300,197-b*185];
const format = (pair:number[]) => '('+pair.map(v=>v.toFixed(2)).join(', ')+')';
const trainingTrials = [
  { title: '两个 a 已经走到了不同的位置', detail: '现在看到的是第 12 次更新的结果。沿轨迹往回找，圆点和菱形从哪里出发？', action: '回到初始化' },
  { title: '两个位置的初始值相同', detail: '位置 1 和位置 4 都从 (0.48, 0.32) 出发。执行一次训练更新，看看它们还会不会重合。', action: '执行一次更新' },
  { title: '一次更新就让两个位置分开', detail: '位置 1 变为 '+format(valueAt(0,1))+'，位置 4 变为 '+format(valueAt(3,1))+'。每个位置都能学到自己的向量。', action: '更新到第 12 步并冻结' },
  { title: '固定学到的提示，用它识别新图', detail: '现在四个位置都已冻结。试试换图按钮，比较两张图的图像特征与同一位置的提示数值。' },
];
const pointPath = (index:number, step:number) => Array.from({length:step+1},(_,n) => (n?'L':'M')+coord(valueAt(index,n)).join(' ')).join(' ');
const plotted = slots.map((_,i)=>{
  const lengths=[0];
  for(let n=1;n<=lastStep;n++){
    const [a,b]=coord(valueAt(i,n-1)),[x,y]=coord(valueAt(i,n));
    lengths.push(lengths[n-1]+Math.hypot(x-a,y-b));
  }
  return {path:pointPath(i,lastStep),fraction:lengths.map(length=>length/lengths[lastStep])};
});
type State = { mode:'learn'|'test'; step:number; sample:0|1; compared:boolean; selected:number };

function VectorPlot({step, selected, test}:{step:number;selected:number;test:boolean}) {
  const id = useId().replace(/:/g,'');
  const motion = useMotionEnabled();
  return <svg viewBox="0 0 350 228" role="img" aria-label={`第 ${step} 次更新，位置 1 的数值 ${format(valueAt(0,step))}，位置 4 的数值 ${format(valueAt(3,step))}`}>
    <defs><pattern id={id} width="30" height="18.5" patternUnits="userSpaceOnUse" x="36" y="12">
      <path d="M30 0H0v18.5" fill="none" stroke="#d4c9dd" strokeWidth=".85"/></pattern></defs>
    <rect x="36" y="12" width="300" height="185" fill={'url(#'+id+')'}/>
    <path d="M35 11v187h302" fill="none" stroke="#a595af" strokeWidth="1"/>
    <g className="cs-axis-ticks" fill="#74687b" fontSize="11"><text x="25" y="202">0</text><text x="26" y="18">1</text><text x="330" y="214">1</text></g>
    {[1,2,0,3].map(i=>{
      const primary = i===0||i===3||selected===i;
      const [x,y] = coord(valueAt(i,step));
      return <g key={i} opacity={primary?1:.45}>
        <path className="cs-drawn-path" d={plotted[i].path} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1-plotted[i].fraction[step]} fill="none" stroke={slots[i].color} strokeWidth={primary?3.2:1.7} strokeLinejoin="round"/>
        {motion && !test && step > 0 && (i===0 || i===3) &&
          <circle key={step} r="3.4" fill={slots[i].color} stroke="#fffaf5" strokeWidth="1" aria-hidden="true">
            <animateMotion dur="2.9s" repeatCount="indefinite" path={pointPath(i,step)} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur="2.9s" repeatCount="indefinite"/>
          </circle>}
        {i!==3&&<circle cx={coord(slots[i].start)[0]} cy={coord(slots[i].start)[1]} r="4" fill="#fbf8fc" stroke={slots[i].color} strokeWidth="1.35"/>}
        <g className="cs-trajectory-cursor" style={{ transform:`translate(${x}px,${y}px)` }}>
        {i===3?<path d="M0 -5.6l5.6 5.6-5.6 5.6-5.6-5.6z" fill={slots[i].color}/>:<circle r={i===0?4.8:3.5} fill={slots[i].color}/>}
        {(i===0||i===3||selected===i)&&<>
          <text x={i===0?-11:11} y={i===3?15:-8} textAnchor={i===0?'end':'start'} fill={slots[i].color} className="cs-trace-label">v<tspan baselineShift="sub" fontSize="12">{i+1}</tspan></text>
        </>}
        </g>
      </g>;
    })}
    <text x="183" y="218" textAnchor="middle" className="cs-axis-text">分量 1</text>
    <text transform="translate(14 109) rotate(-90)" textAnchor="middle" className="cs-axis-text">分量 2</text>
    {test&&<g transform="translate(242 180)"><rect x="-8" y="-14" width="88" height="22" rx="11" fill="#eee8f6"/><text fill="#654980" fontSize="12">已冻结 · Δv = 0</text></g>}
  </svg>;
}

export function CoCoOpStatic() {
  const [s, set] = useMemoryState<State>('cs-vector-plate-v2',{mode:'learn', step:lastStep, sample:1, compared:false, selected:0});
  const test=s.mode==='test';
  const trial = test ? (s.step === lastStep ? 3 : -1) : s.step === lastStep ? 0 : s.step === 0 ? 1 : s.step === 1 ? 2 : -1;
  function compareTraining(next: number) {
    const step = [lastStep, 0, 1, lastStep][next];
    set(old => ({ ...old, mode: next === 3 ? 'test' : 'learn', step, selected: 0, sample: 1, compared: false }));
  }
  function switchMode(mode:State['mode']) {
    set(old=>({...old,mode,compared:false}));
  }
  const name=s.sample===1?'花':'鸟';
  return <Widget><div className="cs-engraving" data-phase={s.mode}>
    <div className="cs-plate-head"><div><h4>{test?'固定这条提示，换一张图':'同一个 a，会学出相同的数值吗？'}</h4><p>{test?'保持候选「花」与四个上下文不动，只更换测试图像。':'位置 1 和位置 4 都从单词 a 的嵌入出发。亮点沿轨迹从起点走向所选训练步。'}</p></div>
      <div className="cs-mode" role="group" aria-label="选择实验"><button type="button" aria-pressed={!test} onClick={()=>switchMode('learn')}>训练提示</button><button type="button" aria-pressed={test} onClick={()=>switchMode('test')}>固定后换图</button></div>
    </div>
    <LabSteps label="追踪提示里的两个 a" steps={trainingTrials} index={trial} onChange={compareTraining}/>
    <div className="cs-figure">
      <figure className="cs-trajectory"><figcaption><strong>上下文位置的二维轨迹</strong><span>{test?'冻结快照':'第 '+s.step+' 步'}</span></figcaption>
        <VectorPlot step={s.step} selected={s.selected} test={test}/>
        <div className="cs-legend"><span><i/>位置 1 · a</span><span><i/>位置 4 · a</span></div>
      </figure>
      <section className="cs-current"><div className="cs-ribbon-title">当前提示 <span>类别名称固定</span></div>
        <div className="cs-ribbon" role="group" aria-label="选择一个上下文位置查看数值">{slots.map((slot,i)=><button type="button" key={i} aria-label={`位置 ${i+1}，初始词 ${slot.word}`} aria-pressed={s.selected===i} onClick={()=>set(old=>({...old,selected:i}))}>
          <small>v<sub>{i+1}</sub></small><b>{slot.word}</b></button>)}<span className="cs-class-word"><small>类别</small><b>flower</b></span>
        </div>
        <div className="cs-position-reading"><strong>位置 {s.selected+1}</strong><span>{format(valueAt(s.selected,s.step))}</span></div>
        {!test?<div className="cs-operate">
          <div className="cs-controls-heading"><label htmlFor="cs-learn-step">观察哪一步的提示</label><output htmlFor="cs-learn-step">{s.step} / {lastStep}</output></div>
          <input type="range" id="cs-learn-step" min="0" max={lastStep} value={s.step} onChange={e=>{const step=Number(e.target.value);set(old=>({...old,step}));}}/>
          <div className="cs-actions"><button type="button" className="cs-major" onClick={()=>switchMode('test')}>冻结并换图 →</button></div>
        </div>:<div className="cs-test-sample">
          <div className="cs-sample-view"><div key={s.sample}><SampleIllustration sample={s.sample}/></div><span><strong>{name}图</strong><small>图像特征 x</small><b>{s.sample===1?'(0.28, 0.96)':'(0.94, 0.34)'}</b></span></div>
          <button type="button" className="cs-major" onClick={()=>set(old=>({...old,sample:old.sample===1?0:1,compared:true}))}>换成{ s.sample===1?'鸟':'花'}图 ⇄</button>
        </div>}
      </section>
    </div>
    <div className="cs-reading" role="status" aria-live="polite"><strong>{test?(s.compared?'换图完成':'提示已冻结'):s.step===0?'两个 a 从同一点出发':'同一个词，两个位置分开了'}</strong><span>{test?(s.compared?'图像特征 x 已改变。四个上下文仍停在原来的坐标，同一候选的文本特征也保持相同。':'现在只改变测试图像，核对左图中的圆点和菱形是否移动。'):s.step===0?'初始值都是 (0.48, 0.32)。CoOp 给每个位置各自的可学习向量。':'位置 1 和位置 4 可以分别学习。上面的英文仅标记初始化用词，更新后的向量无需对应词典里的某个词。'}</span></div>
    <p className="cs-plate-source">二维轨迹是教学构造。论文用标注样本优化分类损失，并冻结图像和文本编码器。见 §3.1 式 (2) 与训练设置。</p>
  </div></Widget>;
}
