import React,{useState} from 'react'
import {SymbolHint} from '../components/SymbolHint'
import {useCoverPlayback} from '../components/CoverPlayback'
import {useTimeline} from '../lib/useTimeline'
export const B='#27446e',G='#228d5c',R='#c43f52',P='#7c3aed',O='#f07e47'
export const fmt=(a:number)=>(Math.round((a+Number.EPSILON)*100)/100).toFixed(2)
export const Hint=SymbolHint
export function Tabs({labels,i,set}:{labels:string[],i:number,set:(n:number)=>void}){
return <div className="sg-tabs">{labels.map((s,j)=><button key={s} aria-pressed={j===i} onClick={()=>set(j)}>{s}</button>)}</div>}
export function Slider({title,i,set,min=0,max,step=1}:{title:string,i:number,max:number,min?:number,step?:number,set:(n:number)=>void}){
return <label className="sg-slide">{title}<input aria-label={title} type="range" min={min} max={max} step={step} value={i} onChange={e=>set(+e.target.value)}/></label>}
export function Score({title,value,color=B}:{title:string,value:string,color?:string}){return <div className="sg-score"><span>{title}</span><strong style={{color}}>{value}</strong></div>}
export function Clock({children}:{children:(p:number)=>React.ReactNode}){let {progress}=useTimeline({duration:4800,autoPlay:true,loop:true});return <>{children(Math.min(progress*1.12,1))}</>}
export function Person({x,y,color,phase=0,turn=0}:{x:number,y:number,color:string,phase?:number,turn?:number}){
let s=9*Math.sin(phase)
return <g transform={'translate('+x+','+y+') rotate('+turn+')'}>
<ellipse cx="-7" cy="8" rx="28" ry="16" fill="#21324a" opacity=".13"/>
{[-1,1].map(k=><g key={k}><rect x={k*s-8} y={k*7-4} width="18" height="8" rx="4" fill="#24314a"/><path d={'M-4 '+(k*15)+' l'+(-s*k+5)+' '+k*3} stroke={color} strokeWidth="11" strokeLinecap="round"/><circle cx={-s*k+5} cy={k*18} r="4" fill="#d79460"/></g>)}
<rect x="-13" y="-17" width="26" height="34" rx="12" fill={color}/><rect x="-17" y="-11" width="10" height="22" rx="4" fill="#34465b"/>
<circle cx="6" cy="0" r="10" fill="#e7b581"/><circle cx="2" cy="-1" r="10" fill="#342e30"/><path d="M-4 -6 q6 -4 10 0" stroke="#775a48" strokeWidth="3" fill="none"/></g>}
export function spot(t:number,m:number){
let u=m===2?t*.61:t
return [48+624*u,200+(m===1?-112:m===3?112:0)*Math.pow(Math.sin(Math.PI*u),3)]}
export function Road({m=1,t,alt=false}:{m?:number,t:number,alt?:boolean}){
const [x,y]=spot(t,m),col=m===0?R:G
const curve=(mode:number)=>Array.from({length:81},(_,i)=>spot(i/80,mode).join(',')).join(' ')
return <svg className="sg-art" viewBox="0 0 720 400" role="img" aria-label="俯视路口，甲由左向右，乙由下向上">
<rect width="720" height="400" rx="24" fill="#e3e9e7"/>
{[0,1,2,3].map(j=><g key={j} transform={'translate('+(j%2?720:0)+' '+(j>1?400:0)+') scale('+(j%2?-1:1)+' '+(j>1?-1:1)+')'}>
<path d="M10 10 H242 V73 Q242 113 202 113 H10 Z" fill="#cbdabb" stroke="white" strokeWidth="6"/>
<rect x="107" y="39" width="95" height="26" rx="5" fill="#916647"/><path d="M110 46 H199 M110 57 H199" stroke="#ecc39a" strokeWidth="4"/>
<circle cx="60" cy="68" r="34" fill="#a0b89c"/><circle cx="54" cy="56" r="34" fill="#71977c"/><circle cx="46" cy="46" r="24" fill="#8fb394"/><circle cx="67" cy="37" r="15" fill="#a4c39c"/>
{Array.from({length:5},(_,i)=><rect key={i} x="217" y={131+30*i} width="44" height="16" rx="2" fill="#fff" opacity=".84"/>)}</g>)}
<path d="M360 368 V32" stroke={P} strokeWidth="5" strokeDasharray="9 9" opacity=".6"/>
<path d="M360 368 V32" stroke={P} strokeWidth="6" pathLength="1" strokeDasharray={t+' 1'} />
{alt&&[0,1,3].filter(a=>a!==m).map(a=><polyline key={a} points={curve(a)} stroke={B} opacity=".34" strokeDasharray="7 10" strokeWidth="4" fill="none"/>)}
<polyline points={curve(m)} stroke={col} opacity=".58" strokeDasharray="8 8" strokeWidth="5" fill="none"/>
<polyline points={curve(m)} pathLength="1" strokeDasharray={t+' 1'} stroke={col} strokeWidth="7" strokeLinecap="round" fill="none"/>
{m===0&&<circle cx="360" cy="200" r={36+8*Math.sin(t*Math.PI)} stroke={R} fill={R} fillOpacity=".1" strokeWidth="3"/>}
<Person x={360} y={368-336*t} color={P} phase={t*44} turn={-90}/>
<Person x={x} y={y} color={col} phase={t*65} turn={Math.atan2(spot(t+.005,m)[1]-y,3.12)*57.3}/>
</svg>}
export function Street(){const {progress}=useCoverPlayback();return <Road m={0} t={Math.min(1,progress*1.12)}/>}
