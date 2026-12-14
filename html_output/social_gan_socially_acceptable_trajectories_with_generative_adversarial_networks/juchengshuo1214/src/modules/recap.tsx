import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
export function Recap(){const [i,set]=useState(0),[ans,choose]=useState([-1,-1,-1])
const questions=[
['每个邻居都能参与池化，所以每个人都一定会影响结果。',0,'只有某个通道的最大值才会被保留。一个邻居可以参与所有比较，却没有一个通道胜出。','图 3　·　逐维最大池化'],
['测试时多生成几条路，可能改善最佳误差，即使模型权重不变。',1,'保留原候选再增加新样本，最小误差只会降低或保持不变。这不能说明单次预测更准。','表 1　·　比较 1V-1 和 1V-20'],
['判别器给出的分数最高，就说明这条路最可能真实发生。',0,'判别器学的是样本来源。生成轨迹看起来自然，并不保证会被这个人选中。部署时需要另行设计决策规则。','图 2 与第 4 节　·　训练和推理']]
const [q,right,why,src]=questions[i],done=ans[i]!==-1,ok=right===ans[i]
return <div className="sg split equal"><section className="wash compact"><Tabs labels={['交互','多样性','推理']} i={i} set={set}/>
<h3>{q}</h3><Tabs labels={['不成立','成立']} i={ans[i]} set={n=>choose(ans.map((v,j)=>j===i?n:v))}/>
<div className="sg-note">{done?<><b style={{color:ok?G:R}}>{ok?'判断正确。':'再想一步。'}</b>{why}</>:'先独立判断，再看依据。'}</div>
<div className="cite">{src}</div></section>
<section className="compact"><h3>用三句话复述 Social GAN</h3>
{['先编码每个人的历史，再通过池化交换人群信息。','解码器结合噪声生成多种未来，对抗训练鼓励自然的走法，最小重建损失鼓励覆盖真实未来。','最佳误差衡量候选能否覆盖真值。实际预测时，模型没有真值可供挑选。'].map((s,j)=><p className={'take '+(i===j?'active':'')} key={j}>{s}</p>)}
<div className="sg-links"><a href="https://arxiv.org/pdf/1803.10892" target="_blank" rel="noreferrer">读论文 ↗</a><a href="https://github.com/agrimgupta92/sgan" target="_blank" rel="noreferrer">看作者代码 ↗</a></div></section></div>}
