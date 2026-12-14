import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Tradeoff(){const [k,sw]=useState(0)
return <div className="sg stack tight"><div className="sg-top"><Tabs labels={['避让示意','多种未来','表 1、2　数据']} i={k} set={sw}/><span className="cite">Gupta 等　·　CVPR 2018</span></div>
{k<2?<div className="sg-side"><div>
<Clock key={k}>{t=><div className="sg-two-roads">{(k?[2,3]:[0,1]).map((mode,j)=><div key={mode}><h3>{(k?['减速让行','改变方向']:['独立直行','主动绕行'])[j]}</h3><Road m={mode} t={t}/></div>)}</div>}</Clock>
<p className="cite">两幅动画共用时间轴，均为手设轨迹。请对照论文查看模型实际输出。</p></div>
{k===0?<section className="compact"><h3>池化改变了什么？</h3><p>论文图 5 对比有无池化的结果。最右一列中，加入池化后，蓝色轨迹出现转弯。</p><div className="sg-note">作者在四个构造场景中各采样 300 次。个例无法保证模型总能避碰。</div><a className="sg-ref" href="https://arxiv.org/pdf/1803.10892#page=7" target="_blank" rel="noreferrer">查看原论文图 5 ↗</a></section>:
<section className="compact"><h3>同一段过去，四次采样</h3><p>论文图 6 的第一行中，第二列有人放慢速度，第三列有人改变方向，第四列两种变化同时出现。</p><div className="sg-note">第一列 BEST 是看到真值后选出的。预测时还不知道哪条最接近真值。</div><a className="sg-ref" href="https://arxiv.org/pdf/1803.10892#page=8" target="_blank" rel="noreferrer">查看原论文图 6 ↗</a></section>}</div>:
<div className="sg-pair">{[0,1].map(j=><section className="wash compact" key={j}><h3>{j?'表 2　预测耗时 · 秒':'表 1　平均 ADE · 米'}</h3>{(j?[2.61,.15]:[1.18,1.21]).map((v,l)=><div key={l}><Score title={(j?['Social LSTM','SGAN-P']:['20V-20　无池化','20VP-20　有池化'])[l]} value={fmt(v)} color={l?G:B}/><div className="sg-meter small"><i style={{background:l?G:B,width:v/(j?2.8:1.5)*100+'%'}}/></div></div>)}<p>{j?'作者在 Tesla P100 上报告约 16 倍加速，不能直接套用到其他硬件。':'预测 12 步，池化后平均误差上升了 0.03 米。自然的绕行也可能偏离真值。'}</p></section>)}</div>}</div>}
