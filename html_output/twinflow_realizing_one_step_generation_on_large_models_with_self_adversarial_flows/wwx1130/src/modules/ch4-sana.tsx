import React, { useState } from 'react';
import type { WidgetProps } from './registry';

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


type Row = { id: string; name: string; gen: [number, number]; dpg: [number | null, number | null]; ours?: boolean; rep?: boolean };

const rows: Row[] = [
  { id: 'tf06', name: 'TwinFlow-0.6B', gen: [0.83, 0.84], dpg: [78.9, 79.7], ours: true },
  { id: 'tf16', name: 'TwinFlow-1.6B', gen: [0.81, 0.83], dpg: [79.1, 79.6], ours: true },
  { id: 'rcgm06', name: 'RCGM-0.6B', gen: [0.80, 0.85], dpg: [77.2, 80.3] },
  { id: 'rcgm16', name: 'RCGM-1.6B', gen: [0.78, 0.84], dpg: [76.5, 79.1] },
  { id: 'sp06', name: 'SANA-Sprint-0.6B', gen: [0.72, 0.76], dpg: [78.6, 81.5], rep: true },
  { id: 'sp16', name: 'SANA-Sprint-1.6B', gen: [0.76, 0.77], dpg: [80.1, 82.1], rep: true },
  { id: 'pcm', name: 'PCM (0.9B)', gen: [0.42, 0.55], dpg: [null, null] },
  { id: 'dmd2', name: 'SDXL-DMD2', gen: [0.59, 0.58], dpg: [null, null] },
  { id: 'lcm', name: 'SDXL-LCM', gen: [0.28, 0.44], dpg: [null, null] },
];

export function Ch4Sana(_props: WidgetProps) {
  const [nfe, setNfe] = useState<0 | 1>(0);
  const [selected, setSelected] = useState('tf06');
  const row = rows.find((r) => r.id === selected)!;
  const gen = row.gen[nfe];
  const dpg = row.dpg[nfe];
  const tone = row.ours ? 'is-success' : 'is-mid';
  const feedback = row.ours
    ? nfe === 0
      ? `TwinFlow-0.6B 1-NFE 为 ${gen.toFixed(2)}，高于 SANA-Sprint 0.72 与 RCGM 0.80。`
      : `TwinFlow-0.6B 2-NFE 为 ${gen.toFixed(2)}；RCGM-0.6B 此时为 0.85，仍高一点。`
    : row.id.startsWith('sp')
      ? `SANA-Sprint 的 DPG-Bench 为 ${dpg}†；1.6B 上高于 TwinFlow 的 79.1，论文归因于其私有数据。`
      : `${row.name}：1-NFE ${row.gen[0].toFixed(2)} / 2-NFE ${row.gen[1].toFixed(2)}，另一类方法族。`;

  return (
    <div className="ppt-layout tf-sana">
      <div className="tf-sana-chart">
        <div className="tf-sana-head">
          <span>GenEval ↑（零基线；同骨干可比，跨族不可混比）</span>
          <div className="tf-toggle" role="group" aria-label="采样步数">
            <button className={nfe === 0 ? 'is-active' : ''} onClick={() => setNfe(0)} aria-pressed={nfe === 0}>1-NFE</button>
            <button className={nfe === 1 ? 'is-active' : ''} onClick={() => setNfe(1)} aria-pressed={nfe === 1}>2-NFE</button>
          </div>
        </div>
        <div className="tf-sana-rows" role="group" aria-label="方法对比条形图">
          {rows.map((r) => (
            <button key={r.id} className={`tf-sana-row ${r.ours ? 'is-ours' : ''} ${selected === r.id ? 'is-active' : ''}`}
              onClick={() => setSelected(r.id)} aria-pressed={selected === r.id}>
              <span className="tf-sana-name">{r.name}</span>
              <span className="tf-sana-track"><i style={{ width: `${r.gen[nfe] * 100}%` }} /></span>
              <b>{r.gen[nfe].toFixed(2)}</b>
            </button>
          ))}
        </div>
      </div>
      <aside className="tf-side">
        <div className="tf-metric tf-metric-name">{row.name}</div>
        <div className="tf-readout"><span>GenEval（{nfe + 1}-NFE）</span><b>{gen.toFixed(2)}</b></div>
        <div className="tf-readout"><span>DPG-Bench</span><b>{dpg === null ? '未报告' : `${dpg.toFixed(1)}${row.rep ? '†' : ''}`}</b></div>
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <Stamp note="同一面镜子，换不同舞者" />
        <div className="tf-note">条形＝GenEval；右下＝DPG-Bench。两个指标不可混比。</div>
        <div className="tf-evidence">
          <div className="tf-evidence-title">协议</div>
          <small>Table 4：全参微调 30000 步；† 为作者复测。TwinFlow-1.6B 的 DPG 79.1 低于 SANA-Sprint-1.6B 80.1†。</small>
        </div>
      </aside>
    </div>
  );
}
