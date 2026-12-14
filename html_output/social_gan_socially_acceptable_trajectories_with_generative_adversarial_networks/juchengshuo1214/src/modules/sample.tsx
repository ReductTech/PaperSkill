import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Sampling(){const [a,change]=useState(6),[dir,set]=useState(0),z=a/10
const point=(t:number,r:number)=>[150+460*t*(dir?1+r*.22:1),165-(dir?0:r*126*t*t)]
const path=(r:number)=>Array.from({length:51},(_,i)=>point(i/50,r).join(',')).join(' ')
return <div className="sg split"><section className="wash compact"><Tabs labels={['改变方向','改变速度']} i={dir} set={set}/>
<Clock>{t=><svg viewBox="0 0 760 335" className="sg-plot"><path d="M22 165 H150" stroke={B} strokeWidth="8" strokeDasharray="12 6"/><text x="28" y="128">历史</text>
{[-1,-.5,0,.5,1].map(r=><polyline key={r} points={path(r)} fill="none" stroke="#bccbd9" strokeWidth="4" strokeDasharray="8 8"/>)}
<polyline points={path(z)} stroke={G} strokeWidth="7" fill="none"/><Person x={point(t,z)[0]} y={point(t,z)[1]} phase={t*51} turn={dir?0:Math.atan(-.548*t*z)*57} color={G}/></svg>}</Clock>
<Slider title={'沿选定方向移动　'+z.toFixed(1)+'　·　曲线为示意'} min={-10} max={10} i={a} set={change}/></section>
<section className="compact"><div className="math"><Hint meaning="初始化解码器的隐状态">h₀</Hint> = <Hint meaning="把甲自己的运动记忆和人群影响融合为上下文">MLP(h, P)</Hint> ⊕ <Hint meaning="随机噪声向量，圆圈加号表示拼接">z</Hint></div>
<p>{dir?'预测时长相同，走得越快，终点越远。':'历史不变，未来可以向上弯，也可以向下弯。'}滑块控制的是示例曲线。</p>
<Score title={dir?'相对基准速度':'终点偏转方向'} value={dir?fmt(1+z*.22)+' 倍':z>0?'向上':z<0?'向下':'直行'} color={G}/>
<div className="sg-note">滑块控制合成示例。论文只观察到某些潜空间方向对应速度或方向变化。</div>
<a className="sg-ref" href="https://arxiv.org/pdf/1803.10892#page=8" target="_blank" rel="noreferrer">查看原论文图 7 ↗</a></section></div>}
