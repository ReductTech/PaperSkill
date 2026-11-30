import React, {useState} from 'react';
import {useCoverPlayback} from '../components/CoverPlayback';
import {SymbolHint} from '../components/SymbolHint';

const q='写《傲慢与偏见》的作家出生在哪个村庄？';
const cards=[
 ['作品索引','《傲慢与偏见》的作者是简·奥斯汀。'],
 ['人物档案','简·奥斯汀出生在英国汉普郡斯蒂文顿。'],
 ['无关档案','《爱玛》于 1815 年出版。'],
];
function Frame({children}:{children:React.ReactNode}) {return <div className="sr">{children}</div>;}
function Box({title,children,tone=''}:{title:string;children:React.ReactNode;tone?:string}) {return <section className={'sr-box '+tone}><h3>{title}</h3>{children}</section>;}
function Slip({label,children}:{label:string;children:React.ReactNode}) {return <div className="sr-slip"><span>{label}</span><div>{children}</div></div>;}
function Pick({options,value,onSet}:{options:string[];value:number;onSet:(n:number)=>void}){return <div className="sr-buttons">{options.map((x,i)=><button key={x} aria-pressed={i===value} onClick={()=>onSet(i)}>{x}</button>)}</div>;}
function Archive({index}:{index:number}){return <div className="sr-drawer" role="img" aria-label="档案柜">{['作品','人物','旁支'].map((x,i)=><div key={x} className={index===i?'sr-open':''}><strong>{x}</strong><i/></div>)}</div>;}
function Hero({adaptive}:{adaptive:boolean}) {
 const {progress}=useCoverPlayback();
 const step=progress<.30?0:progress<.66?1:2;
 return <Frame><Archive index={adaptive?step===0?-1:step-1:step===0?-1:0}/><div className="sr-hero-slip"><Slip label={step===0?'用户问题':adaptive&&step===2?'第二次查询':'第一次查询'}>{step===0?q:adaptive&&step===2?'简·奥斯汀出生地 → 斯蒂文顿':'《傲慢与偏见》作者 → 简·奥斯汀'}</Slip></div></Frame>;
}
export function HeroOld(){return <Hero adaptive={false}/>;}
export function HeroNew(){return <Hero adaptive/>;}

export function Gap(){
 const [n,change]=useState(0);
 return <Frame><Pick options={['只调一次档案','按证据继续查']} value={n} onSet={change}/><div className="sr-duo"><Box title="档案柜"><Archive index={n}/><p>{q}</p></Box><Box title={n?'找到了出生地':'目前只找到了作者'} tone={n?'sr-green':''}><Slip label="第一跳">{cards[0][1]}</Slip>{n===1&&<Slip label="第二跳">{cards[1][1]}</Slip>}<p>{n?'有了作者姓名，第二轮查询就能直接定位人物档案。':'第一次检索只给出了实体，出生地仍缺乏证据。'}</p></Box></div><p className="sr-note">教学示例。一次检索有时也能召回两跳证据，结果取决于语料和检索器。</p></Frame>;
}
const trace=[
 ['<think>','先确定作者，再查作者的出生地。'],
 ['<search>','《傲慢与偏见》作者'],
 ['<information>',cards[0][1]],
 ['<search>','简·奥斯汀 出生地'],
 ['<information>',cards[1][1]],
 ['<answer>','斯蒂文顿'],
];
export function Rollout(){
 const [n,set]=useState(1);
 return <Frame><div className="sr-buttons"><button onClick={()=>set(Math.min(n+1,trace.length))} disabled={n===trace.length}>推进一段</button><button onClick={()=>set(1)}>重置</button><span>轨迹 {n} / {trace.length}</span></div><div className="sr-duo sr-trace"><Box title="当前上下文">{trace.slice(0,n).map(([tag,s],i)=><Slip key={i} label={tag}>{s}</Slip>)}</Box><Box title="谁写入了这段文字？"><Archive index={n>=5?1:n>=3?0:-1}/><p>{trace[n-1][0]==='<information>'?'检索环境写回结果，模型下一步可以读到它。':'这段文字由模型生成。遇到闭合的搜索标签，系统会执行查询。'}</p></Box></div></Frame>;
}
export function Query(){
 const [n,set]=useState(0);
 return <Frame><div className="sr-duo"><Box title="已知作者是简·奥斯汀"><Pick options={['继续搜作品标题','改搜作者与出生地']} value={n} onSet={set}/><Archive index={n}/></Box><Box title={n?'证据补齐':'证据没有推进'} tone={n?'sr-green':''}><Slip label="发送查询">{n?'简·奥斯汀 出生地':'傲慢与偏见'}</Slip><Slip label="固定演示语料">{cards[n][1]}</Slip><p>{n?'现在可以根据两跳证据作答。':'已知作者姓名，当前缺的是人物属性。'}</p></Box></div><p className="sr-note">演示用固定查询映射。论文实验使用 E5 检索 2018 年 Wikipedia，每次默认返回 3 段。</p></Frame>;
}
export function Reward(){
 const [n,set]=useState(0);
 return <Frame><div className="sr-duo"><Box title="选择模型最终答案"><Pick options={['斯蒂文顿','简·奥斯汀','汉普郡']} value={n} onSet={set}/><Slip label="标准答案">斯蒂文顿</Slip><Slip label="答案标签">{['斯蒂文顿','简·奥斯汀','汉普郡'][n]}</Slip></Box><Box title="结果奖励 · Exact Match" tone={n===0?'sr-green':''}><div className="sr-big">r = {n===0?'1':'0'}</div><p>{n===0?'最终答案匹配。':'答案没有匹配目标地点。'}</p><p>奖励依据最终答案。两条证据路径只要得到同一个匹配答案，就会得到相同的 EM 奖励。</p></Box></div></Frame>;
}
export function Mask(){
 const [n,set]=useState(1);
 const bits=[1,1,0,0,1];
 return <Frame><Pick options={['对全部位置计损失','启用检索掩码']} value={n} onSet={set}/><div className="sr-tiles">{['推理','查询','片段 A','片段 B','答案'].map((x,i)=><div key={x} data-off={!!n&&!bits[i]}><strong>{x}</strong><span>{i===2||i===3?'检索环境':'模型生成'}</span><b>{n?bits[i]:1}</b></div>)}</div><div className="sr-duo"><Box title="进入损失的示例位置"><div className="sr-big">{n?'3 / 5':'5 / 5'}</div></Box><Box title="原始上下文"><p>五个位置仍都能被读到。<SymbolHint meaning="模型生成位置取 1，检索返回位置取 0">I(yₜ)</SymbolHint> 只决定该位置是否直接计入策略损失。</p></Box></div></Frame>;
}
export function Opt(){
 const [n,set]=useState(0);
 return <Frame><Pick options={['PPO','GRPO']} value={n} onSet={set}/><div className="sr-duo"><Box title={n?'同题生成一组轨迹':'训练一个价值函数'}><Slip label="优势估计">{n?'用同一问题多条轨迹的相对奖励估计优势。':'用价值函数和 GAE 估计动作优势。'}</Slip><Slip label="两者共有">策略比率裁剪，检索位置掩码。</Slip></Box><Box title={n?'演示组内奖励':'优势依赖价值估计'} tone="sr-green"><div className="sr-big">{n?'[1, 0, 1, 0, 0]':'Vφ + GAE'}</div><p>{n?'这组均值为 0.4。两个得分为 1 的样本相对组内均值占优。':'过程仍由终局答案奖励驱动，价值函数为不同位置估计后续回报。'}</p></Box></div></Frame>;
}
const datasets=['NQ †','TriviaQA','PopQA','HotpotQA †','2Wiki','Musique','Bamboogle','平均'];
const comparison=[
 ['R1-base', [.297,.539,.202,.242,.273,.083,.296,.276]],
 ['RAG', [.349,.585,.392,.299,.235,.058,.208,.304]],
 ['Rejection Sampling', [.360,.592,.380,.331,.296,.123,.355,.348]],
 ['Search-R1-base', [.480,.638,.457,.433,.382,.196,.432,.431]]
] as const;
function Bars({rows}:{rows:readonly (readonly [string,number])[]}){
 return <div className="sr-chart" aria-label="Exact Match 百分比">{rows.map(([name,v],i)=><div className="sr-bar" key={name}><span>{name}</span><div><i style={{width:(v*100)+'%',background:i===rows.length-1?'var(--green)':'var(--blue)'}}/></div><strong>{(v*100).toFixed(1)}%</strong></div>)}</div>;
}
export function Results(){
 const [n,set]=useState(7);
 return <Frame><Pick options={datasets} value={n} onSet={set}/><Box title="Qwen2.5-7B 组 · Exact Match"><Bars rows={comparison.map(([k,v])=>[k,v[n]])}/><p className="sr-note">来源：COLM 2025 论文表 2。† 为域内。结果为该实验设置下的对照。</p></Box></Frame>;
}
export function MaskEvidence(){
 const [n,set]=useState(0);
 const names=['七项平均','HotpotQA','Musique'];
 const rows=[[.343,.431],[.325,.433],[.108,.196]][n];
 return <Frame><Pick options={names} value={n} onSet={set}/><div className="sr-duo"><Box title="表 4 · Exact Match"><Bars rows={ [['无掩码',rows[0]],['有掩码',rows[1]]] }/><p>差值 {((rows[1]-rows[0])*100).toFixed(1)} 个百分点。</p></Box><Box title="如何读这组消融？"><Archive index={n}/><p>原论文在这一设置下发现掩码提升了效果。掩掉的是检索返回的学习位置，检索证据仍在输入上下文里。</p></Box></div></Frame>;
}
export function AlgoEvidence(){
 const [n,set]=useState(0);
 const groups=[[.350,.431],[.396,.385],[.312,.303],[.336,.325]];
 return <Frame><Pick options={['7B Base','7B Instruct','3B Base','3B Instruct']} value={n} onSet={set}/><div className="sr-duo"><Box title="表 3 · 七数据集平均 EM"><Bars rows={ [['GRPO',groups[n][0]],['PPO',groups[n][1]]] }/></Box><Box title="先固定模型，再比较优化器"><Archive index={n%3}/><p>{groups[n][1]>groups[n][0]?'这一组里 PPO 得分更高。':'这一组里 GRPO 得分更高。'} 模型规模和是否指令微调会改变对照结论。</p></Box></div></Frame>;
}
export function Limits(){
 const [n,set]=useState(0);
 return <Frame><Pick options={['两次检索都命中','第二次返回无关内容','一开始预算只够一次']} value={n} onSet={set}/><div className="sr-duo"><Box title="手动切换检索环境"><Slip label="第一跳">{cards[0][1]}</Slip><Slip label="第二跳">{n===2?'预算耗尽':cards[n===0?1:2][1]}</Slip><Archive index={n===2?0:n===0?1:2}/></Box><Box title={n===0?'证据足够':'证据还缺一跳'} tone={n===0?'sr-green':''}><p>{n===0?'已知作者和出生地，可以作答。':'这条演示轨迹无法验证出生地。可以换查询，或在应用层设证据门槛。'}</p><p>原论文用 EM 衡量问答正确性。证据门槛和弃权属于应用扩展，有独立的评估需求。</p></Box></div></Frame>;
}
