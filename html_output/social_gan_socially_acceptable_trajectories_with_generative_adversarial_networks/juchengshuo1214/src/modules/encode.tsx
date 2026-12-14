import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Encoding(){const [i,set]=useState(5),d=[0,0,1,2,3,2,1,0];const x=i?2:0,y=d[i]
return <div className="sg split"><section><h3>甲的 8 个观测点　·　示例</h3>
<svg viewBox="0 0 760 300" className="sg-plot">{[60,120,180,240].map(a=><path key={a} d={'M20 '+a+' H740'} stroke="#d7deea" strokeWidth="2" />)}
{d.map((_,j)=>{let cx=65+90*j,cy=246-16*d.slice(0,j+1).reduce((u,v)=>u+v,0);return <g key={j}>{j>0&&<line x1={cx-90} x2={cx} y1={cy+16*d[j]} y2={cy} stroke={j<=i?B:'#b6c6d7'} strokeWidth="6"/>}<circle cx={cx} cy={cy} r={j===i?14:8} fill={j===i?O:B}/><text x={cx} y={cy-28} textAnchor="middle">{j+1}</text></g>})}</svg>
<Slider title={'第 '+(i+1)+' 步，位移为 ('+x+', '+y+')'} i={i} set={set} max={7}/></section>
<section className="wash"><h3>共享线性层的前两个输出</h3><div className="sg-eq"><Hint meaning="第一行示例权重为 2 和 1，偏置为 0">2 × {x} ＋ {y}</Hint> = {2*x+y}</div>
<div className="sg-eq"><Hint meaning="第二行示例权重为 1 和负 1，偏置为 0">{x} − {y}</Hint> = {x-y}</div>
<p>同样的两个数，换 16 组可学习的权重和偏置，就能得到 16 个特征。</p>
<div className="sg-note">LSTM 每次读入这 16 个数，更新甲自己的 16 维隐状态。首步位移补零。</div></section></div>}
