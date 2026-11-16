import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';

const PAPER = {"visual":"landscape","theme":"摄影取景","title":"用一张照片理解空间尺度","rangeLabels":["空间差异强度","率失真权重 λ","训练权重 λ","焦点位置"],"options":{"2":["平滑区","边缘区","纹理区","高频区"],"5":["MSE","MS-SSIM"],"8":["分析变换","超分析","超合成","图像合成"],"10":["PSNR","MS-SSIM"]},"steps":["读取 ẑ","预测 σ","解码 ŷ","合成 x̂"],"canvasTitles":["局部尺度不再相同","像素先变成潜变量","z 提供图像条件","总成本包含两路码率","指标改变细节取舍","解码器先读取侧信息","联合优化率与失真","四个变换各司其职","侧信息有成本也有收益","在 Kodak 设置下比较"],"outcome":["固定尺度与局部差异之间出现失配。","取景区域对应变换后的潜码，不是直接发送像素块。","同一图像的 z 可帮助预测 y 的空间尺度。","z 不是免费信息，判断价值要看总码率与失真。","MSE 与 MS-SSIM 会带来不同细节分配。","解码 ẑ 后才能得到预测 y 所需的尺度信息。","λ 控制率失真目标的相对权重。","超先验是辅助预测路径，不是第二个图像解码器。","论文报告的 z 占比较小，但总率仍需计入 z。","Kodak 上的比较依赖训练与评价指标；不外推为所有图像。"],"choiceFeedback":{"2":["平滑区的局部尺度较接近固定先验。","边缘区体现空间不确定性变化。","纹理区通常需要更细的尺度适配。","高频区用于示意局部尺度差异，不代表论文测量值。"],"5":["MSE 逐像素比较重建误差。","MS-SSIM 更关注结构相似性；它也不直接理解语义。"],"8":["分析变换把 x 映射为 y。","超分析变换从 y 提取 z。","超合成变换由 ẑ 预测尺度 σ。","图像合成变换由量化潜码重建 x̂。"],"10":["PSNR 基于像素误差，不能单独代表感知质量。","MS-SSIM 衡量结构相似性；结论仍需注明训练设置。"]}};
const W = 1080;
const H = 280;
const C = { ink:'#25343a', muted:'#61716e', blue:'#356782', green:'#2f8264', red:'#b64d4d', orange:'#cc793c', purple:'#765b91', bg:'#f2f5ef', line:'#d7dfd6' };
const MODE: Record<number,string> = {1:'range',2:'select',3:'compare',4:'range',5:'choice',6:'steps',7:'range',8:'select',9:'drag',10:'result'};

function roundRect(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string,stroke?:string) {
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle=fill; ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
}
function drawScene(ctx:CanvasRenderingContext2D, chapter:number, value:number, choice:number, step:number, progress:number, time:number, compact:boolean, side:string) {
  const w=compact?560:W, h=compact?140:H, scale=w/W;
  ctx.save(); ctx.scale(scale,scale); ctx.clearRect(0,0,W,H); ctx.fillStyle=C.bg; ctx.fillRect(0,0,W,H);
  const title=PAPER.canvasTitles[Math.max(0,Math.min(9,chapter-1))] || PAPER.title;
  ctx.fillStyle=C.ink; ctx.font='600 25px "PingFang SC", "Segoe UI", sans-serif'; ctx.fillText(title,32,36);
  ctx.font='17px "PingFang SC", "Segoe UI", sans-serif'; ctx.fillStyle=C.muted;
  ctx.fillText(compact ? PAPER.theme : (chapter===0 ? (side==='old'?'固定先验 / 串行路径':'图像条件 / 两轮路径') : '交互状态驱动画布与证据提示'),32,63);
  const heroValue=side==='old'?22:78;
  const v=Math.max(0,Math.min(100,chapter===0?heroValue:value))/100;
  if(PAPER.visual==='landscape') {
    ctx.fillStyle='#dae7dd'; ctx.fillRect(32,82,620,156); ctx.fillStyle='#b8cfc0';
    ctx.beginPath();ctx.moveTo(32,210);ctx.lineTo(155,120+v*22);ctx.lineTo(260,190);ctx.lineTo(380,105+(1-v)*36);ctx.lineTo(510,185);ctx.lineTo(652,112);ctx.lineTo(652,238);ctx.lineTo(32,238);ctx.fill();
    ctx.fillStyle='#f4cf87';ctx.beginPath();ctx.arc(560,115,22,0,Math.PI*2);ctx.fill();
    const fx=95+v*430; ctx.strokeStyle=chapter===1&&v>.55?C.red:C.orange;ctx.lineWidth=4;ctx.strokeRect(fx,112,92,82);
    ctx.strokeStyle=C.blue;ctx.lineWidth=5;ctx.strokeRect(688,103,88,58);ctx.fillStyle=C.blue;ctx.fillRect(765,118,35,30);ctx.fillStyle=C.purple;ctx.beginPath();ctx.arc(736,132,13,0,Math.PI*2);ctx.fill();
    if(!compact){
      ctx.fillStyle=C.ink;ctx.font='17px sans-serif';ctx.fillText('局部尺度 / 码率示意',830,105);
      for(let i=0;i<3;i++){const yy=135+i*31;ctx.fillStyle=C.line;ctx.fillRect(830,yy,208,12);ctx.fillStyle=i===1?C.purple:C.blue;ctx.fillRect(830,yy,34+v*170*(i===2?.65:1),12);}
      ctx.fillStyle=C.muted;ctx.fillText(chapter===9?'焦点位置连续移动':('当前变化 '+Math.round(v*100)+'%'),830,246);
    }
  } else if(PAPER.visual==='music') {
    ctx.fillStyle='#fbfcf8';roundRect(ctx,35,88,612,142,10,'#fbfcf8',C.line);
    for(let i=0;i<5;i++){ctx.strokeStyle='#9aaba4';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(60,120+i*20);ctx.lineTo(620,120+i*20);ctx.stroke();}
    const active=Math.min(5,Math.floor(v*6));
    for(let i=0;i<6;i++){const x=115+i*82,y=190-(i%3)*25;ctx.fillStyle=i===active?C.orange:(i<active?C.green:C.blue);ctx.beginPath();ctx.ellipse(x,y,11,7,-.3,0,Math.PI*2);ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+10,y);ctx.lineTo(x+10,y-44);ctx.stroke();}
    ctx.fillStyle=C.purple;ctx.beginPath();ctx.arc(570,103,12+v*8,0,Math.PI*2);ctx.fill();
    if(!compact){
      ctx.fillStyle=C.ink;ctx.font='17px sans-serif';ctx.fillText('条件概率 / 不确定性示意',700,103);
      ctx.strokeStyle=C.blue;ctx.lineWidth=4;ctx.beginPath();
      for(let x=0;x<=300;x++){const y=202-Math.exp(-Math.pow((x-150)/Math.max(25,80-v*42),2)/2)*83;if(x===0)ctx.moveTo(700+x,y);else ctx.lineTo(700+x,y);}ctx.stroke();
      ctx.strokeStyle=C.orange;ctx.beginPath();ctx.moveTo(700+v*300,118);ctx.lineTo(700+v*300,210);ctx.stroke();
      ctx.fillStyle=C.muted;ctx.fillText('均值 μ 与尺度 σ',700,246);
    }
  } else if(PAPER.visual==='portrait') {
    ctx.fillStyle='#e7ece5';roundRect(ctx,35,82,610,158,10,'#e7ece5',C.line);
    ctx.fillStyle='#ddb69a';ctx.beginPath();ctx.ellipse(315,165,73,83,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=C.ink;ctx.beginPath();ctx.ellipse(289,152,7,4,0,0,Math.PI*2);ctx.ellipse(341,152,7,4,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#9d6253';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(315,158);ctx.lineTo(306,183);ctx.lineTo(319,186);ctx.stroke();
    ctx.strokeStyle=chapter===1&&v>.7?C.orange:C.blue;ctx.lineWidth=4;ctx.beginPath();ctx.arc(315,190,31+v*7,.2,Math.PI-.2);ctx.stroke();
    const px=92+((time*44)%470);ctx.strokeStyle=C.orange;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(px,210);ctx.quadraticCurveTo(px+25,130,px+65,115);ctx.stroke();
    if(!compact){ctx.fillStyle=C.ink;ctx.font='17px sans-serif';ctx.fillText('像素细节 / 感知纹理示意',700,104);
      for(let i=0;i<5;i++){const yy=132+i*22;ctx.fillStyle=C.line;ctx.fillRect(700,yy,300,9);ctx.fillStyle=[C.blue,C.green,C.orange,C.purple,C.red][i];ctx.fillRect(700,yy,40+v*(i===2?235:180),9);}
      ctx.fillStyle=C.muted;ctx.fillText(chapter===10?'低码率失败区域仍需检查':'随控制量变化；不是论文原图',700,253);}
  } else {
    const cols=8,rows=4,size=43,gap=5,x0=52,y0=91,active=Math.floor(v*cols*rows);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const idx=r*cols+c,anchor=(r+c)%2===0;let fill=anchor?C.blue:'#e2e8e0';
      if(idx<active)fill=anchor?C.green:'#8eb6a0';if(idx===active)fill=C.orange;
      if(chapter===2&&choice===0&&!anchor)fill='#e6ece7';if(chapter===2&&choice===1&&anchor)fill='#e6ece7';
      ctx.fillStyle=fill;roundRect(ctx,x0+c*(size+gap),y0+r*(size+gap),size,size,5,fill,'#f7f9f5');
    }
    ctx.fillStyle=C.orange;ctx.save();ctx.translate(450+Math.sin(time)*16,105+v*90);ctx.rotate(-.45);ctx.fillRect(0,0,16,96);ctx.fillStyle='#e9b27c';ctx.fillRect(-4,83,24,20);ctx.restore();
    if(!compact){ctx.fillStyle=C.ink;ctx.font='17px sans-serif';ctx.fillText('解码轮次 / 码率与延迟示意',620,103);
      const bars=[v,.42+v*.42,.25+v*.65];for(let i=0;i<3;i++){ctx.fillStyle=C.line;ctx.fillRect(620,124+i*37,380,15);ctx.fillStyle=[C.red,C.green,C.purple][i];ctx.fillRect(620,124+i*37,Math.max(30,bars[i])*380,15);}
      ctx.fillStyle=C.muted;ctx.fillText(chapter===9?'>40× 仅指论文所报告的上下文解码速度':'锚点先解码，非锚点后解码',620,246);}
  }
  if(!compact){
    const label=PAPER.outcome[Math.max(0,Math.min(9,chapter-1))]||PAPER.title;
    roundRect(ctx,32,250,1016,22,7,'#e7eee8');ctx.fillStyle=C.ink;ctx.font='14px "PingFang SC", sans-serif';ctx.fillText(label.slice(0,80),44,267);
    if(progress>0){ctx.fillStyle=C.green;ctx.fillRect(32,273,1016*progress,4);}
  }
  ctx.restore();
}

export const CompressionLab:React.FC<WidgetProps> = ({chapterId,moduleId}) => {
  const canvas=useRef<HTMLCanvasElement>(null);
  const [value,setValue]=useState(42);
  const [choice,setChoice]=useState(0);
  const [step,setStep]=useState(0);
  const [progress,setProgress]=useState(0);
  const [running,setRunning]=useState(false);
  const [time,setTime]=useState(0);
  const chapter=chapterId==='hero'?0:Number(chapterId.replace('chap-',''));
  const compact=moduleId==='ana';
  const hero=chapterId==='hero';
  const mode=hero||compact?'scene':(moduleId==='10.2'?'choice':(MODE[chapter]||'range'));
  const options=(PAPER.options as Record<number,string[]>)[chapter]||['信息 A','信息 B','信息 C'];
  const stages=chapter===6?PAPER.steps:(PAPER.steps||[]);
  const rangeName=(PAPER.rangeLabels as string[])[chapter===9?3:(chapter===4?1:(chapter===7?2:0))]||'控制量';
  const choiceFeedback=(PAPER.choiceFeedback as Record<number,string[]>|undefined)?.[chapter]?.[choice];
  const feedback=mode==='steps' ? (stages[Math.min(step,stages.length-1)]+'：'+PAPER.outcome[chapter-1])
    : mode==='select'||mode==='choice' ? (choiceFeedback||((options[choice]||options[0])+'。'+PAPER.outcome[chapter-1]))
    : mode==='compare' ? (running?'两侧共享同一进度，当前为机制示意。':'准备好后同步展开两种方法。')
    : mode==='result' ? (progress>=1?PAPER.outcome[9]:'点击查看论文结果与对应实验条件。')
    : (rangeName+' '+value+'%。'+PAPER.outcome[Math.max(0,chapter-1)]);

  useEffect(()=>{
    let frame=0, start=performance.now();
    if(compact||hero||running){
      const tick=(now:number)=>{const elapsed=(now-start)/1000;setTime(elapsed);if(running){setProgress(Math.min(1,elapsed/1.6));if(elapsed<1.6)frame=requestAnimationFrame(tick);else setRunning(false);}else if(compact||hero){frame=requestAnimationFrame(tick);}};
      frame=requestAnimationFrame(tick);
    }
    return ()=>cancelAnimationFrame(frame);
  },[compact,hero,running]);

  useEffect(()=>{
    const el=canvas.current;if(!el)return;
    const ctx=el.getContext('2d');if(!ctx)return;
    drawScene(ctx,chapter,value,choice,step,progress,time,compact,moduleId);
    el.classList.add('is-ready');
  },[chapter,value,choice,step,progress,time,compact,moduleId]);

  const start=()=>{setProgress(0);setRunning(true);setTime(0);};
  if(hero||compact) return <canvas ref={canvas} width={compact?560:1080} height={compact?140:280} aria-label={PAPER.title+'动态示意'} />;
  return <div className="compression-lab">
    <canvas ref={canvas} width={W} height={H} aria-label={PAPER.title+'交互画布'} />
    {mode==='range'||mode==='drag' ? <div className="ctrl"><label>{mode==='drag'?'拖动标记':rangeName}<span className="val">{value}</span></label><input aria-label={rangeName} type="range" min="0" max="100" value={value} onChange={e=>setValue(Number(e.target.value))}/></div> : null}
    {mode==='select'||mode==='choice' ? <div className="ctrl choice-row" role="group" aria-label="选择状态">{options.map((item,i)=><button type="button" className={'chip '+(choice===i?'active':'')} key={item} onClick={()=>setChoice(i)}>{item}</button>)}</div> : null}
    {mode==='steps' ? <div className="ctrl"><div className="step-row"><button type="button" className="chip" onClick={()=>setStep(Math.max(0,step-1))} disabled={step===0}>上一步</button><span className="val">{step+1} / {stages.length}</span><button type="button" className="chip" onClick={()=>setStep(Math.min(stages.length-1,step+1))} disabled={step===stages.length-1}>下一步</button><button type="button" className="chip" onClick={()=>setStep(0)}>重置</button></div></div> : null}
    {mode==='compare'||mode==='result' ? <div className="ctrl"><button type="button" className="chip active" onClick={start} disabled={running}>{mode==='compare'?'开始同步比较':(progress>=1?'重新查看结果':'显示论文结果')}</button>{running?<span className="val">{Math.round(progress*100)}%</span>:null}</div> : null}
    <div className={'feedback '+((mode==='result'&&progress<1)?'':'good')}>{feedback}</div>
  </div>;
};
