import React, { useEffect, useRef, useState } from 'react';
import { Widget, useMemoryState, colors } from './cocoop-kit';
import { LabSteps } from './LabSteps';
import { useMotionEnabled } from './cocoop-motion';
import { SampleIllustration } from './cocoop-sample-art';
import './cocoop-cosine.css';

const CANDIDATES = [
  { name: '鸟', word: 'bird', angle: 20, sampleAngle: 55, color: colors.blue },
  { name: '花', word: 'flower', angle: 140, sampleAngle: 125, color: colors.green },
  { name: '汽车', word: 'car', angle: 260, sampleAngle: 245, color: colors.red },
];
const TEMPERATURE = .5;
const boundaryTrials = [
  { title: '花图的方向是 125°', detail: '图像与花的文字方向相差 15°，与鸟相差 105°。接下来，把图像方向调到两条文字方向的正中间。', action: '把图像方向转到 80°' },
  { title: '80° 时，鸟和花并列', detail: '两边的夹角都是 60°，余弦都是 0.500。猜一猜，往鸟的方向再转 1° 会怎样？', action: '向鸟的方向转 1°' },
  { title: '79° 时，鸟成为第一名', detail: '与鸟相差 59°，与花相差 61°。两条文字方向都固定，只转动图像方向，就能改变排名。' },
];
const radians = (v:number) => v * Math.PI / 180;
const normalize = (v:number) => (v % 360 + 360) % 360;
const gap = (a:number,b:number) => Math.abs(normalize(a-b+180)-180);
const CENTER = { x: 170, y: 166 };
const point = (angle:number,r=110) => ({x:CENTER.x+r*Math.cos(radians(angle)),y:CENTER.y-r*Math.sin(radians(angle))});
function percentages(weights:number[]) {
  const total=weights.reduce((s,v)=>s+v),raw=weights.map(v=>v/total*1000),units=raw.map(Math.floor);
  const order=raw.map((v,i)=>({i,remainder:v-units[i]})).sort((a,b)=>b.remainder-a.remainder);
  for(let i=0,spare=1000-units.reduce((s,v)=>s+v);i<spare;i++)units[order[i].i]++;
  return units.map(v=>(v/10).toFixed(1));
}
function DirectionMark({angle,color}:{angle:number;color:string}) {
  return <svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="none" stroke="currentColor" opacity=".15"/><g className="cc-direction-vector" transform={`rotate(${-angle} 25 25)`}><path d="M25 25L43 25" stroke={color} strokeWidth="2.5" strokeLinecap="round"/><circle cx="43" cy="25" r="3.3" fill={color}/></g><circle cx="25" cy="25" r="2" fill={color}/></svg>;
}
export function CoCoOpCosine() {
  const [savedAngle,saveAngle]=useMemoryState('cc-comparison-angle-v5',125);
  const [sample,setSample]=useMemoryState<number|null>('cc-comparison-sample-v5',1);
  // Only the learner's chosen direction survives navigation. Animation frames are local.
  const [angle,setAngle]=useState(() => sample === null ? savedAngle : CANDIDATES[sample].sampleAngle);
  const [focused,setFocused]=useMemoryState('cc-comparison-focus-v5',sample ?? 1);
  const [revision,setRevision]=useState(0);
  const [found,setFound]=useMemoryState('cc-boundary-found-v5',false);
  const [revealed,setRevealed]=useMemoryState('cc-boundary-revealed-v5',false);
  const [showNumbers,setShowNumbers]=useState(false);
  const [projection, setProjection] = useState(true);
  const motion=useMotionEnabled(),raf=useRef(0),angleRef=useRef(angle);
  const pointerId = useRef<number | null>(null);
  angleRef.current=angle;
  useEffect(()=>()=>cancelAnimationFrame(raf.current),[]);
  useEffect(()=>{
    if(!motion){
      cancelAnimationFrame(raf.current);
      // Reduced motion resolves a picture transition to its declared feature,
      // rather than leaving a selected photo paired with an intermediate angle.
      if(sample!==null)setAngle(CANDIDATES[sample].sampleAngle);
    }
  },[motion,sample]);
  const scores=CANDIDATES.map(c=>Math.cos(radians(angle-c.angle))),maximum=Math.max(...scores);
  const winners=scores.map((v,i)=>Math.abs(v-maximum)<1e-6?i:-1).filter(i=>i>=0),tied=winners.length>1;
  const winnerText=winners.map(i=>CANDIDATES[i].name).join('与');
  const weights=scores.map(v=>Math.exp(v/TEMPERATURE)),probability=percentages(weights);
  const atBoundary=tied&&winners.includes(0)&&winners.includes(1);
  const inspect=CANDIDATES[focused],delta=normalize(angle-inspect.angle+180)-180;
  const arcStart=point(inspect.angle,47),arcEnd=point(inspect.angle+delta,47);
  const imageTip = point(angle);
  const axisStart = point(inspect.angle, -110);
  const axisEnd = point(inspect.angle);
  const foot = point(inspect.angle, scores[focused] * 110);
  const setDirection=(value:number)=>{
    cancelAnimationFrame(raf.current);const next=normalize(Math.round(value));setAngle(next);saveAngle(next);setSample(null);
    if(next===80)setFound(true);
  };
  const chooseSample=(index:number)=>{
    cancelAnimationFrame(raf.current);setSample(index);setFocused(index);setRevision(v=>v+1);
    const from=angleRef.current,target=CANDIDATES[index].sampleAngle,diff=normalize(target-from+180)-180;
    saveAngle(target);
    if(!motion){setAngle(target);return;}
    const start=performance.now();
    const tick=(now:number)=>{const progress=Math.min(1,(now-start)/650),eased=1-Math.pow(1-progress,3);setAngle(normalize(from+diff*eased));if(progress<1)raf.current=requestAnimationFrame(tick);};
    raf.current=requestAnimationFrame(tick);
  };
  const movePointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const screenMatrix = event.currentTarget.getScreenCTM();
    if (!screenMatrix) return;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(screenMatrix.inverse());
    const x = local.x - CENTER.x, y = CENTER.y - local.y;
    if (Math.hypot(x, y) > 8) setDirection(Math.atan2(y, x) * 180 / Math.PI);
  };
  const startDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    pointerId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    movePointer(event);
  };
  const releaseDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };
  const adjustFromKeyboard = (event: React.KeyboardEvent<SVGSVGElement>) => {
    const directions: Record<string, number> = {
      ArrowLeft: angle - 1, ArrowDown: angle - 1, ArrowRight: angle + 1, ArrowUp: angle + 1,
      Home: 0, End: 359,
    };
    const next = directions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setDirection(next);
  };
  const reveal=()=>{setRevealed(true);setDirection(80);};
  const trial = sample === 1 ? 0 : sample === null && angle === 80 ? 1 : sample === null && angle === 79 ? 2 : -1;
  const compareBoundary = (next: number) => {
    setProjection(true);
    if (next === 0) {
      chooseSample(1);
      return;
    }
    setFocused(0);
    setRevealed(true);
    setFound(true);
    setDirection(next === 1 ? 80 : 79);
  };
  return <Widget><div className="cc-cosine cc-comparison-v5" data-manual={sample===null}>
    <LabSteps label="转过鸟和花的分界线" steps={boundaryTrials} index={trial} onChange={compareBoundary}/>
    <p className="cc-cosine-primer">图中的方向代表特征。CLIP 用图像编码器 <i>f</i> 读图，用文本编码器 <i>g</i> 读提示，预训练让相关图文的方向更接近。</p>
    <div className="cc-sample-controls"><span className="cc-picker-label">① 换图，看特征怎样变<small>三条文字提示始终固定</small></span><div className="cc-sample-options">{CANDIDATES.map((c,i)=><button type="button" key={c.word} aria-label={c.name+'的图像'} aria-pressed={sample===i} onClick={()=>chooseSample(i)}><span className="cc-sample-thumb" aria-hidden="true"><SampleIllustration sample={i}/></span><span>{c.name}<small>{sample===i?'正在比较':'点击换图'}</small></span><i aria-hidden="true">{sample===i?'✓':'↗'}</i></button>)}</div></div>
    <div className="cc-comparison-stage">
      <section className="cc-input-column"><div className="cc-section-label">图像 → 图像特征</div><div className="cc-photo-card" key={`${sample}-${revision}`}>{sample===null?<div className="cc-abstract-feature"><DirectionMark angle={angle} color={colors.orange}/><strong>手动特征实验</strong><span>此时不对应具体照片</span></div>:<><SampleIllustration sample={sample}/><span className="cc-photo-caption">{CANDIDATES[sample].name}的图像</span></>}</div><div className="cc-input-route" key={revision}><span>{sample===null?'直接设定方向':'冻结的图像编码器 f'}</span><i aria-hidden="true"/><strong>图像特征 x <b>{Math.round(angle)}°</b></strong></div><p className="cc-input-note">{sample===null?'你转动的是抽象特征，不是照片，也没有训练模型。':'换图触发一次示意过渡；中间方向不是模型推理轨迹。'}</p></section>
      <section className="cc-dial-column">
        <div className="cc-section-label">② 拖动橙点，比较方向</div>
        <figure className="cc-vector-wrap">
          <svg className="cc-comparison-dial" viewBox="0 0 340 330" role="slider" tabIndex={0}
            aria-label="二维向量盘，方向键每次转动一度" aria-valuemin={0} aria-valuemax={359}
            aria-valuenow={normalize(Math.round(angle))} aria-valuetext={normalize(Math.round(angle)) + '度'}
            onPointerDown={startDrag}
            onPointerMove={event => { if (pointerId.current === event.pointerId) movePointer(event); }}
            onPointerUp={releaseDrag} onPointerCancel={releaseDrag} onLostPointerCapture={releaseDrag}
            onKeyDown={adjustFromKeyboard}>
            <circle cx="170" cy="166" r="130" className="cc-outer-orbit"/>
            {(found || revealed) && CANDIDATES.map((candidate, i) => {
              const start = point(candidate.angle - 59, 130), end = point(candidate.angle + 59, 130);
              return <path key={candidate.word} className="cc-region-arc" data-leading={winners.includes(i)}
                aria-hidden="true" d={`M${start.x} ${start.y} A130 130 0 0 0 ${end.x} ${end.y}`} stroke={candidate.color}/>;
            })}
            <circle cx="170" cy="166" r="110" className="cc-inner-orbit"/>
            <path className="cc-dial-axis" d="M60 166h220 M170 56v220"/>
            {Array.from({length:36}, (_, i) => {
              const major = i % 3 === 0;
              const a = point(i * 10, 126), b = point(i * 10, major ? 119 : 123);
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="cc-dial-tick" data-major={major}/>;
            })}
            {(found || revealed) && <line x1="170" y1="166" x2={point(80,126).x} y2={point(80,126).y} className="cc-boundary-line"/>}
            <path className="cc-angle-wedge"
              d={`M170 166 L${arcStart.x} ${arcStart.y} A47 47 0 0 ${delta > 0 ? 0 : 1} ${arcEnd.x} ${arcEnd.y} Z`} fill={inspect.color}/>
            <path className="cc-measured-arc"
              d={`M${arcStart.x} ${arcStart.y} A47 47 0 0 ${delta > 0 ? 0 : 1} ${arcEnd.x} ${arcEnd.y}`} stroke={inspect.color}/>
            {projection && <g className="cc-projection" key={inspect.word} data-candidate={inspect.word} aria-hidden="true">
              <line className="cc-projection-axis" x1={axisStart.x} y1={axisStart.y} x2={axisEnd.x} y2={axisEnd.y}/>
              <line className="cc-projection-length" x1={CENTER.x} y1={CENTER.y} x2={foot.x} y2={foot.y}/>
              <line className="cc-projection-drop" x1={imageTip.x} y1={imageTip.y} x2={foot.x} y2={foot.y}/>
              {motion && <circle r="2.8" fill="#a86539" pointerEvents="none">
                <animateMotion dur="1.7s" repeatCount="indefinite" path={`M${imageTip.x} ${imageTip.y} L${foot.x} ${foot.y}`}/>
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.84;1" dur="1.7s" repeatCount="indefinite"/>
              </circle>}
            </g>}
            {CANDIDATES.map((candidate, index) => {
              const end = point(candidate.angle), label = point(candidate.angle, 147);
              return <g key={candidate.word} className="cc-fixed-direction" color={candidate.color}
                data-focused={focused === index} data-leading={winners.includes(index)}>
                <line x1="170" y1="166" x2={end.x} y2={end.y} stroke="currentColor"/>
                <rect className="cc-text-anchor" x={end.x - 4} y={end.y - 4} width="8" height="8"
                  transform={`rotate(45 ${end.x} ${end.y})`} fill="currentColor"/>
                <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central" fill="currentColor">{candidate.name}</text>
              </g>;
            })}
            <g className="cc-moving-direction" transform={`rotate(${-angle} 170 166)`}>
              <line x1="170" y1="166" x2="280" y2="166"/>
              <circle className="cc-drag-halo" cx="280" cy="166" r="15"/>
              <circle className="cc-drag-point" cx="280" cy="166" r="7.5"/>
            </g>
            <circle cx="170" cy="166" r="4" fill="#74667a" stroke="#fff" strokeWidth="1.5"/>
            {projection && <circle className="cc-projection-foot" cx={foot.x} cy={foot.y} r="4.5" aria-hidden="true"/>}
          </svg>
          <figcaption>
            <div className="cc-dial-key">
              <span><i className="cc-image-key" aria-hidden="true"/>图像方向</span>
              <span><i className="cc-text-key" aria-hidden="true"/>固定文本方向</span>
            </div>
            <dl className="cc-angle-readout">
              <div><dt>与{inspect.name}的夹角</dt><dd>{gap(angle, inspect.angle).toFixed(0)}°</dd></div>
              <div><dt>余弦相似度</dt><dd>{Math.abs(scores[focused]) < 1e-6 ? '0.000' : scores[focused].toFixed(3)}</dd></div>
            </dl>
            <div className="cc-projection-control">
              <button type="button" className="cc-projection-switch" aria-pressed={projection} onClick={() => setProjection(!projection)}>
                <span aria-hidden="true" className="cc-switch-track"><i /></span>显示余弦投影
              </button>
              {projection && <p>橙点沿虚线垂直落在“{inspect.name}”轴上。{Math.abs(scores[focused]) < 1e-6 ? '落点在圆心，余弦为零。' : scores[focused] > 0 ? '落点与文本箭头同向，紫线的长度对应正分。' : '落点与文本箭头反向，紫线的长度对应负分的绝对值。'}</p>}
            </div>
          </figcaption>
        </figure>
        <div className="cc-angle-controls">
          <label htmlFor="cosine-angle-v3">精细调整图像方向 <output>{normalize(Math.round(angle))}°</output></label>
          <input id="cosine-angle-v3" aria-label="转动图像向量" type="range" min="0" max="359" step="1"
            value={normalize(Math.round(angle))} onChange={event => setDirection(+event.target.value)}/>
        </div>
      </section>
      <section className="cc-text-column"><div className="cc-section-label">③ 点一句提示，查看它的夹角</div><div className="cc-prompt-list">{CANDIDATES.map((c,i)=><button type="button" className="cc-prompt-card" key={c.word} aria-label={'查看与'+c.name+'的夹角'} aria-pressed={focused===i} data-leading={winners.includes(i)} data-focused={focused===i} onClick={()=>setFocused(i)} onFocus={()=>setFocused(i)} style={{'--cc-candidate':c.color} as React.CSSProperties}><span className="cc-prompt-top"><span className="cc-prompt-copy"><span>a photo of a <b>{c.word}</b></span><small>{c.name}<em>{winners.includes(i)?tied?'并列最接近':'当前最接近':'固定文本特征'}</em></small></span><span className="cc-text-feature"><DirectionMark angle={c.angle} color={c.color}/></span></span><span className="cc-score-row"><span className="cc-signed-track"><i style={{left:scores[i]>=0?'50%':(50+scores[i]*50)+'%',width:Math.abs(scores[i])*50+'%'}}/><b/></span><output>{Math.abs(scores[i])<1e-6?'0.000':scores[i].toFixed(3)}</output></span></button>)}</div><div className="cc-axis-key"><span>−1</span><span>0</span><span>+1 余弦</span></div><p className="cc-text-primer">整句话经文本编码器 g 得到一个方向。点卡片只切换讲解对象，不改变比较结果。</p></section>
    </div>
    <div className="cc-pairing-result" role="status" aria-live="polite"><span className="cc-result-icon" aria-hidden="true">{tied?'＝':'✓'}</span><div><strong>当前最接近：{winnerText}{tied?'（并列）':''}</strong><p>{atBoundary?'鸟和花与图像特征都相差 60°，余弦同为 0.500。轻轻转过这个位置，第一名就会切换。':tied?'两条文字方向与图像特征同样接近，此刻没有唯一的第一名。':`与${winnerText}相差 ${gap(angle,CANDIDATES[winners[0]].angle).toFixed(0)}°，比其他候选更接近。分类比较谁最相似，不要求方向完全重合。`}</p></div></div>
    <div className="cc-boundary-lab" data-found={found}>
      <span className="cc-goal-mark" aria-hidden="true">{found?'✓':'◎'}</span>
      <div><strong>{found?'已找到交界。再转 1°，谁会领先？':'小挑战：让鸟和花同样接近'}</strong>
        <p>{found?'点三个相邻方向作对照。盘上外圈的每段颜色对应这一段里最接近的文本。':'拖动橙点，或用滑块微调，试着让两张卡片同时成为第一名。'}</p></div>
      {!found && <button type="button" className="co-action-primary" data-guide onClick={reveal}>显示交界位置</button>}
      {found && <div className="cc-boundary-lens">
        <div className="cc-boundary-steps" role="group" aria-label="对照交界两侧的方向">
          {[79,80,81].map(target => <button type="button" key={target} data-angle={target}
            aria-label={target === 80 ? '回到交界 80°' : '比较 ' + target + '°'}
            aria-pressed={angle === target} onClick={() => setDirection(target)}>
            <b>{target}°</b><span>{target === 80 ? '交界' : target < 80 ? '偏向鸟' : '偏向花'}</span>
          </button>)}
        </div>
        <div className="cc-boundary-evidence">
          <div><span>鸟</span><b>{scores[0].toFixed(3)}</b></div><i aria-label="与花相比">{Math.abs(scores[0]-scores[1]) < 1e-6 ? '=' : scores[0] > scores[1] ? '>' : '<'}</i><div><span>花</span><b>{scores[1].toFixed(3)}</b></div>
          <small>当前余弦相似度</small>
        </div>
      </div>}
    </div>
    <div className="cc-cosine-foot"><button type="button" aria-expanded={showNumbers} aria-controls="cc-numeric-comparison" onClick={()=>setShowNumbers(v=>!v)}>{showNumbers?'收起完整数值':'查看完整数值与概率'}</button><button type="button" onClick={()=>chooseSample(1)}>恢复花图的示意特征</button></div>
    {showNumbers&&<div className="cc-numeric-comparison" id="cc-numeric-comparison"><table className="cc-score-table"><caption>τ = 0.5；舍入后的三个概率合计 100.0%。</caption><thead><tr><th scope="col">候选</th><th scope="col">余弦</th><th scope="col">概率</th></tr></thead><tbody>{CANDIDATES.map((c,i)=><tr key={c.word} data-leading={winners.includes(i)}><th scope="row">{c.name}</th><td>{Math.abs(scores[i])<1e-6?'0.000':scores[i].toFixed(3)}</td><td>{probability[i]}%</td></tr>)}</tbody></table><p>余弦范围是 −1 到 1；经 softmax 才得到概率。除以同一个正温度、取指数并归一化，不改变排序。这里的概率是候选间的比较，不是测试集准确率。</p></div>}
    <p className="cc-model-note">图片、二维方向和分数均为教学构造，非真实 CLIP 推理或论文精度。真实特征维度更高；模型比较完整提示，不能仅按词语是否相同判断。机制依据：论文 p.4 §3.1 式 (1)。</p>
  </div></Widget>;
}
