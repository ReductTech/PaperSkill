import React, { useState } from 'react';
import type { WidgetProps } from './registry';

const lpips = { lightning: [0.2996, 0.3046], twinflow: [0.5044, 0.5188] } as const;

function Frame({ seed, spread }: { seed: number; spread: number }) {
  const dx = (seed - 1.5) * 52 * spread;
  const sc = 1 + (seed % 2 ? 0.08 : -0.06) * spread;
  const tilt = (seed - 1.5) * 7 * spread;
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label={`第 ${seed + 1} 个噪声种子的示意取景`}>
      <rect width="240" height="160" fill="#eaf0f4" />
      <rect y="104" width="240" height="56" fill="#cfdcbb" />
      <circle cx={188 + dx * 0.4} cy="38" r={14 + 4 * spread} fill="#f3d9a4" />
      <g transform={`translate(${120 + dx} 100) scale(${sc}) rotate(${tilt})`}>
        <path d="M0 -4 L0 34" stroke="#4f7e4a" strokeWidth="5" />
        <g>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 15} cy={-16 + Math.sin((a * Math.PI) / 180) * 15} rx="10" ry="7"
              fill={seed % 2 ? '#e0574b' : '#d94b57'} transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * 15} ${-16 + Math.sin((a * Math.PI) / 180) * 15})`} />
          ))}
          <circle cy="-16" r="7" fill="#f0c25e" />
        </g>
      </g>
      <path d={`M0 132 Q60 ${126 + dx * 0.1} 120 134 Q180 ${140 - dx * 0.1} 240 132`} stroke="#b7c9a2" strokeWidth="4" fill="none" />
    </svg>
  );
}

export function Ch5Diversity(_props: WidgetProps) {
  const [model, setModel] = useState<'lightning' | 'twinflow'>('lightning');
  const [nfe, setNfe] = useState<0 | 1>(0);
  const spread = model === 'lightning' ? 0.16 : 1;
  const value = lpips[model][nfe];
  const tone = model === 'lightning' ? 'is-warning' : 'is-success';

  return (
    <div className="ppt-layout tf-diversity">
      <div className="tf-div-frames">
        {[0, 1, 2, 3].map((s) => (
          <div key={s} className="tf-div-frame">
            <Frame seed={s} spread={spread} />
            <span>噪声 #{s + 1}</span>
          </div>
        ))}
        <div className="tf-div-tag">四宫格为示意图形，不是论文图像</div>
      </div>
      <aside className="tf-side">
        <div className="tf-toggle" role="group" aria-label="模型档位">
          <button className={model === 'lightning' ? 'is-active' : ''} onClick={() => setModel('lightning')} aria-pressed={model === 'lightning'}>Lightning（去 GAN）</button>
          <button className={model === 'twinflow' ? 'is-active' : ''} onClick={() => setModel('twinflow')} aria-pressed={model === 'twinflow'}>TwinFlow</button>
        </div>
        <div className="tf-toggle" role="group" aria-label="采样步数">
          <button className={nfe === 0 ? 'is-active' : ''} onClick={() => setNfe(0)} aria-pressed={nfe === 0}>1-NFE</button>
          <button className={nfe === 1 ? 'is-active' : ''} onClick={() => setNfe(1)} aria-pressed={nfe === 1}>2-NFE</button>
        </div>
        <div className="tf-readout"><span>LPIPS ↑（越大越多样）</span><b>{value.toFixed(4)}</b></div>
        <p className={`tf-feedback ${tone}`}>
          {model === 'lightning'
            ? '四个噪声种子几乎画出同一张图：论文观察到 Qwen-Image-Lightning 的多样性退化。'
            : '四个种子给出明显不同的取景：TwinFlow 的自对抗信号没有把多样性压掉。'}
        </p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">协议（Appendix D.1, Table 9）</div>
          <small>GenEval 上每个提示词生成 4 个样本，计算平均成对 LPIPS。Lightning 1-NFE 0.2996 / 2-NFE 0.3046；TwinFlow 1-NFE 0.5044 / 2-NFE 0.5188。该结论是对这一个公开权重的观察，不能推广为所有 DMD2 变体。</small>
        </div>
      </aside>
    </div>
  );
}
