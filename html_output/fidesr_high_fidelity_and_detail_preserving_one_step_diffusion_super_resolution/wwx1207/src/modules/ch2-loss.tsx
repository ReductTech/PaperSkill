import React, { useMemo, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const NX = 20;
const NY = 12;

function fields(p: number) {
  const out: { epix: number; eperc: number; e: number; w: number }[] = [];
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const u = (i + 0.5) / NX;
      const v = (j + 0.5) / NY;
      const band = Math.max(0, 1 - Math.abs(v - (0.25 + 0.5 * u)) / 0.22);
      const epix = Math.min(1, 0.25 + 0.6 * (1 - band));
      const eperc = Math.min(1, band * 0.95);
      const e = (1 - p) * epix + p * eperc;
      const w = Math.min(1, band * 0.9 + 0.08) * e;
      out.push({ epix, eperc, e, w });
    }
  }
  return out;
}

function Field({ cells, pick, label }: { cells: { epix: number; eperc: number; e: number; w: number }[]; pick: 'e' | 'w'; label: string }) {
  const peak = Math.max(...cells.map(c => (pick === 'e' ? c.e : c.w)), 0.001);
  return (
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${NX * 16} ${NY * 16}`} style={{ display: 'block', width: '100%', borderRadius: 10, border: '1px solid var(--fd-line)' }} role="img" aria-label={label}>
        <rect width={NX * 16} height={NY * 16} fill="#fbfaf4" />
        {cells.map((c, i) => {
          const x = (i % NX) * 16;
          const y = Math.floor(i / NX) * 16;
          const val = (pick === 'e' ? c.e : c.w) / peak;
          return <rect key={i} x={x + 1} y={y + 1} width={14} height={14} rx={3} fill={pick === 'e' ? '#27446e' : '#f07e47'} opacity={0.06 + val * 0.8} />;
        })}
      </svg>
      <div className="fd-note" style={{ marginTop: 4 }}>{label}</div>
    </div>
  );
}

export function Ch2Loss(_props: WidgetProps) {
  const [p, setP] = useState(0.5);
  const cells = useMemo(() => fields(p), [p]);
  const losses = useMemo(() => {
    const mse = cells.reduce((a, c) => a + c.w * c.epix * c.epix, 0) / cells.length;
    const lpips = cells.reduce((a, c) => a + c.w * c.eperc, 0) / cells.length;
    return { mse: mse * 1, lpips: lpips * 2 };
  }, [cells]);
  const maxMse = 0.42;
  const maxLpips = 0.95;

  const tone = p < 0.2 ? 'is-warning' : p > 0.8 ? 'is-warning' : 'is-success';
  const feedback =
    p < 0.2
      ? '几乎只按像素误差加权：纹理错位被忽略，细节回不来。'
      : p > 0.8
        ? '几乎只按感知误差加权：看起来更像，但可能牺牲像素保真。'
        : '两项都在起作用：像素差与感知差同时被压到难修的位置。';

  return (
    <div className="fd-split-left fd-split">
      <div className="fd-side" style={{ gap: 12 }}>
        <div className="fd-overline">误差图怎么混，权重就怎么走</div>
        <p className="fd-note" style={{ color: '#3c5063' }}>先把两种差距混成一张误差图，p 决定感知差距占多少：</p>
        <div style={{ fontSize: 'var(--ppt-body-emphasis)', fontWeight: 800, lineHeight: 1.2, color: '#1d3557' }}>
          <SymbolHint meaning="误差图：逐像素的“这里差多少”，用于加权。">E</SymbolHint>
          {' = (1 − '}
          <SymbolHint meaning="p：感知误差占比，0 只看像素差，1 只看感知差。">p</SymbolHint>
          {') · '}
          <SymbolHint meaning="E_pix：像素级 L1 误差 |x_SR − x_H|。">E_pix</SymbolHint>
          {' + '}
          <SymbolHint meaning="p：感知误差占比。">p</SymbolHint>
          {' · '}
          <SymbolHint meaning="E_perc：LPIPS 给出的感知误差。">E_perc</SymbolHint>
        </div>
        <p className="fd-note" style={{ color: '#3c5063' }}>再把同一张权重图乘到两项重建损失上（λ_mse=1、λ_lpips=2）：</p>
        <div style={{ fontSize: 'var(--ppt-body-heading)', fontWeight: 700, lineHeight: 1.35, color: '#21324a' }}>
          <SymbolHint meaning="L_rec：重建损失。">L_rec</SymbolHint>
          {' = '}
          <SymbolHint meaning="λ_mse：像素项权重，论文取 1。">λ_mse</SymbolHint>
          {'·'}
          <SymbolHint meaning="𝔼[·]：对整批样本取期望；与误差图 E 不是同一个符号。">𝔼</SymbolHint>
          {'['}
          <SymbolHint meaning="W_DAW：难度权重图 D⊙E，逐像素缩放。">W</SymbolHint>
          {' ⊙ ('}
          <SymbolHint meaning="x_SR：恢复结果。">x_SR</SymbolHint>
          {' − '}
          <SymbolHint meaning="x_H：高质参考图。">x_H</SymbolHint>
          {')²] + '}
          <SymbolHint meaning="λ_lpips：感知项权重，论文取 2。">λ_lpips</SymbolHint>
          {'·'}
          <SymbolHint meaning="𝔼[·]：对整批样本取期望。">𝔼</SymbolHint>
          {'['}
          <SymbolHint meaning="W′：插值到 LPIPS 特征分辨率的权重。">W′</SymbolHint>
          {' ⊙ '}
          <SymbolHint meaning="L_LPIPS：逐像素感知损失图。">L_LPIPS</SymbolHint>
          {']'}
        </div>
        <p className="fd-note">论文未给出 p 的取值，这里只演示方向。</p>
      </div>

      <div className="fd-stack" style={{ gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field cells={cells} pick="e" label={`误差图 E（p = ${p.toFixed(2)}）`} />
          <Field cells={cells} pick="w" label="权重图 W = D ⊙ E" />
        </div>
        <aside className="fd-side" style={{ gap: 8 }}>
          <div className="fd-bars">
            <div className="fd-bar">
              <span>λ_mse</span>
              <span className="fd-bar-track"><span className="fd-bar-fill" style={{ width: `${Math.min(100, (losses.mse / maxMse) * 100)}%`, background: 'var(--green)' }} /></span>
              <b>{losses.mse.toFixed(3)}</b>
            </div>
            <div className="fd-bar">
              <span>λ_lpips</span>
              <span className="fd-bar-track"><span className="fd-bar-fill" style={{ width: `${Math.min(100, (losses.lpips / maxLpips) * 100)}%`, background: 'var(--blue)' }} /></span>
              <b>{losses.lpips.toFixed(3)}</b>
            </div>
          </div>
          <label className="fd-control">
            <span>感知误差占比 p<b>{p.toFixed(2)}</b></span>
            <input type="range" min={0} max={1} step={0.05} value={p} aria-label="感知误差占比 p" onChange={(e) => setP(Number(e.target.value))} />
          </label>
          <p className={`fd-feedback ${tone}`}>{feedback}</p>
        </aside>
      </div>
    </div>
  );
}
