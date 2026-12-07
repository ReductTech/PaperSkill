type Pen = CanvasRenderingContext2D;
type Point = readonly [number, number];

const ink='#f9f2f4', muted='#ded2e4', violet='#d6bbfa', mint='#9de4cf', amber='#f5c691';
const faint='#e5d5ea34';

function line(c:Pen, points:readonly Point[], color:string, width=1.5) {
  c.beginPath();
  points.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function dot(c:Pen,x:number,y:number,r:number,color:string) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function box(c:Pen,x:number,y:number,w:number,h:number,color:string,edge?:string) {
  c.beginPath();c.roundRect(x,y,w,h,6);c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke();}
}
function words(c:Pen,s:string,x:number,y:number,size=17,color=ink,serif=false) {
  c.font=serif?'italic '+size+'px Georgia,serif':'550 '+size+'px "Microsoft YaHei",sans-serif';
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y);
}

// Move a small packet at constant speed along a dependency, fading its ends so
// that consecutive packets meet without a jump at the loop boundary.
function stream(c:Pen, path:readonly Point[], t:number, colour:string, still:boolean, copies=2) {
  const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
  const total=lengths.reduce((sum,v)=>sum+v,0);
  line(c,path,colour+'64',1.6);
  for(let i=0;i<copies;i++){
    const phase=still ? (i+.53)/copies : (t+i/copies)%1;
    let distance=phase*total, segment=0;
    while(segment<lengths.length-1 && distance>lengths[segment])distance-=lengths[segment++];
    const a=path[segment],b=path[segment+1],p=distance/(lengths[segment]||1);
    const x=a[0]+(b[0]-a[0])*p,y=a[1]+(b[1]-a[1])*p;
    c.save();c.globalAlpha=Math.min(1,phase*14,(1-phase)*14);
    dot(c,x,y,6,colour+'32');dot(c,x,y,3,colour);c.restore();
  }
}
function names(c:Pen,t:number,still:boolean) {
  words(c,'同图共享的四个位置',170,27,17,violet);
  words(c,'候选名称',356,27,17,amber);
  const components=[.44,.7,.36,.56];
  for(const [row,name] of ['麻雀','海鸥'].entries()){
    const y=75+row*65;
    stream(c,[[37,y],[395,y]],t/2.45,mint,still,3);
    components.forEach((v,i)=>{
      const x=63+i*48;
      box(c,x,y-16,32,32,'#44384e',violet+'85');
      const extent=5+v*20;
      line(c,[[x+10,y+8],[x+10,y+8-extent]],violet,3);
      line(c,[[x+21,y+8],[x+21,y+6-(1-v)*20]],mint,3);
    });
    box(c,304,y-19,96,38,'#493d48',amber+'89');words(c,name,352,y,20,amber);
  }
  words(c,'每一行组成一条完整提示',215,180,15,muted);
}
function gradient(c:Pen,t:number,still:boolean) {
  words(c,'前向计算  →',213,28,17,muted);
  line(c,[[65,51],[366,51]],faint);line(c,[[359,47],[366,51],[359,55]],muted);
  for(const [i,[x,label]] of ([[65,'提示'],[217,'文本编码器'],[366,'损失']] as const).entries()){
    const w=i===1?130:76;
    box(c,x-w/2,68,w,62,'#403147',i===1?'#a393ae':'#cdb2e9');
    words(c,label,x,89,19,ink);
  }
  stream(c,[[366,113],[217,113],[65,113]],t/2.7,mint,still,2);
  words(c,'收到梯度',65,154,16,mint);words(c,'权重固定',217,154,16,muted);
  words(c,'反向传播',366,154,16,mint);
}
function routes(c:Pen,t:number,still:boolean) {
  const upper:Point[]=[[63,99],[96,99],[125,54],[174,54],[270,54],[313,54],[346,99],[373,99]];
  const lower:Point[]=[[63,99],[96,99],[127,148],[311,148],[346,99],[373,99]];
  stream(c,upper,t/3.8,violet,still,3);stream(c,lower,t/3.8,mint,still,2);
  dot(c,54,99,22,'#705986');words(c,'x',54,98,32,ink,true);
  words(c,'生成偏移',168,31,16,violet);words(c,'组提示、编码',279,31,16,violet);
  words(c,'保留同一份图像特征',219,171,16,mint);
  box(c,351,81,72,37,'#36463f',mint+'99');words(c,'匹配',387,99,18,mint);
}
function cost(c:Pen,t:number,still:boolean) {
  const drift=t/2.85;
  const defs=[[111,'CoOp',violet],[315,'CoCoOp',mint]] as const;
  defs.forEach(([cx,name,color],side)=>{
    words(c,name,cx,26,25,color,true);
    for(let r=0;r<3;r++) for(let k=0;k<4;k++){
      const x=cx-62+k*32,y=53+r*24;
      if(!side && r>0){box(c,x,y,24,14,'#ffffff07',faint);continue;}
      box(c,x,y,24,14,side?'#52796f':'#836f98');
      const phase=still?.45:(drift+(side?(3-r)/3:0)+(4-k)*.038)%1;
      const wave=(1+Math.cos(phase*2*Math.PI))/2;
      box(c,x+2,y+2,20,10,side?'rgba(180,248,219,'+(wave*.79)+')':'rgba(228,199,255,'+(wave*.76)+')');
    }
    words(c,side?'3 × 4 = 12 条':'1 × 4 = 4 条',cx,150,20,ink);
    words(c,side?'每张图各有一排':'三张图复用第一排',cx,176,15,muted);
  });
  line(c,[[213,42],[213,167]],faint);
}
function evidence(c:Pen,t:number,still:boolean) {
  const x=(n:number)=>101+(n-60)*10.4;
  words(c,'11 个数据集平均准确率（%）',215,26,17,muted);
  for(const n of [60,70,80]) {line(c,[[x(n),51],[x(n),150]],faint);words(c,String(n),x(n),172,15,muted);}
  [[82.69,80.47],[63.22,71.69]].forEach(([a,b],i)=>{
    const y=79+i*55,col=i?mint:amber;
    words(c,i?'新类':'训练类',50,y,17,ink);
    stream(c,[[x(a),y],[x(b),y]],t/2.1,col,still,1);
    dot(c,x(a),y,5.8,ink);dot(c,x(a),y,3.9,'#34293c');dot(c,x(b),y,5.8,col);
    words(c,i?'+8.47':'−2.22',385,y,19,col);
  });
}
const drawings=[names,gradient,routes,cost,evidence];
export function drawLateFilm(c:Pen,w:number,h:number,index:number,time:number,still:boolean) {
  const scale=Math.min(w/430,h/196);
  c.save();c.translate((w-430*scale)/2,(h-196*scale)/2);c.scale(scale,scale);
  c.lineJoin='round';c.lineCap='round';
  drawings[index](c,time,still);
  c.restore();
}
