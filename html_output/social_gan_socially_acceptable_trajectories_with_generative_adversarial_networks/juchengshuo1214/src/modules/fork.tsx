import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
import {spot} from './street'
export function Crossing(){const [m,set]=useState(1)
const gap=Math.min(...Array.from({length:1001},(_,i)=>{const t=i/1000,[x,y]=spot(t,m);return Math.hypot(x-360,y-(368-336*t))/80}))
return <div className="sg split"><div className="sg-fig"><Clock key={m}>{t=><Road m={m} t={t}/>}</Clock><div className="sg-legend">甲从左向右走　·　乙从下向上走　·　轨迹示意</div></div>
<section><h3>让甲怎么走？</h3><Tabs labels={['直行','绕行','减速']} i={m} set={set}/><Score title="最小中心距离" value={fmt(gap)+' 米'} color={m?G:R}/>
<p>{['两人同时走到路中间。单独外推每个人的速度，会忽略他们的相互影响。','甲在相遇前先拐弯，从乙前方绕过。改变方向，可以错开两人的位置。','甲沿原路慢走，等乙先过。两条路线仍相交，但两人到达的时间变了。'][m]}</p>
<div className="sg-note">只记录到一次绕行，能否断定减速就不合理？</div></section></div>}
