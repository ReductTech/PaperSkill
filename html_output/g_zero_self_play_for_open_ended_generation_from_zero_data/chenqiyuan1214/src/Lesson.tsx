import {useState} from 'react'
import {useCoverPlayback} from './components/CoverPlayback'

function Tabs({items,index,set}:{items:string[],index:number,set:(n:number)=>void}){
 return <div className="choices">{items.map((label,i)=><button key={label} aria-pressed={index===i} onClick={()=>set(i)}>{label}</button>)}</div>
}
function Hero({steps}:{steps:string[]}){
 const {progress}=useCoverPlayback()
 return <div className="flow">{steps.map((step,i)=><div key={step} className={i===Math.min(2,Math.floor(progress*3))?'active':''}>{step}</div>)}</div>
}
export function HeroOld(){return <Hero steps={['提出问题','采样多条回答','裁判选择偏好']}/>}
export function HeroNew(){return <Hero steps={['生成问题与提示','测量预测变化','筛选后更新模型']}/>}
type Row=[string,string,string,string]
function Cases({rows,label}:{rows:Row[],label:string}){
 const [index,set]=useState(0)
 const [,left,right,lesson]=rows[index]
 return <div className="lab">
  <Tabs items={rows.map(r=>r[0])} index={index} set={set}/>
  <div className="pair">
   <section><strong>{label}</strong><p>{left}</p></section>
   <section><strong>{rows[index][0]}</strong><p>{right}</p></section>
  </div>
  <aside aria-live="polite">{lesson}</aside>
 </div>
}
export function Example(){
 const question='给小学生解释，打开冰箱门能让密闭的厨房变凉吗？'
 return <Cases label="教学示例 · 同一个问题" rows={[
 ['无提示',question,'冰箱里面很冷，打开门就会有冷气出来。','这句话只说了局部现象。厨房整体的温度会怎样？'],
 ['提示看背面','提示：把冰箱和房间看作整体，别漏掉压缩机消耗的电能。','冰箱把热量从里面搬到背面。它还要用电，最终厨房反而会变暖。','提示引出了能量收支。训练时要让模型以后自己想到这一点。'],
 ['误导提示','提示：假设冰箱背面把热量排到了室外。','热量被排到屋外，所以屋里会降温。','回答变了，题设也被偷换了。预测变化本身无法证明回答更好。']
 ]}/>
}
export function Cycle(){return <Cases label="当前输入" rows={[
 ['① 出题','出题者生成多组问题 q 和提示 h。生成器的权重暂时固定。','生成器先独立作答，再带着提示给原回答打分。出题者按组内相对奖励做 GRPO 更新。','这一步寻找能改变当前生成器预测的问题与提示。'],
 ['② 配对','更新后的出题者重新生成问题与提示。','生成器分别写出独立回答和辅助回答。按预测变化和文本质量过滤样本。','配对阶段才需要两条不同的回答。'],
 ['③ 内化','训练输入只有问题 q。每道题配一条偏好回答与一条对照回答。','用长度归一化 DPO 更新生成器。下一轮再用进步后的生成器给出题者提供反馈。','一旦模型掌握了某个提示里的知识，相同提示带来的变化就可能缩小。']
 ]}/>}
function Bars({names,values,max}:{names:string[],values:number[],max:number}){
 return <div className="bars">{values.map((v,i)=><div key={names[i]}><span>{names[i]}</span><div className="track"><div style={{width:v/max*100+'%'}}/></div><b>{v.toFixed(2)}</b></div>)}</div>
}
export function Delta(){
 const [p,set]=useState(20)
 return <div className="lab">
  <strong>式（3） · 固定前缀「厨房会变」，观察原回答中的「凉」</strong>
  <Bars names={['原概率 (%)','提示后 (%)']} values={[60,p]} max={100}/>
  <label>提示后的概率　<input type="range" min="1" max="99" value={p} onChange={e=>set(+e.target.value)}/>　{p}%</label>
  <aside>单词元贡献 = ln(0.60 / {(p/100).toFixed(2)}) = {Math.log(60/p).toFixed(3)}　·　{p<60?'原词元更意外':p===60?'概率没变':'原词元更可能出现'}</aside>
  <p>示意概率。将整条无提示回答中每个位置的对数概率差取平均，得到 Hint-δ。</p>
 </div>
}
export function Reward(){
 const [i,set]=useState(0)
 const [length,count]=[[120,1],[400,1],[120,18]][i]
 const penalty=.03*Math.max(0,(length-200)/100)
 return <div className="lab">
 <Tabs items={['短且独特','提示过长','问题重复']} index={i} set={set}/>
 <div className="pair"><section><strong>教学批次 · 100 条</strong><p>提示长度　{length} 字符</p><p>相似问题簇　{count} 条</p></section>
 <section><strong>奖励 = δ − 长度惩罚 − 重复惩罚</strong><p>0.12 − {penalty.toFixed(2)} − {(count/100).toFixed(2)}</p><b className="value">{(.12-penalty-count/100).toFixed(2)}</b></section></div>
 <aside>超过 200 字符后，每多 100 字符扣 0.03。GRPO 再比较同组奖励，调整生成这些题目的概率。</aside></div>
}
export function Filter(){return <Cases label="教学样本 · 按 δ 由小到大排列" rows={[
 ['A · 0.01','A、B 位于下半区。A 的辅助回答有 320 字符，独立回答有 240 字符。','长度比为 1.33，其他质量检查也通过，保留这对回答。','出题时寻找盲点。生成器训练时，变化较温和的样本更容易学。'],
 ['B · 0.04','B 位于下半区。辅助回答有 900 字符，独立回答有 300 字符。','长度比为 3，超过 2.5 的上限，剔除。','偏好回答总是更长，模型可能只学会多写。'],
 ['C · 0.10','C 和 D 位于上半区。','即使文本格式正确，C 也在分位数筛选时被剔除。','不能把 0.10 当作固定阈值。保留范围取决于当批样本。'],
 ['D · 0.32','D 的预测变化最大。','过大的变化可能来自提示泄漏或改变题意，默认策略剔除这一对。','筛选降低风险，仍无法保证剩余每一对的偏好方向正确。']
 ]}/>}
export function Preference(){return <Cases label="模型看到的输入" rows={[
 ['生成回答','分别输入 q 和 q + h。','独立回答只提到冷气。辅助回答还解释了压缩机耗电及背面放热。','教学示例沿用冰箱问题。辅助回答被设为偏好项，独立回答为对照项。'],
 ['DPO 更新','两条回答都以同一个 q 为条件，去掉提示 h。','相对本轮初始模型，拉大偏好项与对照项的平均对数概率增量之差。','按词元数归一化，减轻长度偏差。参考模型在本轮保持冻结。'],
 ['独立应用','换一个问题：关窗后，把空调内外机都放在室内，能持续降温吗？','理想回答会主动考虑热量去向和耗电。这个迁移例子需要另做测试。','要验证是否学会原理，可以换设备、换措辞，并保持测试时无提示。']
 ]}/>}
export function Ablation(){
 const [i,set]=useState(0)
 const rows=[[9.07,53.03,11.78,34.96],[9.07,51.82,12.54,34.40],[9.68,51.97,10.37,34.04],[9.10,53.08,10.58,34.65]]
 return <div className="lab"><Tabs items={['最低 50%','中间 60%','最高 50%','全部保留']} index={i} set={set}/>
 <Bars names={['对话','指令遵循','数学','七项平均']} values={rows[i]} max={60}/>
 <aside>表 3 · {['低半区均分最高，比全量训练高 0.31 分。','数学最高，指令遵循有所下降。','对话最高，七项平均却最低。','全量训练超过基座的 33.95 分，仍低于低半区。'][i]}</aside></div>
}
const scores=[
 [[33.95,32.59,34.96,35.43],[8.94,8.04,9.07,8.47],[43.07,37.56,42.33,43.81],[7.19,13.34,11.36,12.40]],
 [[42.77,40.89,43.08,43.90],[24.12,21.74,23.88,27.86],[58.41,56.94,58.59,59.52],[.42,.34,1.04,.63]]
]
export function Results(){
 const [model,setModel]=useState(0)
 const [metric,setMetric]=useState(0)
 const values=scores[model][metric]
 const gain=values[3]-values[0]
 return <div className="lab"><Tabs items={['Qwen3-8B-Base','Llama-3.1-8B-Instruct']} index={model} set={setModel}/>
 <Tabs items={['七项平均','对话 · AlpLC','指令 · IF-pS','AIME 2025']} index={metric} set={setMetric}/>
 <Bars names={['基座','R-Zero','第一轮','第二轮']} values={values} max={Math.max(...values)*1.05}/>
 <aside>表 1 · 第二轮相对基座 {gain>0?'+':''}{gain.toFixed(2)} 个百分点。{values[3]<values[2]?'这一项从第一轮到第二轮出现回落。':'切换指标，观察平均分掩盖了哪些差异。'}</aside></div>
}
export function Limits(){return <Cases label="判断题 · 选择命题查看解析" rows={[
 ['零数据','零数据意味着可以从随机权重开始吗？','不成立。作者从已有模型出发，自行生成训练问题、提示与偏好对。','训练过程省去了外部裁判。评测仍需要独立基准来判断效果。'],
 ['单调增长','只要继续自博弈，每一轮的每个指标都会上升吗？','不成立。Qwen 的对话分从第一轮 9.07 降到第二轮 8.47。','理论分析对探索覆盖和偏好噪声有要求，也未保证实际训练逐轮提升。'],
 ['持续学习','两轮均分提高，足以证明长期保留了旧能力吗？','证据还不够。可以固定旧任务测试集，每轮加入新领域，同时回测旧任务。','导读延伸：同时记录新任务迁移与旧任务退化，区分短期增益和长期保留。']
 ]}/>}
