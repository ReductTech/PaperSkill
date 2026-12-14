import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Baseline(){const [d,set]=useState(4),[mode,sw]=useState(0),inside=d<=3,linked=inside||mode===1
return <div className="sg split equal"><section className="wash compact"><Tabs labels={['Social LSTM','Social GAN']} i={mode} set={sw}/>
<svg viewBox="0 0 630 285" className="sg-plot">
{mode===0&&<g stroke="#abc1ce" strokeWidth="2">{Array.from({length:7},(_,j)=><path key={j} d={'M'+(100+j*57)+' 28 v228 M100 '+(28+j*38)+' h342'}/>)}</g>}
{linked&&<path d={'M271 142 L'+(271+d*57)+' 122'} stroke={G} strokeWidth="5" strokeDasharray="9 6"/>}
<Person x={271} y={142} color={B}/><Person x={271+d*57} y={122} turn={180} color={O}/>
<text x="254" y="197">甲</text><text x={257+d*57} y="76">乙</text></svg>
<Slider title={'乙在甲右侧 '+d+' 米'} min={1} max={5} i={d} set={set}/></section>
<section><h3 style={{color:linked?G:R}}>{linked?'乙参与这次计算':'乙走出了甲的局部网格'}</h3>
<p>{mode?'给甲和乙配成一对，用相对位置和乙的运动特征计算影响。能参与计算，未必能在池化时胜出。':'Social LSTM 把附近行人的隐状态按格子汇总。网格外的人即使正在靠近，也不能直接参与这次局部池化。'}</p>
<div className="sg-note">固定甲乙相距 4 米，切换两种方法。网格只覆盖左右各 3 米，成对计算还能读到乙的运动信息。</div>
<div className="cite">网格尺寸为教学设定　·　<a className="sg-ref" href="https://arxiv.org/pdf/1803.10892#page=4" target="_blank" rel="noreferrer">查看原论文图 3 ↗</a></div></section></div>}
