import React from 'react';
import type { WidgetProps } from './registry';
import './cocoop-late-labs.css';
import { Choice, Stage, Widget, useMemoryState, colors, flowLine, rounded } from './cocoop-kit';
import { LabSteps } from './LabSteps';

const trainSteps = [
  {title:'读出一次预测', detail:'用一张带标签的鸟图试一次训练。先向前计算，看看“鸟”和“花”分别获得多少概率。', action:'用真实标签计算损失'},
  {title:'取出真实类别的概率', detail:'这张图的标签是鸟。交叉熵只取本次预测里“鸟”的概率，再取负对数。', action:'沿梯度向回追踪'},
  {title:'让梯度穿过文本编码器', detail:'沿金色箭头回看。损失对输入提示的导数经过冻结的文本编码器，随后分向基础上下文和 Meta-Net。', action:'用梯度更新参数'},
  {title:'只更新两组可学习参数', detail:'优化器调整基础上下文 v 和 Meta-Net 的参数 θ。两套预训练编码器沿用原来的权重。'},
] as const;
const testSteps = [
  {title:'由测试图生成提示', detail:'图像特征进入已经学好的 Meta-Net。生成条件提示并完成文本编码后，图像特征和候选文本特征就都齐了。', action:'比较特征，读出预测'},
  {title:'取出最高概率的类别', detail:'图像特征与两个文本特征分别匹配，得到各自的概率。到这里就能给出预测。'},
] as const;
const trainReadouts = [
  '示例预测为鸟 60%、花 40%。此时只完成了前向计算，梯度还没有回传。',
  '真实标签为鸟，取 p(鸟) = 0.60。本例的分类损失为 −ln(0.60) ≈ 0.511。',
  '梯度经过文本编码器回到条件提示。两个金色分支分别把梯度传给 v 和 θ，文本编码器的权重仍然冻结。',
  '本轮更新完成。基础上下文 v 和 Meta-Net 参数 θ 得到更新，图像编码器 f 与文本编码器 g 的权重固定。',
];
const testReadouts = [
  '鸟和花的条件文本特征已算好。测试时全部参数固定，接下来只需做图文匹配。',
  '示例中鸟获得 60%、花获得 40%，因此预测为鸟。测试只做前向计算，全部参数固定。',
];

const styles = `
  .ct-step-list { display:flex; flex-wrap:wrap; gap:8px; padding:0; list-style:none; margin:14px 0; }
  .ct .ct-step-list button { height:100%; text-align:left; font-size:16px; }
  .ct-current { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:12px 0; }
  .ct-current strong { font-size:19px; }
  .ct-current span { font-size:16px; color:#536571; }
  .ct-flow { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin:16px 0; }
  .ct-weight-card { padding:16px; border:1px solid #dce3df; border-radius:14px; background:#fffefa; min-width:0; }
  .ct-weight-card h4 { font-size:19px; margin:8px 0; }
  .ct-weight-card p { font-size:17px; line-height:1.75; }
  .ct-status { font-size:16px; font-weight:700; }
  .ct-flow[data-updated=true] .ct-trainable { border-color:#c58b36; background:#fff8ea; }
  @media (max-width:600px) {
    .ct-flow { grid-template-columns:1fr; }
    .ct-current { align-items:flex-start; flex-direction:column; gap:4px; }
    .ct .ct-step-list button { padding:8px 10px; }
    .ct-weight-card { padding:12px; }
  }
`;

export const CoCoOpTraining: React.FC<WidgetProps> = () => {
  const [mode, setMode] = useMemoryState('cocoop-training-mode', 'train');
  const [trainStep, setTrainStep] = useMemoryState('cocoop-training-hand-step', 0);
  const [testStep, setTestStep] = useMemoryState('cocoop-inference-hand-step', 0);
  const training = mode === 'train';
  const step = training ? trainStep : testStep;
  return <Widget><div className="ct" data-operation={mode} data-step={step}>
    <style>{styles}</style>
    <Choice label="对照运行方式" value={mode} guide={false} onChange={setMode} options={[
      {value:'train', label:'训练'}, {value:'test', label:'推理'}
    ]}/>
    <div className="ct-workbench">
    <LabSteps label={training ? '用一张图训练一次' : '用一张图完成推理'} steps={training ? trainSteps : testSteps}
      index={step} onChange={training ? setTrainStep : setTestStep}/>
    <Stage key={mode+'-'+step} animate height={300} label={(training ? trainSteps : testSteps)[step].detail} draw={(c, w, _h, frame) => {
      const forward = !training || step === 0;
      const lossStep = training && step === 1;
      const backward = training && step === 2;
      const updated = training && step === 3;
      const hasOutput = training || step === 1;
      const compact = w < 670;
      const stacked = w < 480;
      const xs = (stacked ? [.17, .52, .83, .83] : [.125, .375, .625, .875]).map(value => value * w);
      const nodeW = Math.min(152, w * (stacked ? .25 : compact ? .20 : .19)), half = nodeW / 2;
      const y = stacked ? 89 : 113, compareY = stacked ? 178 : y;
      const sourceY = stacked ? [59, 145] : [63, 161], time = frame.time;
      c.fillStyle = '#faf8f5'; c.fillRect(0, 0, w, 300);
      const wire = (x1:number,y1:number,x2:number,y2:number,active:boolean,done:boolean,color:string,reverse=false,segment=0) => {
        // Follow one backward pass from loss to the shared prompt, then into both parameter branches.
        if (active && backward) {
          const startX = x2, startY = y2, endX = x1, endY = y1;
          const fraction = (time % 2.8) / .7 - segment;
          const travelling = fraction >= 0 && fraction < 1;
          const angle = Math.atan2(endY - startY, endX - startX);
          c.save();
          c.strokeStyle = travelling || !frame.moving ? '#a56c27' : '#cdb686';
          c.lineWidth = travelling ? 3 : 1.8;
          c.beginPath(); c.moveTo(startX, startY); c.lineTo(endX, endY); c.stroke();
          c.beginPath(); c.moveTo(endX - 6 * Math.cos(angle - .5), endY - 6 * Math.sin(angle - .5));
          c.lineTo(endX, endY); c.lineTo(endX - 6 * Math.cos(angle + .5), endY - 6 * Math.sin(angle + .5)); c.stroke();
          if (travelling && frame.moving) {
            c.fillStyle = '#b98237'; c.beginPath(); c.arc(startX+(endX-startX)*fraction,startY+(endY-startY)*fraction,3.5,0,Math.PI*2); c.fill();
          }
          c.restore();
        } else if (active) flowLine(c, reverse?x2:x1, reverse?y2:y1, reverse?x1:x2, reverse?y1:y2, time, color);
        else { c.save(); c.strokeStyle=done?'#a6c7b7':colors.line;c.lineWidth=2;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore(); }
      };
      sourceY.forEach(sy => wire(xs[0]+half,sy,xs[1]-half,y,forward||backward,hasOutput,backward?colors.orange:colors.green,backward,3));
      wire(xs[1]+half,y,xs[2]-half,y,forward||backward,hasOutput,backward?colors.orange:colors.green,backward,2);
      if (stacked) wire(xs[2], y+24, xs[3], compareY-24, hasOutput&&(forward||backward), hasOutput, backward?colors.orange:colors.green, backward, 1);
      else wire(xs[2]+half,y,xs[3]-half,compareY,hasOutput&&(forward||backward),hasOutput,backward?colors.orange:colors.green,backward,1);
      const card = (x:number,cy:number,title:string,sub:string,accent:string,active=false,pulse=false) => {
        c.save();
        if(pulse){c.globalAlpha=.12+Math.sin(time*3)*.04;rounded(c,x-half-5,cy-29,nodeW+10,58,colors.orange);c.globalAlpha=1;}
        c.shadowColor='#263b4d0c';c.shadowBlur=10;c.shadowOffsetY=3;
        rounded(c,x-half,cy-24,nodeW,48,'#ffffff',active?accent:colors.line);
        c.shadowColor = 'transparent';
        c.textAlign = 'center';
        c.fillStyle = accent === colors.orange ? '#805a23' : accent;
        c.font = compact ? '600 15px sans-serif' : '600 17px sans-serif';
        c.fillText(title, x, cy - 2);
        c.fillStyle = colors.muted;
        c.font = compact ? '13px sans-serif' : '14px sans-serif';
        c.fillText(sub, x, cy + 16);
        c.restore();
      };
      card(xs[0],sourceY[0],compact?'基础 v':'上下文 v',updated?'执行更新':training?(compact?'可学习':'可学习参数'):'固定参数',colors.green,forward||backward||updated,updated);
      card(xs[0],sourceY[1],compact?'网络 θ':'Meta-Net θ',updated?'执行更新':'x → π',colors.green,forward||backward||updated,updated);
      card(xs[1],y,w<310?'提示':'条件提示',compact?'v + π, cᵢ':'各位置加 π，再接类名',colors.green,forward||backward);
      card(xs[2],y,compact?'文本 g':'文本编码器 g',compact?'权重冻结':backward?'梯度通过 · 权重锁定':'权重始终冻结',colors.blue,forward||backward);
      card(xs[3],compareY,w<310?'比较':'图文比较',hasOutput?'鸟 60%':'待匹配',colors.green,hasOutput&&(forward||backward));
      c.fillStyle=colors.muted;c.textAlign='center';c.font='15px sans-serif';
      c.fillText('图像 I → 冻结 f → x', w/2, 23);
      if(training){
        const lossY=stacked?250:238,labelX=xs[1],labelY=lossY;
        wire(xs[3],compareY+25,xs[3],lossY-25,lossStep||backward,!forward,colors.orange,backward);
        wire(labelX+half,labelY,xs[3]-half,lossY,lossStep,!forward,colors.orange);
        card(labelX,labelY,w<310?'标签':'真实标签','鸟',colors.muted,lossStep);
        card(xs[3],lossY,compact?'损失 L':'分类损失 L',forward?'待计算':'L ≈ 0.511',colors.orange,lossStep||backward);
        c.fillStyle=colors.muted;c.font='14px sans-serif';c.fillText(updated?'更新基础上下文与 Meta-Net':backward?'损失梯度传回提示':lossStep?'按真实类别的概率计算损失':'计算候选类别的概率',w/2,287);
      }else{
        const bannerWidth = Math.min(w - 16, Math.max(248, w * .68));
        rounded(c, (w - bannerWidth) / 2,218,bannerWidth,48,'#eaf4ee');
        c.fillStyle=colors.green;c.textAlign='center';c.font='15px sans-serif';c.fillText(hasOutput?'鸟 60%  >  花 40%　预测为鸟':'候选文本特征已就绪',w/2,247);
      }
    }} />
    <div className="ct-explanation" role="status"><p>{(training ? trainReadouts : testReadouts)[step]}</p></div>
    </div>
    <div className="ct-flow">
      <div className="ct-weight-card"><h4>基础上下文与 Meta-Net</h4><p>{training?'优化器根据回传的梯度更新上下文向量 v 和网络参数 θ。':'v 和 θ 固定。输入图像不同，同一个网络仍可输出不同的偏移。'}</p></div>
      <div className="ct-weight-card"><h4>图像与文本编码器</h4><p>训练和推理中权重都固定。训练时，文本编码器仍可计算损失对输入提示的导数。</p></div>
    </div>
    <p className="co-source">概率是教学示例，损失由示例概率计算。训练流程见论文 §3.1–3.2。</p>
  </div></Widget>;
};
