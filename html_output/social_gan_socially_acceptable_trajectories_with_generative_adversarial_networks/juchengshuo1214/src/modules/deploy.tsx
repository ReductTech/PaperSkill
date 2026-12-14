import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Deploy(){const [i,set]=useState(2),e=i/10
return <div className="sg split"><section className="wash"><h3>匀速外推实验　·　非论文实测</h3>
<svg viewBox="0 0 770 310" className="sg-plot"><path d="M35 258 H715" stroke={G} strokeWidth="5" strokeDasharray="9 8"/>
<path d={'M35 258 L85 '+(258-e*32)+' L685 '+(258-e*32*13)} stroke={B} fill="none" strokeWidth="5"/>
{Array.from({length:14},(_,j)=><circle key={j} cx={35+50*j} cy={258-e*j*32} r={j===1?11:6} fill={j===1?O:B}/>)}
<text x="29" y="206">观测末点</text><text x="530" y="302">真实直行路线</text><text x="463" y={210-e*330}>第 12 步</text></svg>
<Slider title={'末点横向偏差　'+fmt(e)+' 米'} i={i} set={set} max={5}/></section>
<section><h3>检测框 → 同一人的历史 → 未来</h3><Score title="第 12 步的横向误差" value={fmt(e*13)+' 米'} color={i?R:G}/>
<p>最后一点偏了 {fmt(e)} 米，用末两点估出的每步位移也偏 {fmt(e)} 米。再走 12 步，误差合计为初始偏差的 13 倍。</p>
<div className="sg-note">换成 Social GAN，固定采样次数和随机种子，分别输入干净轨迹与扰动轨迹，比较 ADE、FDE。</div>
<div className="sg-links"><a href="https://arxiv.org/pdf/1803.10892" target="_blank" rel="noreferrer">论文原文 ↗</a><a href="https://github.com/agrimgupta92/sgan" target="_blank" rel="noreferrer">作者代码 ↗</a></div></section></div>}
