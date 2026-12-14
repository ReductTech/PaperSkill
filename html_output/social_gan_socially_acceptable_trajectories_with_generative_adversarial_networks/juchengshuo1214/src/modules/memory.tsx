import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Memory(){let [n,set]=useState(7),[k,swap]=useState(0),[playing,play]=useState(false)
React.useEffect(()=>{if(!playing)return;if(n>=7){play(false);return}const timer=setTimeout(()=>set(n+1),550);return ()=>clearTimeout(timer)},[n,playing])
const series=[0,1].map(m=>{let c=0;return [0,0,1,2,3,2,1,0].map((v,j)=>{const y=m?-v:v,prev=c;c=.8*c+.5*Math.tanh(y);return {y,c,h:.9*Math.tanh(c),prev}})})
const a=series[k][n]
return <div className="sg split equal"><section>
<div className="sg-top"><Tabs labels={['先上行','先下行']} i={k} set={swap}/><button className="sg-action" onClick={()=>{set(0);play(true)}}>重播 8 步</button></div>
<svg viewBox="0 0 695 315" className="sg-plot"><path d="M38 141 H660" stroke="#c1ccdc" strokeWidth="2"/><text x="4" y="150">0</text>
{series.map((s,j)=><g key={j} opacity={j===k?1:.28}><polyline points={s.slice(0,n+1).map((pt,b)=>(46+85*b)+','+(141-pt.h*138)).join(' ')} fill="none" stroke={j?P:B} strokeWidth="6"/>{s.slice(0,n+1).map((pt,b)=><circle key={b} cx={46+85*b} cy={141-pt.h*138} r={b===n?11:6} fill={j?P:B}/>)}</g>)}
{series[0].map((_,j)=><text key={j} textAnchor="middle" x={46+j*85} y="303">{j+1}</text>)}</svg>
<Slider title={'第 '+(n+1)+' 步　·　纵向位移 '+a.y} i={n} max={7} set={v=>{play(false);set(v)}}/></section>
<section className="wash compact"><h3>放大一个记忆单元</h3>
<div className="math"><Hint meaning="当前的细胞记忆">c</Hint> = 0.8 × <Hint meaning="上一时刻保留的记忆">{fmt(a.prev)}</Hint> ＋ 0.5 × <Hint meaning="将纵向位移映射到负一与一之间的候选记忆">tanh({a.y})</Hint></div>
<Score title="细胞记忆 c" value={fmt(a.c)}/><Score title="输出 h 为 0.9 × tanh(c)" value={fmt(a.h)} color={k?P:B}/>
<div className="sg-note">{n===7?'两段历史的末步都在水平走，记忆却一正一负。':'浅色曲线表示另一段历史的隐状态。'} 这里固定门值，实际网络会学习如何取舍。</div></section></div>}
