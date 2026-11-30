import React, { useEffect, useRef } from 'react';
import { setupCanvas, observeCanvas } from '../lib/canvasKit';
export const P={bg:'#f5f8f0',light:'#b8c9a7',dark:'#76906a',brown:'#92400e',blue:'#27446e',green:'#228d5c',red:'#c43f52',orange:'#f07e47',purple:'#7c3aed',text:'#21324a',muted:'#68778f',border:'#d7deea'};
type Ctx=CanvasRenderingContext2D;
export interface CanvasProps extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>,'width'|'height'> {
 draw:(ctx:Ctx,w:number,h:number,time:number)=>void; width?:number; height?:number; animate?:boolean; ariaLabel?:string;
}
export function Canvas({draw,width=1080,height=280,animate=false,ariaLabel='交互示意图',style,...props}:CanvasProps){
 const ref=useRef<HTMLCanvasElement>(null),latest=useRef(draw),paint=useRef<()=>void>(()=>{});latest.current=draw;
 useEffect(()=>{
  const el=ref.current;if(!el)return;const ctx=setupCanvas(el,width,height);el.style.width='100%';el.style.height='auto';
  let raf=0,visible=false;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame=()=>{ctx.clearRect(0,0,width,height);ctx.save();ctx.fillStyle=P.bg;ctx.fillRect(0,0,width,height);latest.current(ctx,width,height,reduced?0:performance.now()/1000);ctx.restore();el.classList.add('is-ready');};
  paint.current=frame; const tick=()=>{frame();raf=visible&&animate&&!reduced?requestAnimationFrame(tick):0;};
  const stop=()=>{visible=false;if(raf)cancelAnimationFrame(raf);raf=0;};
  const disconnect=observeCanvas(el,()=>{visible=true;frame();if(animate&&!reduced&&!raf)raf=requestAnimationFrame(tick);},stop);frame();
  return()=>{disconnect();stop();paint.current=()=>{};};
 },[width,height,animate]);
 useEffect(()=>{paint.current();},[draw]);
 return <canvas {...props} ref={ref} width={width} height={height} role={props.role||'img'} aria-label={ariaLabel} style={{display:'block',width:'100%',height:'auto',maxWidth:'100%',...style}}/>;
}
export function line(c:Ctx,x1:number,y1:number,x2:number,y2:number,color:string=P.border,width=3){c.save();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();}
export function label(c:Ctx,text:string,x:number,y:number,color:string=P.text){c.save();c.fillStyle=color;c.font='20px "Microsoft YaHei",sans-serif';c.fillText(text,x,y);c.restore();}
export function Photo(c:Ctx,x:number,y:number,w:number,h:number,mask=1){
 c.save();c.fillStyle='#e5ddca';c.fillRect(x+5,y+6,w,h);c.fillStyle='#fffdf6';c.fillRect(x,y,w,h);c.strokeStyle=P.border;c.lineWidth=2;c.strokeRect(x,y,w,h);
 c.beginPath();c.rect(x+9,y+9,w-18,h-18);c.clip();c.fillStyle='#e7e6cf';c.fillRect(x+9,y+9,w-18,h-18);
 for(let j=0;j<6;j++){line(c,x+w*(.1+j*.17),y+h*.85,x+w*(.25+j*.15),y+h*.15,'#c7ccb5',Math.max(2,w/180));}
 const cx=x+w*.51,cy=y+h*.52;c.translate(cx,cy);c.scale(w/300,h/180);
 line(c,0,65,0,-38,P.dark,5);c.globalAlpha=.24+.76*Math.max(0,Math.min(mask,1));
 for(let i=0;i<4;i++){c.save();c.translate(i%2?12:-12,45-i*24);c.rotate(i%2?-.55:.55);c.fillStyle=i%2?P.dark:'#92a580';c.beginPath();c.ellipse(i%2?22:-22,0,38,15,0,0,Math.PI*2);c.fill();c.restore();}
 for(let i=0;i<5;i++){c.save();c.translate(0,-38);c.rotate(i*2*Math.PI/5);c.fillStyle='#d1aa86';c.beginPath();c.ellipse(0,-16,13,23,0,0,Math.PI*2);c.fill();c.strokeStyle='#b78d69';c.lineWidth=1.5;c.stroke();c.restore();}
 c.fillStyle=P.brown;c.beginPath();c.arc(0,-38,9,0,Math.PI*2);c.fill();c.restore();
}
export function Tool(c:Ctx,x:number,y:number,kind:string,color:string=P.blue){
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 if(kind==='loupe'){
  line(c,19,20,44,48,P.brown,11);c.fillStyle='rgba(255,255,255,.32)';c.strokeStyle=color;c.lineWidth=6;c.beginPath();c.arc(0,0,30,0,Math.PI*2);c.fill();c.stroke();line(c,-15,-12,5,-20,'#ffffff',3);
 }else if(kind==='brush'||kind==='pencil'){
  c.rotate(-.45);c.fillStyle=P.brown;c.fillRect(-6,-58,12,51);c.fillStyle=color;c.fillRect(-7,-14,14,13);c.fillStyle=kind==='brush'?P.dark:'#e3c9a1';c.beginPath();c.moveTo(-8,-1);c.lineTo(8,-1);c.lineTo(0,19);c.closePath();c.fill();
 }else if(kind==='roller'){
  line(c,0,-2,0,-23,P.brown,9);line(c,0,-23,29,-23,P.muted,4);line(c,29,-23,29,1,P.muted,4);c.fillStyle=color;c.fillRect(-35,-7,65,21);c.strokeStyle=P.text;c.lineWidth=2;c.strokeRect(-35,-7,65,21);c.fillStyle='#d9e2d1';c.fillRect(-31,-3,54,7);
 }else if(kind==='stamp'){
  c.fillStyle=P.brown;c.fillRect(-8,-35,16,23);c.beginPath();c.ellipse(0,-39,21,12,0,0,Math.PI*2);c.fill();c.fillStyle=color;c.fillRect(-34,-13,68,16);c.fillStyle=P.text;c.fillRect(-38,3,76,7);
 }else if(kind==='flap'){
  c.fillStyle='#faf7ed';c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.moveTo(-40,20);c.lineTo(32,-25);c.lineTo(82,-6);c.lineTo(13,40);c.closePath();c.fill();c.stroke();
 }else{c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-50,-30,100,60);c.strokeStyle=color;c.lineWidth=3;c.strokeRect(-50,-30,100,60);}
 c.restore();
}
function Hero({repaired}:{repaired:boolean}){
 return <Canvas width={560} height={220} animate ariaLabel={repaired?'分割与重建共同校正的类比':'独立判断产生冲突的类比'} draw={(c,w,h,t)=>{
  Photo(c,45,25,470,170);const p=(Math.sin(t*Math.PI*2/3)+1)/2;
  const offset=repaired?22*(1-p):22;c.fillStyle=repaired?'rgba(34,141,92,.22)':'rgba(196,63,82,.27)';c.fillRect(280+offset,62,80,92);c.strokeStyle=repaired?P.green:P.red;c.lineWidth=3;c.strokeRect(280+offset,62,80,92);
  Tool(c,150+230*p,112,'brush',repaired?P.green:P.red);
 }}/>;
}
export function RunOld(){return <Hero repaired={false}/>;}
export function RunNew(){return <Hero repaired/>;}
export function KitPreview(){return <Canvas draw={(c)=>Photo(c,50,30,420,210)}/>;}
