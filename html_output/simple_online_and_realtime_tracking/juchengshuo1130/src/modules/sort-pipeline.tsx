import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { DogShape } from './sort-cover';

const steps = [
  { name: '预测', desc: '先按匀速模型把每条已有轨迹推到当前帧：虚线框是这只狗「应该在的位置」。' },
  { name: '计算 IoU', desc: '把预测框和这一帧每个检测框两两求交并比 IoU，组成成本矩阵。这里 IoU = 0.72。' },
  { name: '匈牙利指派', desc: '在成本矩阵上求全局最优的一对一指派：每条轨迹最多一个框，每个框最多一条轨迹；低于门槛的配对作废。' },
  { name: '更新与管理', desc: '配上的轨迹用检测框做卡尔曼校正（紫色 ✓）；没等到框的轨迹删除；对不上任何轨迹的框新建一条试用轨迹。' },
];

export function SortPipeline() {
  const [step, setStep] = useState(0);
  // Dog runs to the right; detection is slightly ahead of the last known position.
  const dog = { x: 620, y: 235 };
  const lastBox = { x: 470, y: 235 };
  const pred = { x: 600, y: 235 };
  const det = { x: 620, y: 235 };
  const boxRect = (c: { x: number; y: number }) => ({ x: c.x - 62, y: c.y - 56, width: 124, height: 110 });
  const pb = boxRect(pred), db = boxRect(det), lb = boxRect(lastBox);
  const ix = Math.max(pb.x, db.x), iy = Math.max(pb.y, db.y);
  const iw = Math.min(pb.x + pb.width, db.x + db.width) - ix, ih = Math.min(pb.y + pb.height, db.y + db.height) - iy;
  return (
    <div className="sx-col">
      <svg viewBox="0 0 1440 400" className="sx-scene" role="img" aria-label="一只狗在公园草地上奔跑，演示一帧内的四步处理">
        <rect x="0" y="0" width="1440" height="400" fill="#f5f8f0" />
        <rect x="0" y="272" width="1440" height="128" fill="#b8c9a7" />
        <path d="M0 318 Q720 292 1440 330" stroke="#92400e" strokeWidth="6" opacity=".3" fill="none" />
        <g fill="#76906a"><circle cx="1290" cy="272" r="34" /><circle cx="1332" cy="260" r="44" /><circle cx="1376" cy="276" r="30" /></g>
        {/* fading trail of past positions */}
        {[0, 1, 2].map(i => (
          <circle key={i} cx={300 + i * 85} cy={235} r={7 - i} fill="#68778f" opacity={0.35 - i * 0.09} />
        ))}
        {/* last frame box */}
        <rect {...lb} fill="none" stroke="#68778f" strokeWidth="3" />
        <text x={lb.x} y={lb.y - 14} fontSize="24" fill="#68778f">上一帧的位置</text>
        {/* predicted box */}
        {step >= 0 && (
          <g>
            <rect {...pb} fill="none" stroke="#27446e" strokeWidth="3.5" strokeDasharray="10 8" />
            <text x={pb.x} y={pb.y - 14} fontSize="24" fontWeight="700" fill="#27446e">预测框</text>
            <line x1={lastBox.x + 40} y1={150} x2={pred.x - 10} y2={150} stroke="#27446e" strokeWidth="3.5" markerEnd="url(#arrB)" />
            <defs><marker id="arrB" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#27446e" /></marker></defs>
            <text x={(lastBox.x + pred.x) / 2 - 30} y={138} fontSize="24" fill="#27446e">速度 u̇</text>
          </g>
        )}
        {/* detection box + dog */}
        <rect {...db} fill="none" stroke="#228d5c" strokeWidth="4" />
        <text x={db.x + 6} y={db.y - 14} fontSize="24" fontWeight="700" fill="#228d5c">本帧检测框</text>
        <g transform={`translate(${dog.x} ${dog.y}) scale(.85)`}><DogShape /></g>
        {/* IoU shading */}
        {step >= 1 && iw > 0 && (
          <g>
            <rect x={ix} y={iy} width={iw} height={ih} fill="#f07e47" opacity=".38" />
            <rect x={ix + iw + 16} y={iy + 6} width="196" height="52" rx="10" fill="#21324a" />
            <text x={ix + iw + 114} y={iy + 41} textAnchor="middle" fontSize="27" fontWeight="700" fill="#fff">IoU = 0.72</text>
          </g>
        )}
        {/* assignment link */}
        {step >= 2 && (
          <g>
            <line x1={pred.x} y1={pred.y + 84} x2={det.x} y2={det.y + 84} stroke="#228d5c" strokeWidth="5" />
            <circle cx={(pred.x + det.x) / 2} cy={pred.y + 84} r="17" fill="#228d5c" />
            <text x={(pred.x + det.x) / 2} y={pred.y + 92} textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">1</text>
            <text x={pred.x - 62} y={pred.y + 128} fontSize="24" fill="#228d5c">一对一配对：轨迹 1 ← 这个检测框</text>
          </g>
        )}
        {/* update tick */}
        {step >= 3 && (
          <g>
            <circle cx={det.x + 78} cy={det.y - 62} r="19" fill="#7c3aed" />
            <path d={`M${det.x + 68} ${det.y - 62} l7 8 l14 -16`} stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <text x={det.x + 104} y={det.y - 54} fontSize="24" fontWeight="700" fill="#7c3aed">卡尔曼校正</text>
          </g>
        )}
      </svg>
      <div className="sx-rail">
        {steps.map((s, i) => (
          <button key={s.name} type="button" className={`sx-chip ${i === step ? 'is-on' : ''} ${i < step ? 'is-done' : ''}`} onClick={() => setStep(i)}>
            {i + 1} · {s.name}
          </button>
        ))}
      </div>
      <div className="sx-row sx-row-between">
        <p className="sx-feedback is-blue" aria-live="polite">{steps[step].desc}</p>
        <div className="sx-stepper">
          <button type="button" className="sx-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>← 上一步</button>
          <button type="button" className="sx-btn" disabled={step === 3} onClick={() => setStep(step + 1)}>下一步 →</button>
        </div>
      </div>
    </div>
  );
}

export default SortPipeline;
