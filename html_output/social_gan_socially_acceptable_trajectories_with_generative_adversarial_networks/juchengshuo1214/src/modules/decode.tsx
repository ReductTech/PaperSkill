import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Decoding(){const [i,set]=useState(2),[d,change]=useState(2);let x=1,y=1
const states=Array.from({length:5},(_,j)=>{let dy=j?d/2**(j-1):0;if(j){x+=2;y+=dy}return {x,y,dy}})
const prev=states[i-1],now=states[i]
return <div className="sg stack tight recurrent"><div className="sg-top"><Tabs labels={['第 1 步','第 2 步','第 3 步','第 4 步']} i={i-1} set={v=>set(v+1)}/><span className="cite">示例规则　·　从第二步起，纵向位移每次减半</span></div>
<div className="sg-arrow">{states.map(({x,y,dy},j)=><div key={j} className={j===i?'live':j<i?'past':''}><b>{j?'第 '+j+' 步':'最后观测'}</b><strong>({x}, {fmt(y)})</strong><span>位移 (2, {fmt(dy)})</span></div>)}</div>
<div className="sg-bottom"><div><Slider title={'调整首个预测的纵向位移　'+d} min={-2} max={2} i={d} set={change}/><p>改动第一步，后面的输入和位置都会改变。模型沿途看不到未来真值。</p></div>
<div className="wash compact"><h3>第 {i} 步怎样算？</h3><p>{i===1?'观测':'预测'}位移 (2, {fmt(prev.dy)})，输出 (2, {fmt(now.dy)})。</p>
<div className="math"><Hint meaning="上一时刻的纵坐标">{fmt(prev.y)}</Hint> ＋ <Hint meaning="本步纵向位移">({fmt(now.dy)})</Hint> = <Hint meaning="当前纵坐标">{fmt(now.y)}</Hint></div></div></div></div>}
