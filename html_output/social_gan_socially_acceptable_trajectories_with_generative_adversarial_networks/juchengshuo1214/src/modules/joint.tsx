import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Joint(){const [k,sw]=useState(1),[n,set]=useState(16),r=[[.2,1.2],[n/10,.4]],tot=[r[0][0]+r[1][0],r[0][1]+r[1][1]],a=tot[0]<=tot[1]?0:1
const winner=(j:number)=>k?a:r[j][0]<=r[j][1]?0:1
const score=(r[0][winner(0)]+r[1][winner(1)])/2
return <div className="sg split equal"><section className="compact">
<h3>两次采样中的终点误差　·　米</h3>
<div className="sg-grid">{['行人','样本 A','样本 B'].map(v=><b key={v}>{v}</b>)}{r.map((row,j)=><React.Fragment key={j}><span>{j?'乙':'甲'}</span>{row.map((x,l)=><span key={l} className={l===winner(j)?'chosen':''}>{fmt(x)}</span>)}</React.Fragment>)}
<b>合计</b>{tot.map((v,l)=><b key={l}>{fmt(v)}</b>)}</div>
<Slider title={'样本 A 中乙的误差　'+fmt(n/10)+' 米'} min={1} max={24} i={n} set={set}/></section>
<section className="wash compact"><Tabs labels={['各挑各的','按场景选']} i={k} set={sw}/>
<Score title="平均终点误差" value={fmt(score)+' 米'} color={k?G:B}/>
<p>{k?'先把每列两人的误差相加，选总和最小的整列，再除以人数。当前选择样本 '+(a?'B':'A')+'。':winner(0)!==winner(1)?'甲选 A，乙选 B。两个人各自取了最好的结果，但这个组合从未一起生成过。':'此时两人恰好都选 A。试着把乙的误差调大到 1.6 米。'}</p>
<div className="sg-note">作者评测代码按场景选。每次采样里的所有人共同构成一个未来。</div></section></div>}
