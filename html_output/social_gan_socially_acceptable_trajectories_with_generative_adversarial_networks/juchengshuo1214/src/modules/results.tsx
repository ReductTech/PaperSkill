import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Results(){const [i,set]=useState(1),[m,metric]=useState(0)
const rows=[[.45,.72,.91,1.54],[.49,.74,1,1.54],[.45,.67,.93,1.41],[.39,.58,.78,1.18],[.41,.61,.81,1.21]],col=i+2*m
return <div className="sg split evidence"><section><h3>{m?'终点距离 FDE':'沿途平均距离 ADE'}　·　米，越低越好</h3>
{rows.map((a,j)=><div className="sg-bar" key={j}><span>{['Social LSTM','1V-1','1V-20','20V-20','20VP-20'][j]}</span><div><i style={{width:a[col]/1.6*100+'%',background:j===3?G:j===0?'#899cb5':B}}/></div><b>{fmt(a[col])}</b></div>)}
<div className="sg-note">例如 20VP-20 表示训练采样 20 次，使用池化，测试采样 20 次。条形从零开始。</div></section>
<section className="wash"><Tabs labels={['8 步 · 3.2 秒','12 步 · 4.8 秒']} i={i} set={set}/><Tabs labels={['看 ADE','看 FDE']} i={m} set={metric}/>
<p>只在测试时多采样，误差从 {fmt(rows[1][col])} 降到 {fmt(rows[2][col])} 米。训练也用 20 次采样，误差进一步降至 {fmt(rows[3][col])} 米。</p>
<div className="sg-note">这是候选中最好的表现。它不能说明随便抽一条也同样准。</div></section></div>}
