import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

export function LossConflictScene() {
  const [lambda, setLambda] = useState(0.6);

  // Synthetic causal model grounded in Figure 3(c)-(d) and Figure 4(c)-(d)
  const clipAngleDeg = -35; // desired new-task gradient direction
  const regAngleDeg = 148; // pulling back toward frozen z^{t-1}
  const rad = (d: number) => (d * Math.PI) / 180;

  const netRegX = Math.cos(rad(clipAngleDeg)) + lambda * 1.15 * Math.cos(rad(regAngleDeg));
  const netRegY = Math.sin(rad(clipAngleDeg)) + lambda * 1.15 * Math.sin(rad(regAngleDeg));
  const netRegMag = Math.hypot(netRegX, netRegY);
  const plasticityDrop = Math.round(lambda * 58);

  const ckcAngleDeg = -22; // aligned direction in projected space
  const netCkcX = Math.cos(rad(clipAngleDeg)) + lambda * 0.85 * Math.cos(rad(ckcAngleDeg));
  const netCkcY = Math.sin(rad(clipAngleDeg)) + lambda * 0.85 * Math.sin(rad(ckcAngleDeg));

  const feedbackTone = lambda > 0.7 ? 'is-bad' : lambda > 0.3 ? 'is-warn' : 'is-info';
  const feedbackText =
    lambda < 0.25
      ? '约束过弱 (λ 极小)：左屏新任务可塑性强，但旧空间几乎无保护，易退化回全量微调遗忘。'
      : lambda <= 0.7
      ? `中等约束 (λ=${lambda.toFixed(2)})：左屏正则梯度与 CLIP 梯度反向拉扯（有效净步长缩减 ${plasticityDrop}%），新域对不上焦；右屏 CKC 与 CLIP 同向推进。`
      : `强约束 (λ=${lambda.toFixed(2)})：左屏“胶水锁死刻度”——忘得少是因为几乎学不动（净更新残余 ${(netRegMag * 50).toFixed(0)}%）；右屏仍可稳步适应新域。`;

  return (
    <div className="ppt-layout cclip-l04">
      <div className="cclip-l04-grid">
        {/* Left: Traditional Regularization */}
        <section className="cclip-compare-card is-old-card">
          <header className="cclip-card-head">
            <span className="cclip-badge is-red">传统对齐正则 (EWC / LwF / Mod-X)</span>
            <strong>强锁旧空间坐标 → 梯度反向冲突</strong>
          </header>
          <svg viewBox="0 0 680 300" className="cclip-canvas-svg" role="img" aria-label="传统正则损失与CLIP损失反向冲突矢量图">
            <rect x="0" y="0" width="680" height="300" rx="14" fill="#f5f8f0" />
            {/* Locked camera dial */}
            <g transform="translate(110, 148)">
              <circle cx="0" cy="0" r="64" fill="#ffffff" stroke="#c43f52" strokeWidth="4" />
              <circle cx="0" cy="0" r="44" fill="none" stroke="#d7deea" strokeWidth="6" strokeDasharray="8 6" />
              <line x1="0" y1="0" x2={34 * Math.cos(rad(-25 + lambda * 20))} y2={34 * Math.sin(rad(-25 + lambda * 20))} stroke="#c43f52" strokeWidth="6" strokeLinecap="round" />
              <text x="0" y="92" textAnchor="middle" fill="#c43f52" fontSize="20" fontWeight="700">刻度被胶水拉回</text>
            </g>
            {/* Vector collision diagram */}
            <g transform="translate(415, 160)">
              <circle cx="0" cy="0" r="95" fill="#ffffff" stroke="#d7deea" strokeWidth="2" />
              <line x1="-85" y1="0" x2="85" y2="0" stroke="#eef2f7" strokeWidth="2" />
              <line x1="0" y1="-85" x2="0" y2="85" stroke="#eef2f7" strokeWidth="2" />
              {/* CLIP grad */}
              <line x1="0" y1="0" x2={82 * Math.cos(rad(clipAngleDeg))} y2={82 * Math.sin(rad(clipAngleDeg))} stroke="#27446e" strokeWidth="6" strokeLinecap="round" />
              <text x="92" y="-50" fill="#27446e" fontSize="19" fontWeight="800">CLIP 新任务方向</text>
              {/* Reg grad */}
              <line
                x1="0"
                y1="0"
                x2={Math.max(18, lambda * 92) * Math.cos(rad(regAngleDeg))}
                y2={Math.max(18, lambda * 92) * Math.sin(rad(regAngleDeg))}
                stroke="#c43f52"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <text x="-175" y="66" fill="#c43f52" fontSize="19" fontWeight="800">正则拉回方向</text>
              {/* Net step */}
              <line x1="0" y1="0" x2={netRegX * 58} y2={netRegY * 58} stroke="#f07e47" strokeWidth="5" strokeDasharray="7 5" />
              <text x="0" y="122" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
                机制示意：两股梯度夹角 ~177° 互相抵消
              </text>
            </g>
          </svg>
        </section>

        {/* Right: C-CLIP */}
        <section className="cclip-compare-card is-new-card">
          <header className="cclip-card-head">
            <span className="cclip-badge is-green">C-CLIP (投影对比巩固 CKC)</span>
            <strong>投影空间对齐配对关系 → 同向协同</strong>
          </header>
          <svg viewBox="0 0 680 300" className="cclip-canvas-svg" role="img" aria-label="C-CLIP对比巩固与CLIP损失同向协同矢量图">
            <rect x="0" y="0" width="680" height="300" rx="14" fill="#f5f8f0" />
            {/* Smooth dial */}
            <g transform="translate(110, 148)">
              <circle cx="0" cy="0" r="64" fill="#ffffff" stroke="#228d5c" strokeWidth="4" />
              <circle cx="0" cy="0" r="44" fill="none" stroke="#b8c9a7" strokeWidth="6" />
              <line x1="0" y1="0" x2={36 * Math.cos(rad(-30))} y2={36 * Math.sin(rad(-30))} stroke="#228d5c" strokeWidth="6" strokeLinecap="round" />
              <text x="0" y="92" textAnchor="middle" fill="#228d5c" fontSize="20" fontWeight="700">投影台自由调焦</text>
            </g>
            {/* Aligned vectors */}
            <g transform="translate(415, 160)">
              <circle cx="0" cy="0" r="95" fill="#ffffff" stroke="#d7deea" strokeWidth="2" />
              <line x1="-85" y1="0" x2="85" y2="0" stroke="#eef2f7" strokeWidth="2" />
              <line x1="0" y1="-85" x2="0" y2="85" stroke="#eef2f7" strokeWidth="2" />
              <line x1="0" y1="0" x2={82 * Math.cos(rad(clipAngleDeg))} y2={82 * Math.sin(rad(clipAngleDeg))} stroke="#27446e" strokeWidth="6" strokeLinecap="round" />
              <text x="92" y="-50" fill="#27446e" fontSize="19" fontWeight="800">CLIP 对比方向</text>
              <line
                x1="0"
                y1="0"
                x2={Math.max(18, lambda * 74) * Math.cos(rad(ckcAngleDeg))}
                y2={Math.max(18, lambda * 74) * Math.sin(rad(ckcAngleDeg))}
                stroke="#228d5c"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <text x="92" y="18" fill="#228d5c" fontSize="19" fontWeight="800">CKC 巩固方向</text>
              <line x1="0" y1="0" x2={netCkcX * 48} y2={netCkcY * 48} stroke="#7c3aed" strokeWidth="5" strokeDasharray="7 5" />
              <text x="0" y="122" textAnchor="middle" fill="#228d5c" fontSize="20" fontWeight="700">
                同属对比目标：夹角约 13°，顺向合力推进
              </text>
            </g>
          </svg>
        </section>
      </div>

      {/* Bottom control & shared feedback bar */}
      <div className="cclip-l04-bottom">
        <ThemeVignette mode="ring" accent="#f07e47" />
        <label className="cclip-slider-inline">
          <span>
            约束强度 <strong>λ = {lambda.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={lambda}
            onInput={(e) => setLambda(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setLambda(Number(e.target.value))}
          />
        </label>
        <div className={`cclip-feedback ${feedbackTone}`} aria-live="polite">
          {feedbackText}
        </div>
      </div>
    </div>
  );
}
