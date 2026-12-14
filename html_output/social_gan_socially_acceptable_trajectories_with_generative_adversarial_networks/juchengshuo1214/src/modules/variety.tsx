import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Variety(){const [truth,pick]=useState(0),[n,set]=useState(2),[mode,sw]=useState(0)
const rows=[[1,1.8,2.3,2.8],[.15,.3,.35,.4],[-.8,-1.9,-2.4,-2.7]].slice(0,n+1)
const gt=[[.7,1.5,2,2.5],[-.6,-1.3,-2,-2.3]][truth]
const loss=rows.map(r=>{let e=r.map((x,i)=>x-gt[i]);return mode?e.reduce((s,x,j)=>s+(x-(e[j-1]||0))**2,0)/4:Math.hypot(...e)})
const best=Math.min(...loss),index=loss.indexOf(best),names=['A','B','C']
return <div className="sg split equal"><section className="wash compact">
<Tabs labels={['真值向上','真值向下']} i={truth} set={pick}/>
<svg viewBox="0 0 650 315" className="sg-plot">{[1,2,3,4].map(i=><path d={'M'+(48+i*132)+' 24 V288'} key={i} stroke="#cbd7df" strokeWidth="2"/>)}
{[...rows,gt].map((r,j)=>{const actual=j===rows.length,c=actual?O:j===index?G:B;return <g key={j}><polyline points={'48,157 '+r.map((x,i)=>(180+i*132)+','+(157-44*x)).join(' ')} fill="none" stroke={c} strokeWidth={actual?5:j===index?8:4} strokeDasharray={actual?'10 8':''}/>{!actual&&<text x="603" y={166-r[3]*44}>{names[j]}</text>}{r.map((x,i)=><circle key={i} cx={180+i*132} cy={157-44*x} r={actual?5:7} fill={c}/>)}</g>})}</svg>
<div className="sg-legend">橙虚线为真值　·　绿色为重建项选中的整条路线</div>
<Tabs labels={['1 条','2 条','3 条候选']} i={n} set={set}/></section>
<section className="compact"><Tabs labels={['论文式 5','代码中的位移损失']} i={mode} set={sw}/>
<div className="math">{mode?<Hint meaning="四个时间步的相对位移平方误差均值，再对候选取最小值">minₖ ¼ Σₜ ‖Δŷₜ⁽ᵏ⁾ − Δyₜ‖²</Hint>:<Hint meaning="Y 为四步真实位置，Ŷ 为第 k 条完整预测，取欧氏距离最小者">minₖ ‖Y − Ŷ⁽ᵏ⁾‖₂</Hint>}</div>
<div className="sg-loss">{loss.map((v,j)=><div key={j} className={j===index?'win':''}>{names[j]}<b>{fmt(v)}</b></div>)}</div>
<p>本次选中 {names[index]}，损失为 {fmt(best)} {mode?'米²':'米'}。先算完一整条的误差，再在候选间取最小。</p>
<div className="sg-note">一人四步，横坐标都相同。切换口径时，位置距离和位移平方误差不能直接比大小。</div></section></div>}
