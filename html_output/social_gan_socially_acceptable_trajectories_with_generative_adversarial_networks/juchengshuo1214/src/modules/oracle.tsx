import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Oracle(){const [guess,set]=useState(0),[show,reveal]=useState(false),[metric,mode]=useState(0);
const a=[.1,.2,.2,1.1],b=[1.2,1.1,.8,0],err=(d:number[])=>metric?d[3]:d.reduce((p,q)=>p+q,0)/4
return <div className="sg split"><section className="wash"><h3>同一位行人的两条候选　·　示例</h3>
<svg viewBox="0 0 755 330" className="sg-plot" style={{height:show?250:325}}>{[0,1,2,3].map(j=><g key={j}><line x1={205+j*150} x2={205+j*150} y1="20" y2="284" stroke="#cdd8e0" strokeWidth="2"/><text x={205+150*j} y="322" textAnchor="middle">第 {j+1} 步</text></g>)}
{[a,b,...(show?[[0,0,0,0]]:[])].map((d,r)=><g key={r} stroke={[B,P,G][r]} fill={[B,P,G][r]}>
<polyline fill="none" strokeWidth={guess===r?8:5} strokeDasharray={r===2?'10 8':''} points={'55,165 '+d.map((v,j)=>(205+150*j)+','+(165+v*(r===1?92:-92))).join(' ')}/>
{d.map((v,j)=><circle key={j} cx={205+150*j} cy={165+v*(r===1?92:-92)} r={r===2?6:10}/>)}</g>)}</svg>{show&&<div className="sg-dist">A　0.1、0.2、0.2、1.1 米<br/>B　1.2、1.1、0.8、0 米</div>}<div className="sg-legend"><b style={{color:B}}>蓝线 A</b>　　 <b style={{color:P}}>紫线 B</b>　　 {show?'绿虚线为真值':'真值暂时隐藏'}</div></section>
<section>{!show?<><h3>先试着做一次预测</h3><Tabs labels={['我选 A','我选 B']} i={guess} set={set}/><p>现在只有历史和两种候选。你能知道未来四步，哪条离实际位置更近吗？</p><button className="sg-action" onClick={()=>reveal(true)}>揭晓真实未来</button></>:<><Tabs labels={['沿途 ADE','终点 FDE']} i={metric} set={mode}/><Score title="蓝线 A" value={fmt(err(a))+' 米'} color={B}/><Score title="紫线 B" value={fmt(err(b))+' 米'} color={P}/><p>你选了 {'AB'[guess]}。{metric?'只看终点，B 恰好命中。':'把四步距离取平均，A 更接近。'}离线评测能查真值，实际预测时做不到。</p><button className="sg-action" onClick={()=>reveal(false)}>隐藏真值，再选一次</button></>}</section></div>}
