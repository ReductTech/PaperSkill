import React, { useState } from 'react';
import { FieldDesk, GUIDE, SpecimenCard, WaxPin } from './field-guide-kit';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function Ch2Views() {
  const [angle, setAngle] = useState(14);
  const [stain, setStain] = useState(.45);
  const fitScore = clamp(1 - Math.abs(angle) / 70 - Math.abs(stain) * .22, 0, 1);
  const bars = [
    .92 - Math.abs(stain) * .10,
    .86 - Math.abs(angle) / 140,
    .78 + Math.abs(stain) * .08,
    .82 - Math.abs(angle) / 180,
  ].map(value => clamp(value, .18, .98));
  const state = fitScore < .72 ? 'is-warning' : fitScore < .88 ? 'is-current' : 'is-success';
  const feedback = fitScore < .72
    ? '两种视角差异很大：编码器需要学习忽略这些外观变化。'
    : fitScore < .88
      ? '仍能看到同一标本，但视图尚未对齐。'
      : '变化保留同一标本关系，可用于无标签表征学习。';
  return (
    <div className="hibou-views-layout">
      <div className="hibou-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label="同一标本的旋转和染色增强视图">
          <FieldDesk />
          <text x="64" y="70" fontSize="34" fontWeight="780" fill={GUIDE.ink}>无标签观察架</text>
          <path d="M78 470 C175 378 260 398 338 448 M1132 470 C1032 378 947 398 870 448" fill="none" stroke="#baad92" strokeWidth="14" strokeLinecap="round" />
          <circle cx="338" cy="448" r="20" fill="#8d744f" />
          <circle cx="870" cy="448" r="20" fill="#8d744f" />
          <SpecimenCard x={236} y={110} w={210} h={270} variant={2} stain={-.25} rotation={-4} label="原始观察" />
          <SpecimenCard x={744} y={110} w={210} h={270} variant={2} stain={stain} rotation={angle} label="增强观察" selected />
          <path d="M476 245 C570 172 676 172 716 245" fill="none" stroke={GUIDE.blue} strokeWidth="4" strokeDasharray="9 8" />
          <WaxPin x={596} y={185} />
          <text x="596" y="221" textAnchor="middle" fontSize="28" fontWeight="720" fill={GUIDE.blue}>同一图像块</text>
          <text x="596" y="415" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>无类别标签</text>
          <rect x="1010" y="88" width="382" height="400" rx="16" fill="#faf8ef" stroke="#d6cebe" />
          <text x="1201" y="136" textAnchor="middle" fontSize="34" fontWeight="780" fill={GUIDE.ink}>教学特征指纹</text>
          {bars.map((value, index) => (
            <g key={index}>
              <rect x={1070 + index * 72} y="286" width="44" height="150" rx="10" fill="#e7ebe4" />
              <rect x={1070 + index * 72} y={436 - value * 150} width="44" height={value * 150} rx="10" fill={index === 2 ? GUIDE.orange : GUIDE.blue} opacity=".82" />
              <text x={1092 + index * 72} y="468" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>d{index + 1}</text>
            </g>
          ))}
          <text x="1201" y="205" textAnchor="middle" fontSize="44" fontWeight="820" fill={state === 'is-success' ? GUIDE.green : state === 'is-warning' ? GUIDE.orange : GUIDE.blue}>
            {(fitScore * 100).toFixed(0)}
          </text>
          <text x="1201" y="236" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>视图一致性（教学）</text>
          <path d="M1120 546 H1284" stroke="#d4ccbd" strokeWidth="2" />
          <text x="1201" y="580" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>旋转 · 翻转 · 染色变化</text>
        </svg>
      </div>
      <aside className="hibou-views-console">
        <div className="hibou-principle-line">
          <strong>同一 patch</strong>
          <span>→</span>
          <strong>不同视图</strong>
          <span>→</span>
          <strong>稳定特征</strong>
        </div>
        <label className="hibou-control-block">
          <span>观察角度 <b>{angle}°</b></span>
          <input type="range" min="-24" max="24" step="1" value={angle} onChange={event => setAngle(Number(event.target.value))} />
        </label>
        <label className="hibou-control-block">
          <span>染色光 <b>{stain.toFixed(2)}</b></span>
          <input type="range" min="-1" max="1" step="0.05" value={stain} onChange={event => setStain(Number(event.target.value))} />
        </label>
        <div className="hibou-method-chip">不使用类别标签</div>
        <div className={`hibou-feedback ${state}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}
