import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Overview(){const [k,set]=useState(1)
const parts=['观测','编码','池化','融合噪声','解码','判别']
const notes=['把同一场景 N 个人的历史对齐。每人每步有横、纵两个坐标。','每人独立更新记忆，共用一套 LSTM 权重。只取第 8 步的隐状态。','从每个人的视角看其他人，逐通道取最大值，得到各自的人群信息。','把自身记忆与人群信息融合，再拼入噪声，作为解码器的初始隐状态。','从历史末点出发，每步预测二维位移。重复 12 次得到一组联合预测。','训练时把 8 步历史和 12 步真实或生成的未来拼起来，判断轨迹来源。']
const colors=[B,P,G]
return <div className="sg arch">
<svg className="sg-plot" viewBox="0 0 1460 380" style={{height:380}} role="img" aria-label="三位行人的历史分别编码，汇总交互后加噪并解码，判别器仅训练使用">
{parts.map((part,j)=><g key={part} transform={'translate('+(12+j*242)+',8)'}>
<rect width="210" height="354" rx="20" fill={j===k?'#ecf3ff':j===5?'#f2effa':'#f3f6f8'} stroke={j===k?B:'#d5dfe7'} strokeWidth={j===k?4:2}/>
<text x="105" y="50" textAnchor="middle" fontWeight="bold">{part}</text>
{j<5&&<path d="M216 180 h16 m-9 -8 l9 8 -9 8" fill="none" stroke={B} strokeWidth="4"/>}
{j===2&&colors.flatMap((c,a)=>colors.map((_,b)=><line key={a*3+b} x1="34" y1={104+a*77} x2="176" y2={104+b*77} stroke={c} opacity=".56" strokeWidth="4"/>))}
{colors.map((c,row)=><g key={row} transform={'translate(0,'+(104+row*77)+')'}>
{j===0?<><path d={'M30 0 q40 '+(row-1)*30+' 74 0 T175 0'} fill="none" stroke={c} strokeWidth="6"/><circle cx="175" r="9" fill={c}/></>:
j===2?<><circle cx="34" r="11" fill={c}/><circle cx="176" r="11" fill={c}/></>:
j===4?<><path d="M27 0 H68" stroke={c} strokeWidth="5"/>{[-1,0,1].map(a=><path key={a} d={'M68 0 Q130 0 181 '+(25*a)} stroke={c} strokeWidth="5" fill="none" strokeDasharray="8 4"/>)}</>:
j===5?<><path d="M26 0 h53" stroke={c} strokeWidth="6"/><path d="M79 0 q35 -18 74 0" fill="none" stroke={c} strokeWidth="5" strokeDasharray="6 4"/><text x="165" y="48" transform="translate(0 -40)">?</text></>:
<>{Array.from({length:6},(_,a)=><rect key={a} x={23+a*21} y="-20" width="17" height="40" rx="5" fill={c} opacity={.25+((a*3+row*5)%7)*.12}/>)}{j===3&&<text x="153" y="49" transform="translate(0 -40)">+z</text>}</>}
</g>)}
<text x="105" y="329" textAnchor="middle">{['8 步历史','运动记忆','相互影响','随机采样','12 步未来','仅训练用'][j]}</text></g>)}</svg>
<div className="sg-top"><Tabs labels={parts} i={k} set={set}/><span className="cite">N 为人数　·　<a className="sg-ref" href="https://arxiv.org/pdf/1803.10892#page=3" target="_blank" rel="noreferrer">查看原论文图 2 ↗</a></span></div>
<div className="arch-detail" aria-live="polite"><b>{['8 × N × 2','N × 16','N 个池化向量','N × 32','12 × N × 2','20 × N × 2'][k]}</b><p>{notes[k]}</p></div></div>}
