import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';

const PAPER = {"visual":"portrait","theme":"肖像素描","title":"在忠实像素与自然细节之间取舍","rangeLabels":["细节压力","对抗权重 β","画布尺寸","评价关注度"],"options":{"2":["眼睛","轮廓","纹理","背景"],"5":["仅看重建","重建 + 潜变量条件"],"8":["编码器 E","率模型 P","生成器 G","判别器 D"],"9":["PSNR","MS-SSIM","LPIPS","FID / KID","人类偏好"],"10":["微小文字","小脸高频噪声"]},"steps":["率失真预训练","初始化 GAN","对抗优化","评估重建"],"canvasTitles":["低像素误差可能模糊","生成细节仍需条件","GAN 调整感知取舍","三类目标共同作用","判别器读取潜变量条件","训练先初始化再微调","分辨率改变归一化行为","生成器与判别器职责不同","指标不能替代人类评价","用户研究与失败案例"],"outcome":["像素误差较低不必然意味着自然观感。","判别器条件绑定于当前重建对应的量化潜变量。","加入 GAN 可改善感知指标，也可能牺牲 PSNR/MS-SSIM。","β 调节对抗项相对作用，不是无成本提升。","条件判别是论文设计，不能保证消除所有幻觉。","论文报告预训练初始化和后续对抗优化阶段。","论文观察到跨分辨率变暗，并以 ChannelNorm 缓解；原因是作者假设。","判别器参与训练，不随压缩比特流发送。","没有单一指标能完整预测论文中的人类偏好排序。","用户研究中，14 位参与者对 20 张图进行 4,876 次两两比较，偏好 .237 bpp HiFiC 而非 .504 bpp BPG；该结论限于所用裁剪与 2AFC 协议。"],"choiceFeedback":{"2":["当前区域对应眼部线索，不代表原始眼像素块被直接发送。","轮廓会影响结构恢复。","纹理区域更容易涉及感知细节。","背景只是同一重建条件下的另一局部。"],"5":["仅看重建会弱化源条件约束。","判别器额外读取潜变量条件，以约束生成细节与输入关联。"],"8":["E 将输入编码到潜变量。","P 估计潜变量的码率。","G 从潜变量重建图像。","D 是训练侧判别器，不随码流发送。"],"9":["PSNR 越高表示像素误差越低，但不等同于自然度。","MS-SSIM 越高表示结构相似性更好。","LPIPS 越低表示特征距离更小。","FID/KID 越低表示分布距离更小，仍不能完全预测偏好。","用户研究直接收集偏好，但结论受采样与展示协议限制。"],"10":["微小文字在低码率下可能像另一套文字系统。","小脸区域可能出现高频噪声。"]}};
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
