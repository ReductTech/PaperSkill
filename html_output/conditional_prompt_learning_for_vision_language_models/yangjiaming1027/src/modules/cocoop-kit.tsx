import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Dispatch, type SetStateAction } from 'react';
import { setupCanvas, observeCanvas } from '../lib/canvasKit';
import { useMotionEnabled } from './cocoop-motion';

export const colors = { ink:'#263b4d', muted:'#667782', blue:'#386788', green:'#25877c', orange:'#c58b36', red:'#c26767', paper:'#fffdf8', line:'#dce3df' };
export function rounded(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,stroke?:string){c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.min(12,h/3));c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
export function line(c:CanvasRenderingContext2D,x1:number,y1:number,x2:number,y2:number,color:string,width=2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
export function dot(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
export function drawSample(c:CanvasRenderingContext2D,x:number,y:number,size:number,kind:'bird'|'flower'|'car'){
 c.save();c.translate(x,y);c.scale(size/100,size/100);
 if(kind==='bird'){c.fillStyle=colors.blue;c.beginPath();c.ellipse(0,5,30,21,-.2,0,Math.PI*2);c.fill();dot(c,24,-14,17,colors.blue);c.fillStyle=colors.orange;c.beginPath();c.moveTo(38,-14);c.lineTo(55,-9);c.lineTo(38,-4);c.fill();dot(c,29,-19,3,colors.paper);c.fillStyle='#aac3cd';c.beginPath();c.ellipse(-4,4,17,10,-.4,0,Math.PI*2);c.fill();line(c,-9,25,-13,40,colors.orange,3);line(c,8,25,9,40,colors.orange,3);}
 else if(kind==='flower'){line(c,0,0,0,44,colors.green,4);c.fillStyle='#81ab91';c.beginPath();c.ellipse(13,22,15,7,-.5,0,Math.PI*2);c.fill();for(let i=0;i<6;i++){const a=i*Math.PI/3;dot(c,Math.cos(a)*20,Math.sin(a)*20-9,14,'#d5a382');}dot(c,0,-9,13,colors.orange);}
 else{rounded(c,-44,-4,88,29,colors.blue);c.fillStyle='#90b6c3';c.beginPath();c.moveTo(-26,-4);c.lineTo(-14,-26);c.lineTo(20,-26);c.lineTo(34,-4);c.fill();dot(c,-26,25,10,colors.ink);dot(c,27,25,10,colors.ink);dot(c,-26,25,4,colors.paper);dot(c,27,25,4,colors.paper);}
 c.restore();
}
const memory=new Map<string,unknown>();
export function useMemoryState<T>(key:string,initial:T):[T,Dispatch<SetStateAction<T>>]{const [value,setValue]=useState<T>(()=>memory.has(key)?memory.get(key) as T:initial);const set:Dispatch<SetStateAction<T>>=next=>setValue(prev=>{const v=typeof next==='function'?(next as (p:T)=>T)(prev):next;memory.set(key,v);return v;});return [value,set];}
export type SceneFrame = { time: number; values: number[]; progress: number; moving: boolean };
export function Stage({ draw, label, height = 280, animate = false, paused = false, values = [], enterFrom, duration = 850 }: {
 draw: (c: CanvasRenderingContext2D, w: number, h: number, frame: SceneFrame) => void;
 label: string; height?: number; animate?: boolean; paused?: boolean; values?: number[]; enterFrom?: number[]; duration?: number;
}) {
 const motion = useMotionEnabled();
 const ref = useRef<HTMLCanvasElement>(null), drawing = useRef(draw); drawing.current = draw;
 const target = useRef(values); target.current = values;
 const tween = useRef({ from: enterFrom ?? values, current: enterFrom ?? values, target: values, elapsed: enterFrom ? 0 : duration, settled: !enterFrom });
 const invalidate = useRef<() => void>(() => {}), elapsed = useRef(0);
 const valueKey = values.join('|');
 useEffect(() => {
  const canvas = ref.current; if (!canvas) return;
  const holder = canvas.parentElement!;
  let raf = 0, visible = false, lastTime = 0, ctx: CanvasRenderingContext2D;
  let width = Math.max(1, Math.floor(holder.clientWidth));
  const paint = (now: number) => {
   const w = width, dpr = window.devicePixelRatio || 1;
   if (!ctx || canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(height * dpr)) ctx = setupCanvas(canvas, w, height);
   ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, height);
   const state = tween.current;
   // Advance only while visible and running. Returning to a finished scene must
   // not replay its transition, and pausing must retain the exact playhead.
   const delta = motion && !paused && visible && lastTime ? Math.max(0, Math.min(64, now - lastTime)) : 0;
   state.elapsed += delta;
   const progress = state.settled || !motion || duration <= 0 ? 1 : Math.min(1, state.elapsed / duration);
   state.settled = progress === 1;
   const eased = 1 - Math.pow(1 - progress, 3);
   state.current = state.target.map((n, i) => (state.from[i] ?? n) + (n - (state.from[i] ?? n)) * eased);
   elapsed.current += delta / 1000;
   lastTime = now;
   ctx.save(); drawing.current(ctx, w, height, { time: elapsed.current, values: state.current, progress, moving: motion && !paused }); ctx.restore();
   canvas.classList.add('is-ready');
   return progress < 1;
  };
  const tick = (now: number) => { const pending = paint(now); if (visible && motion && !paused && (animate || pending)) raf = requestAnimationFrame(tick); };
  const refresh = () => { cancelAnimationFrame(raf); tick(performance.now()); };
  const start = () => {
   if (document.hidden) return;
   visible = true; lastTime = 0;
   refresh();
  };
  const stop = () => { visible = false; lastTime = 0; cancelAnimationFrame(raf); };
  const visibility = () => { if (document.hidden) stop(); else if (canvas.getBoundingClientRect().bottom > 0 && canvas.getBoundingClientRect().top < innerHeight) start(); };
  invalidate.current = refresh;
  // Measure on resize, not on every animation frame. Drawing needs no layout read.
  const resize = new ResizeObserver(() => { width = Math.max(1, Math.floor(holder.clientWidth)); refresh(); }); resize.observe(holder);
  const disconnect = observeCanvas(canvas, start, stop);
  document.addEventListener('visibilitychange', visibility); refresh();
  return () => { stop(); resize.disconnect(); disconnect(); document.removeEventListener('visibilitychange', visibility); invalidate.current = () => {}; };
 }, [height, animate, paused, motion, duration]);
 useEffect(() => {
  const state = tween.current;
  state.from = [...state.current]; state.target = [...target.current];
  state.settled = state.target.every((value, index) => value === state.from[index]);
  state.elapsed = state.settled ? duration : 0;
  if (!motion) state.current = [...target.current];
  invalidate.current();
 }, [valueKey, motion, duration]);
 useEffect(() => { invalidate.current(); }, [draw]);
 return <div className="co-stage" style={{ width: '100%', minWidth: 0 }}><canvas ref={ref} role="img" aria-label={label} style={{ width: '100%', height }} /></div>;
}

/** A quiet direction line and one travelling highlight show the current dependency. */
export function flowLine(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, time: number, color = colors.green, active = true) {
 c.save();
 line(c, x1, y1, x2, y2, active ? color : colors.line, active ? 1.6 : 1.3);
 const distance = Math.hypot(x2-x1,y2-y1);
 if (active && distance > 8) {
  const progress = (time * .52) % 1, px = x1+(x2-x1)*progress, py = y1+(y2-y1)*progress;
  c.globalAlpha=.14; dot(c,px,py,5.5,color);c.globalAlpha=1;dot(c,px,py,2.6,color);
 }
 const a = Math.atan2(y2-y1,x2-x1);
 line(c,x2,y2,x2-6*Math.cos(a-.5),y2-6*Math.sin(a-.5),active?color:colors.line,1.5);
 line(c,x2,y2,x2-6*Math.cos(a+.5),y2-6*Math.sin(a+.5),active?color:colors.line,1.5); c.restore();
}
const scopedCSS=`.co-widget{min-width:0;color:#263b4d}.co-widget *{box-sizing:border-box}.co-widget p{margin:8px 0}.co-widget button{border:1px solid #cfdbd8;background:#fffdf8;color:#263b4d;padding:9px 14px;border-radius:10px;line-height:1.4;min-height:42px;white-space:normal}.co-widget button:hover{border-color:#25877c;background:#f0f6f2}.co-widget button:disabled{cursor:default;opacity:.5}.co-widget button[aria-pressed=true]{background:#e4f1ec;border-color:#25877c;color:#176358;box-shadow:inset 0 0 0 1px #25877c}.co-widget input[type=range]{accent-color:#25877c;max-width:100%;min-height:30px}.co-widget select{max-width:100%;padding:8px 12px;border:1px solid #cfdbd8;border-radius:8px;background:white;color:#263b4d}.co-widget label{font-weight:600}.co-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:10px 0}.co-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin:12px 0}.co-card{padding:16px;border:1px solid #dce3df;border-radius:13px;background:#fffefa;min-width:0}.co-muted{color:#667782;font-size:13px;line-height:1.65}.co-tag{display:inline-block;background:#edf2ef;border-radius:6px;padding:3px 8px;font-size:12px;margin:3px}.co-scroll{max-width:100%;overflow-x:auto}.co-table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.co-table th,.co-table td{text-align:left;padding:10px 12px;border-bottom:1px solid #dce3df;vertical-align:top}.co-table th{background:#edf2ef;white-space:nowrap}.co-stats{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0}.co-stats>*{flex:1;min-width:100px}.co-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:#667782;margin:8px 0}.co-feedback{border:1px solid #d7e4e0;background:#eff6f2;border-left:4px solid #25877c;padding:13px 16px;border-radius:10px;margin-top:14px;font-size:14px;line-height:1.8}.co-feedback[data-tone=warn]{background:#fff7e9;border-color:#ebd4ac;border-left-color:#c58b36}.co-feedback[data-tone=neutral]{background:#f0f4f7;border-color:#d9e3e9;border-left-color:#386788}.co-choice{border:0;padding:0;margin:12px 0;min-width:0}.co-choice legend{font-size:13px;font-weight:700;color:#667782;margin-bottom:8px}.co-choice .co-row{margin:0}.co-widget code{white-space:normal;overflow-wrap:anywhere;background:#edf2ef;padding:2px 5px;border-radius:4px}.co-widget .co-big{font-size:30px;font-weight:750;line-height:1.3;color:#25877c;font-variant-numeric:tabular-nums}.co-widget .co-source{font-size:12px;color:#667782;margin-top:12px}.co-hero{padding:10px 12px 0}.co-hero .co-feedback{font-size:13px}.co-hero .co-choice button{padding:6px 10px;min-height:36px}@media(max-width:600px){.co-table th,.co-table td{padding:8px 7px;font-size:12px}.co-widget button{padding:9px 11px}.co-card{padding:12px}.co-widget .co-big{font-size:25px}}@media(prefers-reduced-motion:reduce){.co-widget *{transition:none!important;animation:none!important}}`;
export function Widget({children}:{children:ReactNode}){return <div className="co-widget" onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))e.stopPropagation();}}><style>{scopedCSS}</style>{children}</div>;}
export function Choice({label,value,options,onChange,guide,hint}:{label:string;value:string;options:{value:string;label:string}[];onChange:(v:string)=>void;guide?:boolean;hint?:string}){
 const guided = guide ?? !value;
 return <fieldset className="co-choice" data-guide={guided}>
  <legend>{label}<span className="co-interact-tag" aria-hidden="true">点击选择</span></legend>
  {(guided || hint) && <p className="co-choice-instruction"><span aria-hidden="true">↳</span>{hint || (value ? '点击另一项，观察结果怎样变化' : '从下面选一个答案，再继续验证')}</p>}
  <div className="co-row">{options.map(o=><button key={o.value} type="button" aria-pressed={value===o.value} onClick={()=>onChange(o.value)}><span className="co-choice-check" aria-hidden="true">✓</span>{o.label}</button>)}</div>
 </fieldset>;
}
export function Feedback({children,tone='good'}:{children:ReactNode;tone?:'good'|'neutral'|'warn'}){
 return <div className="co-feedback" data-tone={tone} role="status" aria-live="polite">{children}</div>;
}

// A single controlled sample makes the two hero panels a fair comparison.
let heroSample = 'bird';
const heroListeners = new Set<() => void>();
export function useHeroSample(): [string, (sample: string) => void] {
 const value = useSyncExternalStore(callback => { heroListeners.add(callback); return () => { heroListeners.delete(callback); }; }, () => heroSample);
 return [value, sample => { heroSample = sample; heroListeners.forEach(callback => callback()); }];
}
