import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Adversary(){const [i,set]=useState(0),[s,change]=useState(55),[round,next]=useState(1),p=s/100,g=i===2
function update(){change(Math.max(5,Math.min(95,Math.round(100/(1+Math.exp(-(Math.log(p/(1-p))+.9*((g?1:0)-p))))))));if(g)next(round+1);set((i+1)%3)}
return <div className="sg split equal"><section className="compact">
<h3>第 {round} 轮　·　当前高亮的是要更新的网络</h3>
<div className="sg-steps">{['① 判别器','② 判别器','③ 生成器'].map((q,j)=><b key={j} className={j===i?'now':''}>{q}</b>)}</div>
<div className="sg-seq"><span>8 步历史</span><b>真实未来</b><em style={{color:g?'#738398':G}}>{g?'本项不用':'判为真实'}</em></div>
<div className="sg-seq"><span>8 步历史</span><b style={{color:P,background:'#eee9fb'}}>生成未来</b><em style={{color:g?G:R}}>{g?'希望判真':'判为生成'}</em></div>
<div className="sg-tabs"><button className="sg-action" onClick={update}>更新{g?'生成器':'判别器'}，进入下一步</button><button onClick={()=>{set(0);change(55);next(1)}}>重置</button></div>
</section><section className="wash compact"><h3>假样本的对抗损失</h3>
<Slider title={'被判为真的分数 p　'+fmt(p)} i={s} set={change} min={5} max={95}/>
<div className="sg-eq">− ln ( <Hint meaning={g?'生成器希望判别器给出高分':'判别器认为生成样本为假的概率'}>{g?'p':'1 − p'}</Hint> ) = {fmt(-Math.log(g?p:1-p))}</div>
<p>{g?'固定判别器，通过它反传，调整生成器让分数升高。':'固定生成器，调整判别器让假样本分数降低。'}</p>
<div className="sg-note">按钮只模拟评分变化。完整训练还包括真样本判别和轨迹重建。</div></section></div>}
