import React, { useState } from 'react';
import type { WidgetProps } from './registry';


function L({ x, y, w, size = 24, fill = '#68778f', anchor = 'start', weight = 400, children }: {
  x: number; y: number; w: number; size?: number; fill?: string;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode;
}) {
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const align = anchor === 'middle' ? 'center' : anchor;
  return (
    <foreignObject x={left} y={y - size} width={w} height={size * 1.6}>
      <div style={{ font: `${weight} ${size}px/1.3 system-ui, sans-serif`, color: fill, textAlign: align as 'left' | 'center' | 'right' }}>{children}</div>
    </foreignObject>
  );
}


function Stamp({ note }: { note: string }) {
  return (
    <div className="tf-stamp">
      <svg viewBox="0 0 120 72" aria-hidden="true">
        <rect x="4" y="4" width="70" height="64" rx="6" fill="#dce8f0" stroke="#9fb6c6" strokeWidth="3" />
        <rect x="78" y="4" width="34" height="64" rx="6" fill="#f3ecdf" stroke="#cbb99a" strokeWidth="3" />
        <g transform="translate(56 54)">
          <path d="M-4 -18 L-11 -4 M5 -18 L12 -4" stroke="#27446e" strokeWidth="5" strokeLinecap="round" />
          <path d="M0 -38 L0 -18" stroke="#27446e" strokeWidth="6" strokeLinecap="round" />
          <circle cy="-45" r="6" fill="#e7b27f" stroke="#27446e" strokeWidth="2" />
        </g>
        <ellipse cx="94" cy="52" rx="7" ry="4" fill="#228d5c" opacity="0.7" />
        <ellipse cx="94" cy="20" rx="7" ry="4" fill="#228d5c" opacity="0.4" />
      </svg>
      <span>{note}</span>
    </div>
  );
}

const steps = [40, 80, 160, 320, 640];
const nfeData: { nfe: number; values: number[] }[] = [
  { nfe: 1, values: [0.676, 0.749, 0.812, 0.844, 0.866] },
  { nfe: 2, values: [0.785, 0.817, 0.844, 0.873, 0.872] },
  { nfe: 3, values: [0.789, 0.831, 0.838, 0.863, 0.874] },
  { nfe: 4, values: [0.787, 0.834, 0.836, 0.864, 0.871] },
  { nfe: 5, values: [0.783, 0.825, 0.837, 0.854, 0.871] },
];

const x = (i: number) => 120 + i * 168;
const y = (v: number) => 460 - ((v - 0.6) / 0.32) * 380;
const colors = ['#228d5c', '#4f7fb5', '#68778f', '#9aa7bb', '#c3ccd9'];

export function Ch3Steps(_props: WidgetProps) {
  const [idx, setIdx] = useState(0);
  const selected = nfeData.map((row) => row.values[idx]);
  const best = nfeData.reduce((acc, row) => (row.values[idx] > acc.values[idx] ? row : acc), nfeData[0]);
  const tone = idx === 0 ? 'is-warning' : idx >= 3 ? 'is-success' : 'is-mid';
  const feedback =
    idx === 0
      ? `只练 40 步：1-NFE 才 ${selected[0].toFixed(3)}，多拍仍然更稳（NFE≥2 已 ${selected[1].toFixed(3)}）。`
      : idx >= 3
        ? `练到 ${steps[idx]} 步：1-NFE 升到 ${selected[0].toFixed(3)}，与最优的 NFE=${best.nfe}（${best.values[idx].toFixed(3)}）几乎持平。`
        : `练到 ${steps[idx]} 步：1-NFE ${selected[0].toFixed(3)}，最舒服的仍是 NFE=${best.nfe}（${best.values[idx].toFixed(3)}）。`;

  return (
    <div className="ppt-layout tf-steps">
      <div className="tf-steps-chart">
        <svg viewBox="0 0 900 520" role="group" aria-label={`训练步数 ${steps[idx]} 时，1 到 5 NFE 的 GenEval 分数`}>
          <rect width="900" height="520" rx="20" fill="#fdfbf6" />
          {[0.6, 0.7, 0.8, 0.9].map((v) => (
            <g key={v}>
              <line x1="92" y1={y(v)} x2="830" y2={y(v)} stroke="#e4e9f1" strokeWidth="2" />
              <L x={52} y={y(v) + 8} w={60} size={20} anchor="end" fill="#8b97ab">{v.toFixed(1)}</L>
            </g>
          ))}
          <rect x={x(idx) - 78} y="60" width="156" height="418" fill="#f07e47" opacity="0.1" />
          <line x1={x(idx)} y1="60" x2={x(idx)} y2="478" stroke="#f07e47" strokeWidth="4" strokeDasharray="9 7" />
          {nfeData.map((row, k) => (
            <g key={row.nfe}>
              <path d={row.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ')} fill="none" stroke={colors[k]} strokeWidth={k === 0 ? 7 : 4} opacity={k === 0 ? 1 : 0.75} />
              {row.values.map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r={i === idx ? 8 : 5} fill={colors[k]} />
              ))}
            </g>
          ))}
          {steps.map((s, i) => (
            <g key={s} role="button" tabIndex={0} className="tf-steps-hit"
              aria-label={`查看训练 ${s} 步的结果`}
              onClick={() => setIdx(i)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIdx(i); } }}
              style={{ cursor: 'pointer' }}>
              <rect x={x(i) - 76} y="60" width="152" height="430" fill="transparent" />
              <L x={x(i)} y={506} w={140} size={23} anchor="middle" fill={i === idx ? '#f07e47' : '#68778f'}>{s} 步</L>
            </g>
          ))}
          <L x={92} y={30} w={260} size={21}>GenEval ↑（消融）</L>
          {nfeData.map((row, k) => (
            <g key={row.nfe} transform={`translate(${392 + k * 100} 18)`}>
              <rect width="18" height="18" rx="4" fill={colors[k]} />
              <L x={24} y={17} w={76} size={20} fill="#5a6d82">NFE={row.nfe}</L>
            </g>
          ))}
        </svg>
      </div>
      <aside className="tf-side">
        <div className="tf-overline">训练 {steps[idx]} 步</div>
        <div className="tf-steps-values">
          {nfeData.map((row, k) => (
            <div key={row.nfe} className={k === 0 ? 'is-strong' : ''}>
              <span><i style={{ background: colors[k] }} />NFE={row.nfe}</span>
              <b>{row.values[idx].toFixed(3)}</b>
            </div>
          ))}
        </div>
        <Stamp note="加练越久，越能一拍到位" />
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">结论方向</div>
          <small>舒适采样区间随训练步数右移；1-NFE 收益最大（0.676→0.866）。单一骨干消融，不能外推。</small>
        </div>
      </aside>
    </div>
  );
}
