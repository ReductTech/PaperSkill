import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Collapse(){const [n,set]=useState(85)
return <div className="sg stack tight"><div className="sg-pair">{[.04,n/100].map((v,k)=><section key={k} className="wash compact">
<h3>{k?'调节生成器对噪声的响应':'几乎忽略噪声'}</h3>
<Clock>{t=><svg viewBox="0 0 600 240" className="sg-plot"><path d="M18 120 H142" stroke={B} strokeWidth="7" strokeDasharray="12 5"/>
{[-1,-.5,0,.5,1].map((z,j)=><g key={j}><path d={'M142 120 Q352 120 562 '+(120-z*v*104)} stroke={k?G:B} strokeWidth="5" opacity=".72" fill="none"/><circle cx={142+t*420} cy={120-z*v*104*t*t} r="9" fill={k?G:B}/></g>)}</svg>}</Clock>
<div className="sg-legend">最远两个终点相距 {fmt(4*v)} 米</div></section>)}</div>
<div className="sg-bottom"><Slider title={'调节右图的响应强度　'+fmt(n/100)} i={n} max={100} set={set}/><div className="sg-note">噪声不同，结果仍可能挤在一起。怎样让网络愿意保留多种合理走法，又不奖励随意乱走？</div></div></div>}
