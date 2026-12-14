import React, { useState } from 'react';
import type { WidgetProps } from './registry';

function regionFor(angle: number) {
  const inN = angle >= 15 && angle <= 65;
  const inM = angle >= 35 && angle <= 80;
  if (inN && inM) return { id: 'both', title: 'Nₜ ∩ Mₜ⊥', oldSafe: true, newFit: true,
    copy: '既承接当前接头的新受力，也不切断旧的残余木纹。' };
  if (inN) return { id: 'n-only', title: '只在 Nₜ', oldSafe: false, newFit: true,
    copy: '新接头配合得上，但木纹落进旧任务梯度空间，旧接头承压。' };
  if (inM) return { id: 'm-only', title: '只在 Mₜ⊥', oldSafe: true, newFit: false,
    copy: '旧接头安全，却缺少当前任务需要的新受力方向。' };
  return { id: 'neither', title: '两者之外', oldSafe: false, newFit: false,
    copy: '新接头受力不足，旧载荷路径也没有被保护。' };
}

export function InfloraIntersection(_props: WidgetProps) {
  const [angle, setAngle] = useState(48);
  const region = regionFor(angle);
  const radians = angle * Math.PI / 180;

  return <div className="inflora-scene inflora-intersection">
    <div className="inflora-main-visual">
      <svg viewBox="0 0 760 590" role="img" aria-label={`载荷指针 ${angle} 度，区位 ${region.title}`}>
        <rect x="26" y="500" width="708" height="54" rx="9" fill="#315264"/>
        <path d="M160 386 L360 270 H570 L390 440 Z" fill="#27446e" opacity=".18" stroke="#27446e" strokeWidth="5"/>
        <path d="M250 455 L415 235 H650 L490 455 Z" fill="#228d5c" opacity=".16" stroke="#228d5c" strokeWidth="5"/>
        <text x="300" y="448" fill="#27446e" fontSize="28" fontWeight="800">Nₜ</text>
        <text x="570" y="235" fill="#228d5c" fontSize="28" fontWeight="800">Mₜ⊥</text>
        <circle cx="445" cy="352" r="26" fill="#f5f8f0" stroke="#21324a" strokeWidth="5"/>
        <g transform={`rotate(${-angle} 445 352)`}>
          <path d="M445 352 L445 112" stroke={region.id === 'both' ? '#228d5c' : '#f07e47'} strokeWidth="12" strokeLinecap="round"/>
          <path d="M445 100 l-18 35 h36 Z" fill={region.id === 'both' ? '#228d5c' : '#f07e47'}/>
        </g>
        <path d="M390 382 A70 70 0 0 1 465 315" fill="none" stroke="#21324a" strokeWidth="4"/>
        <text x="450" y="398" fill="#21324a" fontSize="28" fontWeight="700">{angle}°</text>
      </svg>
    </div>
    <aside className="inflora-control-panel">
      <h2>新受力 × 旧安全</h2>
      <input aria-label="载荷指针角度" type="range" min="0" max="90" step="1" value={angle}
        onChange={(event) => setAngle(Number(event.target.value))}/>
      <div className="inflora-step-row">
        <button onClick={() => setAngle((value) => Math.max(0, value - 5))}>左转 5°</button>
        <button onClick={() => setAngle((value) => Math.min(90, value + 5))}>右转 5°</button>
        <button onClick={() => setAngle((value) => 90 - value)}>反向</button>
      </div>
      <div className="inflora-gauge-pair">
        <div className={region.oldSafe ? 'is-good' : 'is-danger'}>
          <span>旧接头</span><strong>{region.oldSafe ? '安全' : '开裂'}</strong>
        </div>
        <div className={region.newFit ? 'is-good' : 'is-danger'}>
          <span>新接头</span><strong>{region.newFit ? '贴合' : '悬空'}</strong>
        </div>
      </div>
      <div className={`inflora-feedback ${region.id === 'both' ? 'is-good' : 'is-warning'}`} aria-live="polite">
        <b>{region.title}</b><br/>{region.copy}
      </div>
      <p>Bₜ 的每一行都要同时落在 Nₜ 与旧任务梯度空间的正交残余里。</p>
    </aside>
  </div>;
}
