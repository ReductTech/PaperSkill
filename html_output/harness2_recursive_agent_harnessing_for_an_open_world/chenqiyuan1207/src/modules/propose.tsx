import React,{useState} from 'react';
import {useCoverPlayback} from '../components/CoverPlayback';

function Frame({children}:{children:React.ReactNode}) {return <div className="ha">{children}</div>;}
function Box({title,children,green=false}:{title:string;children:React.ReactNode;green?:boolean}) {return <section className={'ha-box'+(green?' ha-green':'')}><h3>{title}</h3>{children}</section>;}
function Slip({label,children}:{label:string;children:React.ReactNode}) {return <div className="ha-slip"><span>{label}</span><div>{children}</div></div>;}
function Pick({options,value,onSet}:{options:string[];value:number;onSet:(n:number)=>void}){return <div className="ha-buttons">{options.map((x,i)=><button key={x} aria-pressed={i===value} onClick={()=>onSet(i)}>{x}</button>)}</div>;}
function Scope({active}:{active:number}){return <div className="ha-drawer">{['参考','通用','领域'].map((x,i)=><div key={x} className={i===active?'ha-open':''}><strong>{x}</strong><i/></div>)}</div>;}
function Hero({refine}:{refine:boolean}){
 const {progress}=useCoverPlayback();
 const phase=Math.min(2,Math.floor(progress*3));
 return <Frame><Scope active={refine?phase:0}/><div className="ha-hero-slip"><Slip label={refine?'改进 Harness':'执行 Harness'}>{refine?['观察参考执行','提出候选并重跑','依据轨迹选择配置'][phase]:'一次执行，导出库存差异表'}</Slip></div><p>示例任务：核对两张库存表</p></Frame>;
}
export function HeroOld(){return <Hero refine={false}/>;}
export function HeroNew(){return <Hero refine/>;}

const components=[
 ['系统提示','每次调用','角色与总体流程'],
 ['护栏','每次调用','执行必须遵守的硬约束'],
 ['记忆','每次调用','持久化领域事实'],
 ['工具指导','每次调用','何时以及怎样用已有工具'],
 ['子 Agent','任务工具触发','委派工作到独立上下文'],
 ['技能','技能工具触发','按需加载的专业流程'],
 ['脚本','命令调用','确定性能力，按需执行'],
 ['插件','工具循环内','在工具调用或回合边界执行行为'],
];
export function Anatomy(){
 const [n,set]=useState(0);
 return <Frame><Pick options={components.map(c=>c[0])} value={n} onSet={set}/><div className="ha-duo"><Box title={components[n][0]} green><Slip label="激活时机">{components[n][1]}</Slip><p>{components[n][2]}</p></Box><Box title="固定与可改"><Slip label="固定">执行模型权重</Slip><Slip label="可改">配置及组件文件</Slip><p>修改以文件差异记录，可以比较两次执行使用了什么配置。</p></Box></div></Frame>;
}
export function Baseline(){
 const [n,set]=useState(0);
 return <Frame><Pick options={['看执行动作','看交付物']} value={n} onSet={set}/><div className="ha-duo"><Box title="参照任务 · 库存核对"><Scope active={0}/><p>以 SKU 为键，对比系统库存与盘点表，生成差异表。</p></Box><Box title={n?'交付物 y':'执行轨迹 τ'}><Slip label="已观察">{n?'差异表有 2 条记录。':'连续两次打开相同的输入表。'}</Slip><Slip label="待调查">{n?'交付物未说明如何处理重复 SKU。':'在查看重复键之前就执行了表连接。'}</Slip><p>先有参考执行，后面才有可以比较的证据。</p></Box></div></Frame>;
}
export function Propose(){
 const [n,set]=useState(0);
 return <Frame><Pick options={['通用执行候选','领域专用候选']} value={n} onSet={set}/><div className="ha-duo"><Box title="这次要改哪里？"><Scope active={n+1}/><Slip label="目标">{n?'库存盘点的重复键处理':'减少重复读取，保留可用的上下文'}</Slip></Box><Box title="把提案变成可执行配置" green><Slip label="示例改动">{n?'连接表之前查重，先列出重复 SKU。':'记下已加载的数据表，后续步骤复用。'}</Slip><p>两种候选都从当前 Harness 出发，可以编辑文件，也可以复用经验库组件。</p></Box></div></Frame>;
}
const probe=[
 ['重复读取 2 次','缺少重复 SKU 清单'],
 ['重复读取 0 次','仍缺少重复 SKU 清单'],
 ['重复读取 2 次','增加重复 SKU 清单'],
];
export function Probe(){
 const [n,set]=useState(1);
 return <Frame><Pick options={['参考执行','通用候选','领域候选']} value={n} onSet={set}/><div className="ha-duo"><Box title="匹配条件"><Slip label="相同">任务、执行模型、环境配置</Slip><Slip label="变化">仅切换当前执行 Harness</Slip><Scope active={n}/></Box><Box title="回看这一次执行" green><Slip label="轨迹">{probe[n][0]}</Slip><Slip label="交付物">{probe[n][1]}</Slip><p>这些变化可以支持某项改动，最终表格是否正确仍待评测。</p></Box></div></Frame>;
}
export function Compose(){
 const [generic,setGeneric]=useState(true);
 const [domain,setDomain]=useState(true);
 const [run,setRun]=useState(false);
 const name=generic&&domain?'合并两项':generic?'采用通用候选':domain?'采用领域候选':'保留当前配置';
 return <Frame><div className="ha-buttons ha-controls"><label><input type="checkbox" checked={generic} onChange={e=>{setGeneric(e.target.checked);setRun(false);}}/>采纳复用输入表</label><label><input type="checkbox" checked={domain} onChange={e=>{setDomain(e.target.checked);setRun(false);}}/>采纳连接前查重</label><button onClick={()=>setRun(true)}>执行组合配置</button></div><div className="ha-duo"><Box title={name}><Slip label="通用证据">工具轨迹中的重复读取减少。</Slip><Slip label="领域证据">交付物出现可核对的重复 SKU 清单。</Slip></Box><Box title="组合执行记录" green><p>{run?'重复读取 '+(generic?'0':'2')+' 次；'+(domain?'已输出重复 SKU 清单。':'缺少重复 SKU 清单。'):'请选择保留的改动，再执行组合配置。'}</p><p>真实流程还可以修订冲突改动，随后重跑组合结果并记录。此处反馈为教学模拟。</p></Box></div></Frame>;
}
export function Recursion(){
 const [n,set]=useState(0);const [k,sk]=useState(1);
 return <Frame><Pick options={['并行递归','顺序递归']} value={n} onSet={set}/><Pick options={['k = 1','k = 3','k = 5']} value={k} onSet={sk}/><div className="ha-duo"><Box title={n?'串联改进步骤':'扩宽同一轮搜索'}><div className="ha-big">{[1,3,5][k]} {n?'个连续步骤':'个候选 / 每类'}</div><p>{n?'改进后的配置和执行记录进入下一步。':'通用、领域各探索同样数量的候选，并产生同样数量的组合。'}</p></Box><Box title="计算取舍"><p>并行宽度与顺序深度是不同预算用法。两者都需要新增执行，改进库在当前任务内固定。</p></Box></div></Frame>;
}
export function Library(){
 const [n,set]=useState(0);
 return <Frame><Pick options={['有对照证据','证据不足','下一项任务']} value={n} onSet={set}/><div className="ha-duo"><Box title="更新改进 Harness"><Slip label="可执行配置">{n===1?'本次没有足够依据新增经验条目。':'可查阅采纳的 Harness 文件。'}</Slip><Slip label="经验记录">{n===1?'保留已有库。':'记录适用情境、改动及执行证据。'}</Slip></Box><Box title={n===2?'下一题从 H₀ 开始':'任务结束后反思'} green><p>{n===2?'新任务可以借用旧组件，例如复用输入表。新表的字段和业务规则要重新核验。':'反思读取完整改进记录，避免把某个最终输出当成可迁移证据。'}</p></Box></div></Frame>;
}
const metric=['WorkBuddy-Bench','JobBench','LAB Partial'];
const configs=['GLM-5 / OpenCode','GLM-5 / Codex','Gemini 3.5 Flash / OpenCode','Gemini 3.5 Flash / Codex'];
const values=[[[64.2,75.7],[20.6,24.2],[59.6,71.4]],[[64.4,75.3],[23.6,24.8],[58.1,65.9]],[[72.4,77.5],[31.5,36],[79.9,81.9]],[[74.5,77.5],[33.9,35.3],[71.6,75.6]]];
export function Results(){
 const [n,set]=useState(0);const [m,sm]=useState(0);const v=values[n][m];
 return <Frame><Pick options={metric} value={m} onSet={sm}/><Pick options={configs} value={n} onSet={set}/><Box title={metric[m]+' · '+(m===2?'评分条目通过率':'基准得分')}><div className="ha-chart">{v.map((x,i)=><div className="ha-bar" key={i}><span>{i?'单轮改进':'基础配置'}</span><div><i style={{width:x+'%',background:i?'#228d5c':'#46739d'}}/></div><strong>{x.toFixed(1)}{m===2?'%':''}</strong></div>)}</div><p>增加 {(v[1]-v[0]).toFixed(1)} {m===2?'个百分点':'分'}。原文表 1–2，显示报告均值。</p></Box></Frame>;
}
export function Limits(){
 const [n,set]=useState(0);
 return <Frame><Pick options={['执行对照能看出什么','评分时还需要什么','递归的额外成本']} value={n} onSet={set}/><div className="ha-duo"><Box title={['行为差异','最终正确性','重复执行'][n]}><p>{['可以观察重复调用、缺失步骤或交付物结构是否改善。随机性和共同偏差会影响对照。','基准使用各自的评分方法。执行轨迹的改善无法单独证明最终答案正确。','候选探测与组合都需要额外推理。并行可以降低等待时间，但实际计算仍会增加。'][n]}</p></Box><Box title="对监督 Agent 的启发" green><p>可以先记录哪些检查真的补齐了证据。若关键证据仍缺失，应用层依旧需要独立验证或暂缓交付。</p><p>这是教程讨论，原论文未评估该弃权策略。</p></Box></div></Frame>;
}
