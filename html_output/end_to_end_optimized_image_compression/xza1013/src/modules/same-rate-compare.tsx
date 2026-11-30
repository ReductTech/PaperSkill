import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';
const W = 1080, H = 280;
export const SameRateCompare: React.FC<WidgetProps> = ({ chapterId, moduleId }) => {
  const ref = useRef<HTMLCanvasElement>(null); const [started, setStarted] = useState(false); const [phase, setPhase] = useState(0);
  useEffect(() => { const c = ref.current; if (!c) return; setupCanvas(c, W, H); c.classList.add('is-ready'); let raf = 0; const tick = () => { setPhase(p => { const next = started ? Math.min(1, p + .035) : 0; if (started && next < 1) raf = requestAnimationFrame(tick); return next; }); }; if (started) raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [started]);
  useEffect(() => { const c = ref.current; if (!c) return; const ctx = setupCanvas(c, W, H); ctx.clearRect(0,0,W,H); ctx.fillStyle='#f5f8f0';ctx.fillRect(0,0,W,H); drawPanel(ctx,38,'固定变换',false,started?phase:0); drawPanel(ctx,556,'学习变换',true,started?phase:0); c.classList.add('is-ready'); }, [started, phase]);
  return <div><canvas id={`cv-${chapterId}-${moduleId}`} ref={ref} width={W} height={H}/><div className="ctrl"><button className="chip" onClick={() => {setPhase(0);setStarted(true)}}>{started ? '重新开始' : '开始对照'}</button></div><div className="feedback">{!started ? '按下开始，让两个面板从同一时刻演示。' : '左侧示意固定基函数伪影，右侧示意学习变换保留更平滑轮廓。'}</div></div>;
};
function drawPanel(ctx: CanvasRenderingContext2D, x: number, title: string, good: boolean, p: number) { ctx.fillStyle='#fff';ctx.strokeStyle=good?'#228d5c':'#c43f52';ctx.lineWidth=3;ctx.fillRect(x,35,486,205);ctx.strokeRect(x,35,486,205);ctx.fillStyle='#21324a';ctx.font='22px sans-serif';ctx.fillText(title,x+18,65);ctx.fillStyle='#b8c9a7';ctx.fillRect(x+28,82,420,125);ctx.strokeStyle='#76906a';ctx.lineWidth=4;ctx.strokeRect(x+48,98,380,92);const wobble=good?0:Math.sin(p*8)*12;ctx.strokeStyle=good?'#228d5c':'#c43f52';ctx.beginPath();ctx.moveTo(x+65,155);ctx.quadraticCurveTo(x+160,115+wobble,x+245,155);ctx.quadraticCurveTo(x+330,195-wobble,x+405,145);ctx.stroke();if(p>0){ctx.fillStyle=good?'#27446e':'#c43f52';for(let i=0;i<(good?5:10);i++)ctx.fillRect(x+75+i*32,120+(i%2)*28+(good?0:Math.sin(p*10+i)*5),12,12);}}
export default SameRateCompare;
