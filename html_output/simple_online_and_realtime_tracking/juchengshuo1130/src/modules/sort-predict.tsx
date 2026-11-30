import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { DogShape } from './sort-cover';

const START = { x: 150, y: 285 };

export function SortPredict() {
  const [velU, setVelU] = useState(45);
  const [velV, setVelV] = useState(0);
  const [frames, setFrames] = useState(1);
  const [turning, setTurning] = useState(false);

  // True displacements per step; step 3 turns sharply downward when `turning`.
  const disp = [1, 2, 3].map(k => {
    if (turning && k === 3) return { x: velU * 0.2, y: velV + 62 };
    return { x: velU, y: velV };
  });
  const actual: { x: number; y: number }[] = [{ ...START }];
  for (let k = 0; k < 3; k++) actual.push({ x: actual[k].x + disp[k].x, y: actual[k].y + disp[k].y });
  // Prediction for step k uses the velocity estimated from corrected states so far (= disp[k-2] for k>=2, initial velocity for k=1).
  const predFor = (k: number) => {
    if (k === 0) return actual[0];
    const v = k === 1 ? { x: velU, y: velV } : disp[k - 2];
    return { x: actual[k - 1].x + v.x, y: actual[k - 1].y + v.y };
  };
  const pred = predFor(frames);
  const act = actual[frames];
  const err = Math.round(Math.hypot(pred.x - act.x, pred.y - act.y));
  const box = (c: { x: number; y: number }, w = 118, h = 104) => ({ x: c.x - w / 2, y: c.y - h / 2, width: w, height: h });

  let feedback: { cls: string; text: string };
  if (frames === 0) feedback = { cls: 'is-blue', text: '这是当前帧已校正的状态。点「预测下一帧」，看虚线框按速度外推到哪里。' };
  else if (turning && frames === 3) feedback = { cls: 'is-bad', text: `转弯了！预测仍按旧速度外推，中心误差 ${err} 像素。论文 §3.4 直言匀速模型是「较差的预测器」——这也是轨迹丢失 1 帧就删的原因之一。` };
  else if (err <= 4) feedback = { cls: 'is-good', text: `预测框与真实位置几乎重合（误差 ${err} 像素）：匀速假设成立时，卡尔曼预测就是把状态按速度推进一步，再等检测框来校正。` };
  else feedback = { cls: 'is-blue', text: `当前预测误差 ${err} 像素。误差来自速度估计与真实运动的差距；每帧检测框都会把状态校正回来。` };

  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <svg viewBox="0 0 980 520" className="sx-scene" role="img" aria-label="小狗在草地上奔跑，蓝色虚线框是按匀速模型外推的预测位置">
          <rect x="0" y="0" width="980" height="520" fill="#f5f8f0" />
          <rect x="0" y="352" width="980" height="168" fill="#b8c9a7" />
          <path d="M0 402 Q490 378 980 420" stroke="#92400e" strokeWidth="6" opacity=".3" fill="none" />
          <g fill="#76906a"><circle cx="880" cy="352" r="36" /><circle cx="922" cy="340" r="46" /><circle cx="962" cy="356" r="30" /></g>
          {actual.slice(1, frames).map((pt, i) => (
            <circle key={i} cx={pt.x} cy={pt.y + 44} r="6" fill="#68778f" opacity=".45" />
          ))}
          {frames > 0 && (
            <g>
              <rect {...box(pred)} fill="none" stroke="#27446e" strokeWidth="3.5" strokeDasharray="10 8" />
              <text x={pred.x - 59} y={pred.y - 66} fontSize="24" fontWeight="700" fill="#27446e">预测框（第 {frames} 步）</text>
              <line x1={actual[frames - 1].x} y1={actual[frames - 1].y - 84} x2={pred.x} y2={pred.y - 84} stroke="#27446e" strokeWidth="3" strokeDasharray="6 6" />
            </g>
          )}
          <rect {...box(act)} fill="none" stroke="#228d5c" strokeWidth="4" />
          <g transform={`translate(${act.x} ${act.y}) scale(.82)`}><DogShape /></g>
          <text x={act.x - 59} y={act.y + 84} fontSize="24" fontWeight="700" fill="#228d5c">真实位置</text>
          {frames > 0 && (
            <g>
              <rect x="676" y="18" width="286" height="54" rx="10" fill="#21324a" />
              <text x="819" y="54" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">中心误差 {err} 像素</text>
            </g>
          )}
        </svg>
        <p className={`sx-feedback ${feedback.cls}`} aria-live="polite">{feedback.text}</p>
      </div>
      <aside className="sx-side sx-controls">
        <label className="sx-slider">
          <span>水平速度 u̇ <b>{velU} 像素/帧</b></span>
          <input type="range" min="0" max="80" step="5" value={velU} onChange={e => { setVelU(Number(e.target.value)); }} />
        </label>
        <label className="sx-slider">
          <span>竖直速度 v̇ <b>{velV} 像素/帧</b></span>
          <input type="range" min="-24" max="24" step="4" value={velV} onChange={e => setVelV(Number(e.target.value))} />
        </label>
        <div className="sx-row">
          <button type="button" className="sx-btn" disabled={frames === 0} onClick={() => setFrames(frames - 1)}>← 退一帧</button>
          <button type="button" className="sx-btn" disabled={frames === 3} onClick={() => setFrames(frames + 1)}>预测下一帧 →</button>
        </div>
        <button type="button" className={`sx-btn sx-toggle ${turning ? 'is-on' : ''}`} onClick={() => setTurning(!turning)} aria-pressed={turning}>
          小狗第 3 步突然转弯：{turning ? '开' : '关'}
        </button>
        <p className="sx-text">预测规则只有一条：新位置 = 当前位置 + 速度。卡尔曼滤波在此之上维护速度的最优估计，并在检测框到来时校正它。</p>
      </aside>
    </div>
  );
}

export default SortPredict;
