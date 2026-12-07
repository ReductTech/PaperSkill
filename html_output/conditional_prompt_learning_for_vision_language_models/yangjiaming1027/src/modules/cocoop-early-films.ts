import { baseContext, fixedContext, offsetFor } from './cocoop-condition-lab';

type Pen = CanvasRenderingContext2D;
type Pt = { x: number; y: number };
type Subject = 'flower' | 'bird';
const ink = '#3c3145';
const purple = '#825aa2';
const violet = '#684381';
const teal = '#26796e';
const amber = '#a65a31';
const subdued = '#665b68';
const rule = '#bcb4bc';
const ivory = '#fffaf2';
const turn = 2 * Math.PI;
const point = (x: number, y: number): Pt => ({ x, y });
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function stroke(c: Pen, color: string, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function line(c: Pen, a: Pt, b: Pt, color: string, width = 1) {
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  stroke(c, color, width);
}
function disc(c: Pen, p: Pt, r: number, color: string, edge?: string) {
  c.beginPath();
  c.arc(p.x, p.y, r, 0, turn);
  c.fillStyle = color;
  c.fill();
  if (edge) stroke(c, edge, 1.25);
}
function ring(c: Pen, p: Pt, r: number, color: string, width = 1) {
  c.beginPath();
  c.arc(p.x, p.y, r, 0, turn);
  stroke(c, color, width);
}
function text(c: Pen, s: string, at: Pt, size = 17, color = ink, align: CanvasTextAlign = 'left', serif = false) {
  c.font = serif ? 'italic 500 '+size+'px Georgia, serif' : '550 '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif';
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(s, at.x, at.y);
}
function arrow(c: Pen, start: Pt, end: Pt, color: string, width = 2, tip = 6) {
  line(c, start, end, color, width);
  const a = Math.atan2(end.y-start.y, end.x-start.x);
  c.beginPath();
  c.moveTo(end.x, end.y);
  c.lineTo(end.x-tip*Math.cos(a-.47),end.y-tip*Math.sin(a-.47));
  c.lineTo(end.x-tip*Math.cos(a+.47),end.y-tip*Math.sin(a+.47));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function cubic(c: Pen, p: Pt[], color: string, width = 1) {
  c.beginPath();
  c.moveTo(p[0].x,p[0].y);
  c.bezierCurveTo(p[1].x,p[1].y,p[2].x,p[2].y,p[3].x,p[3].y);
  stroke(c,color,width);
}
function onCurve(ps: Pt[], u: number): Pt {
  const v=1-u, weights=[v*v*v,3*v*v*u,3*v*u*u,u*u*u];
  return ps.reduce((p,q,i)=>point(p.x+q.x*weights[i],p.y+q.y*weights[i]),point(0,0));
}
function pathFill(c: Pen, d: string, fill: string|CanvasGradient, edge?: string, width=1) {
  const path=new Path2D(d);
  c.fillStyle=fill;
  c.fill(path);
  if(edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(path); }
}
function pathStroke(c: Pen, d: string, color: string, width=1) {
  c.strokeStyle=color; c.lineWidth=width; c.stroke(new Path2D(d));
}

// Fine ink work is rasterised once. Animation frames only composite the prints.
const specimens = new Map<Subject, HTMLCanvasElement>();
function specimen(subject: Subject) {
  const saved=specimens.get(subject);
  if(saved) return saved;
  const tile=document.createElement('canvas');
  tile.width=384; tile.height=384;
  const c=tile.getContext('2d')!;
  c.translate(192,192);c.scale(3,3);
  c.lineCap='round';c.lineJoin='round';
  if(subject==='flower') {
    pathStroke(c,'M-4 -11 C-2 6 14 36 6 62 M7 44 Q-4 36 -28 25 M7 33 Q17 27 33 14','#506a59',2.2);
    pathFill(c,'M6 43Q-18 44 -36 20Q-13 19 6 43 M8 31Q16 12 39 7Q30 27 8 31','#81a78b','#587961',.7);
    pathStroke(c,'M-29 24Q-17 31 3 41 M12 29Q21 21 34 12','#e6e4bf',.85);
    for(let layer=0;layer<3;layer++) {
      const count=[15,13,10][layer], long=[43,33,21][layer];
      for(let k=0;k<count;k++) {
        c.save();c.translate(-3,-16);c.rotate(k*turn/count+.19*layer);
        const len=long*(.94+.09*Math.sin(k*1.83+layer)), fat=layer===2?5:7.9;
        const shade=c.createLinearGradient(0,0,0,-len);
        shade.addColorStop(0,'#85578a');shade.addColorStop(.43,layer===0?'#b38cc0':'#be90b4');
        shade.addColorStop(1,layer===0?'#ebceeb':'#f6dbd3');
        c.beginPath();c.moveTo(-1,0);
        c.bezierCurveTo(-fat*.6,-len*.25,-fat*1.25,-len*.78,-3,-len*.98);
        c.bezierCurveTo(0,-len*1.06,3,-len*.98,4,-len*.96);
        c.bezierCurveTo(fat*1.16,-len*.68,fat*.52,-len*.22,1,0);
        c.fillStyle=shade;c.fill();stroke(c,'#8c678d',.60);
        for(let j=-1;j<=1;j++) {
          c.beginPath();c.moveTo(j,-3);c.quadraticCurveTo(j*fat*.80,-len*.55,j*2-1,-len*.89);
          stroke(c,j===0?'#9f799c':'#ecd5db',.58);
        }
        c.restore();
      }
    }
    disc(c,point(-3,-16),6.9,'#ac783f');
    for(let i=0;i<28;i++){
      const r=5.9*Math.sqrt(i/28);
      disc(c,point(-3+r*Math.cos(i*2.4),-16+r*Math.sin(i*2.4)),.8,i%3?'#edbd6a':'#f9db9b');
    }
  } else {
    pathStroke(c,'M-54 31 Q-20 32 16 39 T57 40 M35 41 L50 31','#938477',2.4);
    pathStroke(c,'M-4 18L-5 30 -12 34 M9 20L8 33 1 37','#785d42',1.65);
    const wing=c.createLinearGradient(-40,-21,28,24);
    wing.addColorStop(0,'#aab8bb');wing.addColorStop(.6,'#698292');wing.addColorStop(1,'#536175');
    pathFill(c,'M-52 14L-17 2Q-1-6 11-21C19-36 40-33 42-18Q43-6 33 2C31 25 12 31 -6 25L-26 16 -47 25 -39 16 -56 20Z',wing,'#52616d',.9);
    pathFill(c,'M35 -14Q38 -10 41 -12Q38 -5 32 2Q31 19 18 24Q6 29 -5 24Q13 20 20 5Q24 -6 35 -14','#edcfac');
    pathFill(c,'M-39 15Q-18 1 -5 -10Q6 -16 14 -10Q12 9 -12 17Q-28 22 -39 15','#647b89','#556879',.8);
    for(let i=0;i<6;i++) pathStroke(c,'M'+(-34+i*3)+' '+(14+i*.55)+'Q-9 '+(5+i)+' '+(5+i*.5)+' '+(-7+i*1.5),i%2?'#acbbc0':'#d6d9cf',.7);
    pathFill(c,'M42 -20L54 -16 42 -13Z','#a57e4e','#785f47',.7);
    pathStroke(c,'M21 -20Q28 -25 37 -22','#e9d6bd',2);
    disc(c,point(34,-19),2.45,'#322f38');disc(c,point(34.7,-19.7),.7,ivory);
  }
  specimens.set(subject,tile);
  return tile;
}
function print(c: Pen, s: Subject, center: Pt, size: number) {
  c.drawImage(specimen(s),center.x-size/2,center.y-size/2,size,size);
}
function travellingPrint(c: Pen, at: Pt, tint: string, opacity: number) {
  c.save();
  c.globalAlpha*=clamp(opacity,0,1);
  disc(c,at,12,'#fffbf5',tint+'a0');
  print(c,'flower',at,22);
  c.restore();
}

function paper(c: Pen, w: number,h: number,index: number) {
  const ground=[['#f2e8ed','#fffaf0'],['#eeedf4','#f8f4ed'],['#f2edf5','#fbf5ec'],
    ['#e6efea','#f6f3e8'],['#eee7ef','#f6eee5']][index];
  const shade=c.createLinearGradient(0,0,w,h*.85);
  shade.addColorStop(0,ground[0]);shade.addColorStop(1,ground[1]);
  c.fillStyle=shade;c.fillRect(0,0,w,h);
}
function specimenBranch(c: Pen, w: number, time: number) {
  const x=w*.176;
  const middle=point(x,95);
  const radius=Math.min(66,w*.14);
  const wash=c.createRadialGradient(x,90,1,x,90,radius);
  wash.addColorStop(0,'#e7d6e6');wash.addColorStop(1,'#e8dce588');
  disc(c,middle,radius,'#e6dce5');
  c.fillStyle=wash;c.fill();
  for(let i=0;i<3;i++)ring(c,middle,radius+3+i*2,i===0?'#af93ac99':'#c9b7c44f',.7);
  print(c,'flower',point(x,94),radius*2.02);
  text(c,'同一张花图',point(x,178),17,subdued,'center');
  const endX=w-40,start=point(x+radius+4,95);
  const nameX=w*.52;
  const split=point(nameX-20,95);
  line(c,start,split,'#a898a8',1.3);
  const phase=(time/2.65)%1;
  const packet=clamp((phase-.25)/.75,0,1);
  if(phase<.25) {
    const u=phase/.25;
    travellingPrint(c,point(start.x+(split.x-start.x)*u,95),purple,Math.min(u*6,(1-u)*7));
  }
  ['鸟 · 汽车','鸟 · 汽车 · 花'].forEach((names,i)=>{
    const y=i===0?55:138,color=i===0?amber:teal;
    const labelSize=w<390?16:18;
    const tail=endX-24;
    const target=point(tail,y+7);
    const branch=[split,point(split.x+15,95),point(split.x+2,y+7),point(nameX+2,y+7)];
    cubic(c,branch,color,1.4);
    line(c,branch[3],target,color,1.3);
    if(packet>0&&packet<1) {
      const lead=packet<.31?onCurve(branch,packet/.31):
        point(branch[3].x+(target.x-branch[3].x)*(packet-.31)/.69,target.y);
      travellingPrint(c,lead,color,Math.min(packet*9,(1-packet)*7));
    }
    text(c,names,point(nameX,y-15),labelSize,ink);
    const seal=point(endX,y+5);
    const arrival=Math.exp(-Math.pow((phase-.94)/.075,2));
    ring(c,seal,18.7+2*arrival,color,1.4);ring(c,seal,15.5,color+'60',.7);
    disc(c,seal,14.5,i===0?'#f4e0d0':'#d9ebe2');
    text(c,i?'花':'鸟',seal,20,color,'center');
  });
}

function projectionFan(c: Pen,w: number,time: number,still: boolean) {
  const center=point(w*.50,150),r=Math.min(125,w*.281);
  const polar=(angle:number,len:number)=>point(center.x+len*Math.cos(angle*Math.PI/180),center.y-len*Math.sin(angle*Math.PI/180));
  const phase=turn*time/4.15;
  const angle=still?80:80+25*Math.sin(phase);
  const tip=polar(angle,r);
  c.beginPath();c.moveTo(center.x,center.y);
  c.arc(center.x,center.y,r,-140*Math.PI/180,-20*Math.PI/180);c.closePath();
  const wash=c.createLinearGradient(0,center.y-r,0,center.y);
  wash.addColorStop(0,'#daccdf99');wash.addColorStop(1,'#ece3ef33');c.fillStyle=wash;c.fill();
  [1,.77,.54,.32].forEach(k=>{
    c.beginPath();c.arc(center.x,center.y,r*k,-140*Math.PI/180,-20*Math.PI/180);
    stroke(c,k===1?'#9e8da1':'#c7bdc8',k===1?1.2:.65);
  });
  for(let deg=20;deg<=140;deg+=4){
    line(c,polar(deg,r+2),polar(deg,r+(deg%20===0?8:4)),deg%20===0?'#9c8c9f':'#bbafbd',.8);
  }
  // The perpendicular foot on each unit text direction is its cosine score.
  [140,20].forEach((target,i)=>{
    const color=i===0?teal:violet;
    const endpoint=polar(target,r),score=Math.cos((angle-target)*Math.PI/180);
    const foot=polar(target,r*score);
    line(c,center,endpoint,color+'7a',1.7);
    line(c,center,foot,color,4.1);
    c.save();c.setLineDash([2.7,3.4]);line(c,tip,foot,color+'90',1);c.restore();
    disc(c,foot,3.9,ivory,color);
    const edge=i===0?28:w-28,align=i===0?'left':'right';
    text(c,i===0?'花':'鸟',point(edge,120),19,color,align);
    text(c,score.toFixed(2),point(edge,148),30,color,align,true);
  });
  const sailor=polar(angle+9,r*.29);
  c.beginPath();c.moveTo(center.x,center.y);c.lineTo(sailor.x,sailor.y);c.lineTo(tip.x,tip.y);c.closePath();
  c.fillStyle='#edc29d';c.fill();arrow(c,center,tip,amber,3.3,11);
  disc(c,center,5,ivory,ink);disc(c,center,2.1,ink);
  text(c,'图像方向',point(center.x,178),17,amber,'center');
}
function learningThreads(c: Pen,w: number,time: number) {
  const start=point(w*.18,98), end=w*.80, span=end-start.x;
  const paths=[
    [start,point(start.x+span*.24,98),point(start.x+span*.42,37),point(end,43)],
    [start,point(start.x+span*.23,98),point(start.x+span*.49,158),point(end,152)]
  ];
  const colors=[teal,violet];
  for(let i=0;i<9;i++) {
    const x=start.x+(i+1)*span/10;
    line(c,point(x,29),point(x,166),'#bfb3be47',.8);
  }
  c.save();c.setLineDash([3,5]);line(c,start,point(end,98),'#b7abb8',1);c.restore();
  paths.forEach((ps,i)=>{
    const color=colors[i];
    for(let j=-3;j<=3;j++) {
      const d=j*2.35;
      const strand=[start,point(ps[1].x,ps[1].y+d*.38),point(ps[2].x,ps[2].y+d*1.8),point(ps[3].x,ps[3].y+d*.35)];
      cubic(c,strand,j===0?color:color+'50',j===0?1.6:.70);
    }
    for(let j=1;j<=10;j++) {
      const u=j/11, p=onCurve(ps,u);
      disc(c,p,1.35,color+'85');
    }
    // One paired writing head marks the current training step on both traces.
    // The permanent fine strokes keep their common start and two destinations legible.
    const u=(time/3.25)%1;
    const alpha=clamp(Math.min(u*9,(1-u)*9),0,1);
    c.save();c.globalAlpha*=alpha;
    for(let j=12;j>=1;j--) {
      const back=u-j*.018;
      if(back<0) continue;
      const tail=onCurve(ps,back),head=onCurve(ps,back+.019);
      c.save();c.globalAlpha*=1-(j-1)/14;
      line(c,tail,head,color,4.3);c.restore();
    }
    const nib=onCurve(ps,u);
    disc(c,nib,8.5,'#fffbf3',color);
    disc(c,nib,4.5,color);
    c.restore();
    const endPoint=ps[3];
    disc(c,endPoint,6,ivory,color);disc(c,endPoint,2.3,color);
    text(c,i===0?'位置 4':'位置 1',point(w-12,endPoint.y),w<380?15:18,color,'right');
  });
  disc(c,start,18,ivory,'#baa4bb');
  text(c,'a',point(start.x,start.y-1),32,ink,'center',true);
  text(c,'同一起点',point(start.x,137),16,subdued,'center');
  text(c,'训练更新',point(w*.50,178),16,subdued,'center');
}

function sheetPath(c: Pen,pts: Pt[]) {
  c.beginPath();c.moveTo(pts[0].x,pts[0].y);
  pts.slice(1).forEach(p=>c.lineTo(p.x,p.y));c.closePath();
}
function transferSheet(c: Pen,w: number,time: number) {
  const angle=time*turn/4.6;
  const field=w*.70,dx=28*Math.cos(angle)+5*Math.sin(angle),dy=-24*Math.sin(angle);
  const printLocs=[point(field*.13,118),point(field*.30,65),point(field*.73,87),point(field*.56,141)];
  for(let x=12;x<field;x+=15)for(let y=20;y<=166;y+=15)disc(c,point(x,y),.65,'#87a69a77');
  c.save();c.setLineDash([3,4]);sheetPath(c,printLocs);stroke(c,'#7e8b82',1.5);c.restore();
  const shifted=printLocs.map(p=>point(p.x+dx,p.y+dy));
  sheetPath(c,shifted);
  const glass=c.createLinearGradient(0,40,field,147);
  glass.addColorStop(0,'#b99ac746');glass.addColorStop(1,'#9270af48');
  c.fillStyle=glass;c.fill();stroke(c,'#896b9b',1.25);
  // The engraved lines are attached to the sheet, so every mark translates equally.
  c.save();sheetPath(c,shifted);c.clip();
  for(let x=-70;x<field+60;x+=6.5)line(c,point(x+dx,172+dy),point(x+dx+105,20+dy),'#81618e27',.7);
  c.restore();
  printLocs.forEach((from,i)=>{
    const to=shifted[i];
    disc(c,from,4.2,'#f5f4e9','#87968b');
    arrow(c,from,to,teal,1.65,6.5);
    ring(c,to,6.7,violet,1);
    disc(c,to,4.1,violet);
  });
  const arm=point(w*.846,107);
  ring(c,arm,36,'#c3cbbd',.9);
  line(c,point(arm.x-40,arm.y),point(arm.x+40,arm.y),'#bcc5ba');
  line(c,point(arm.x,arm.y-41),point(arm.x,arm.y+41),'#bcc5ba');
  const to=point(arm.x+dx,arm.y+dy);
  arrow(c,arm,to,teal,2.6,8);disc(c,arm,3,teal);
  text(c,'同一偏移 π',point(arm.x,165),17,teal,'center');
}

function stripChart(c: Pen,x: number,w: number,base: number,context: number[][],color: string) {
  const left=x+10, width=w-20, pitch=width/4,bar=Math.min(8,pitch*.49);
  line(c,point(left,base),point(left+width,base),'#c8bbc5');
  context.forEach((vec,i)=>{
    const height=vec[1]*40,at=left+pitch*(i+.50)-bar/2;
    c.fillStyle=color;c.beginPath();c.roundRect(at,base-height,bar,height,[2,2,0,0]);c.fill();
  });
}
function filmstrip(c: Pen,w: number,time: number) {
  const gutter=w<385?76:89, right=w-9;
  const cell=clamp((right-gutter)/2.85,76,133);
  const centerX=gutter+(right-gutter)*.52;
  const travel=time*cell/1.95;
  c.save();c.beginPath();c.rect(gutter,11,right-gutter,166);c.clip();
  const first=Math.floor(travel/cell)-1;
  for(let j=first;j<first+7;j++) {
    const at=gutter+j*cell-travel, isBird=(j%2+2)%2===0;
    const subject=isBird?'bird':'flower';
    const color=isBird?'#e3e7e4':'#eadfe7';
    const wash=c.createLinearGradient(at,12,at+cell,82);wash.addColorStop(0,color);wash.addColorStop(1,'#f3ebdf');
    c.fillStyle=wash;c.fillRect(at+2,12,cell-4,66);
    print(c,subject,point(at+cell*.48,44),isBird?65:57);
    c.fillStyle='#ddd1c792';c.fillRect(at+2,83,cell-4,1);
    line(c,point(at+cell,84),point(at+cell,167),'#c5b9c580',.8);
    stripChart(c,at,cell,117,fixedContext,purple);
    const offset=offsetFor(subject);
    const conditional=baseContext.map(([a,b])=>[a+offset[0],b+offset[1]]);
    stripChart(c,at,cell,162,conditional,teal);
  }
  c.restore();
  line(c,point(gutter,130),point(right,130),'#cdc3ca',.8);
  text(c,'输入图像',point(6,48),w<385?15.7:18,ink);
  text(c,'CoOp',point(6,105),22,violet,'left',true);
  text(c,'CoCoOp',point(6,151),21,teal,'left',true);
  c.save();c.setLineDash([2,4]);line(c,point(centerX,9),point(centerX,166),'#8e704d96',.9);c.restore();
  c.beginPath();c.moveTo(centerX-4.5,8);c.lineTo(centerX+4.5,8);c.lineTo(centerX,14);c.closePath();c.fillStyle=amber;c.fill();
  text(c,'每列对应一张图',point((gutter+right)/2,181),16,subdued,'center');
}

export function drawEarlyFilm(c: Pen,w: number,h: number,index: number,time: number,still: boolean) {
  if(w<=0||h<=0||index<0||index>4) return;
  paper(c,w,h,index);
  const scale=Math.min(h/196,Math.max(.8,w/466),w/326);
  const designWidth=Math.min(520,w/scale);
  c.save();
  c.translate((w-designWidth*scale)/2,(h-196*scale)/2);
  c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
  const t=still?1.21:Math.max(0,time);
  switch(index) {
    case 0: specimenBranch(c,designWidth,t);break;
    case 1: projectionFan(c,designWidth,t,still);break;
    case 2: learningThreads(c,designWidth,t);break;
    case 3: transferSheet(c,designWidth,t);break;
    case 4: filmstrip(c,designWidth,t);break;
  }
  c.restore();
}
