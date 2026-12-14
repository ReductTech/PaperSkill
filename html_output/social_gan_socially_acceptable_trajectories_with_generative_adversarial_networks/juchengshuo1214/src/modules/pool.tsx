import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Pooling(){const [d,set]=useState(2),[mode,sw]=useState(1)
function net([x,y,h]:number[]){return [9-x,h+y,x].map(v=>Math.max(0,v))}
const u=[d,0,2],v=[4,2,5],a=net(u),b=net(v),max=a.map((z,j)=>Math.max(z,b[j]))
return <div className="sg split pool"><section className="wash compact"><h3>甲在原点，乙和丙在右侧</h3>
<svg viewBox="0 0 580 280" className="sg-plot">{Array.from({length:9},(_,i)=><path key={i} d={'M'+(57+i*58)+' 36 V240'} stroke="#d4dfe5" strokeWidth="2"/>)}
<path d={'M57 202 L'+(57+58*d)+' 202 M57 202 L289 86'} stroke={B} strokeDasharray="6 6" strokeWidth="4" fill="none"/>
<Person x={57} y={202} color={B}/><Person x={57+58*d} y={202} color={O} turn={180}/><Person x={289} y={86} color={P} turn={130}/><text x="42" y="260">甲</text><text x={43+58*d} y="260">乙</text><text x="321" y="96">丙</text></svg>
<Slider title={'甲乙相距 '+d+' 米'} min={1} max={8} i={d} set={set}/></section>
<section className="compact"><Tabs labels={['① 拼接与 MLP','② 逐列取最大值']} i={mode} set={sw}/>
{mode===0?<><p>把相对位置和一维运动特征拼起来。乙得到 ({d}, 0, 2)，丙得到 (4, 2, 5)。</p>
<div className="math"><Hint meaning="相对横坐标、相对纵坐标与邻居的运动特征">(x, y, h)</Hint> → <Hint meaning="用同一组示例权重做线性变换，负数置零">ReLU(9−x, h＋y, x)</Hint></div>
<div className="sg-note">乙的结果为 ({a.join(', ')})，丙的结果为 ({b.join(', ')})。这里简化了位置嵌入和网络权重。</div></>:<>
<div className="sg-matrix">{[['来自乙',...a],['来自丙',...b],['池化结果',...max]].map((r,j)=><div key={j}>{r.map((z,l)=><span key={l} className={j===2?'answer':l&&z===max[l-1]?'won':''}>{z}</span>)}</div>)}</div>
<p>第一列由{a[0]===b[0]?'乙和丙并列贡献':a[0]>b[0]?'乙贡献':'丙贡献'}，第二列始终由丙贡献。每列独立比较，可以保留不同人的信息。</p>
<div className="sg-note">把乙从 2 米移到 7 米，观察第一列和第三列的来源怎样交换。</div></>}</section></div>}
