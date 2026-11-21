import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, CameraBack, DegradedPhoto, LEVELS, TC, TYPES, TYPE_ZH, paramText, series, type DegType, Label } from './dv-kit';

// Left: the Fig. 1 photo degraded in the browser with the Supp. C.2 parameters (教学重放).
// Right: DV-500 accuracies from Table C for the same condition (measured averages, not this photo).

const LX = (i: number) => 40 + i * 110;
const LY = (v: number) => 24 + (90 - v) * 5.2; // 60–90 % → 180…24

export function S5Modality(_: WidgetProps) {
  const [t, setT] = useState<DegType>('fog');
  const [l, setL] = useState(0);
  const rgb = series(TC.rgb, t), dv = series(TC.dv, t);
  const bars = [
    { name: '只用 RGB', v: rgb[l], color: C.red },
    { name: '只用红外', v: TC.ir, color: C.grey },
    { name: '两者融合', v: dv[l], color: C.green },
  ];
  const drop = rgb[0] - rgb[l];
  const msg = l === 0
    ? `原图：只用 RGB ${rgb[0].toFixed(1)}%，只用红外 ${TC.ir}%，两者结合 ${dv[0].toFixed(2)}%。拖动强度看看谁先掉下去。`
    : `${TYPE_ZH[t]}·${LEVELS[l]}：只用 RGB 降到 ${rgb[l].toFixed(1)}%（比原图低 ${drop.toFixed(1)} 点）；红外画面没变，结合红外后仍有 ${dv[l].toFixed(2)}%。`;
  const line = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${LX(i)} ${LY(v)}`).join(' ');
  return <div className="dv-page dv-s1">
    <div className="dv-s1-left">
      <div className="dv-row dv-s1-cams">
        <CameraBack kind="rgb" label="可见光相机（RGB）">
          <DegradedPhoto src="./images/fig1-rgb.jpg" t={t} l={l} w={420} h={315} alt="教堂广场的可见光照片，按所选退化处理" />
        </CameraBack>
        <CameraBack kind="ir" label="热像相机（红外）">
          <img src="./images/fig1-ir.jpg" alt="同一场景的红外热成像" width={420} height={315} />
        </CameraBack>
      </div>
      <div className="dv-row" role="group" aria-label="退化类型">
        <span className="dv-text">退化</span>
        {TYPES.map(x => <button key={x.id} className={`dv-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.zh}</button>)}
        <span className="dv-text dv-muted dv-s1-param">{paramText(t, l)}</span>
      </div>
      <label className="dv-row dv-s1-slider">
        <span className="dv-text">强度</span>
        <input type="range" min={0} max={4} step={1} value={l} onChange={e => setL(Number(e.target.value))} aria-valuetext={LEVELS[l]} />
        <b className="dv-text dv-s1-level">{LEVELS[l]}</b>
      </label>
    </div>
    <div className="dv-s1-right">
      <p className="dv-h">DV-500 准确率（%）</p>
      <div className="dv-hbars">
        {bars.map(b => <div key={b.name} className="dv-hbar">
          <span className="dv-text">{b.name}</span>
          <span className="dv-hbar-track"><span style={{ width: `${b.v}%`, background: b.color }} /></span>
          <b className="dv-text">{b.v.toFixed(1)}</b>
        </div>)}
      </div>
      <svg viewBox="0 0 520 228" width="520" height="228" role="img" aria-label={`${TYPE_ZH[t]}从原图到最高强度的准确率曲线`}>
        {[60, 70, 80, 90].map(v => <g key={v}><line x1="40" x2="500" y1={LY(v)} y2={LY(v)} stroke={C.line} /><Label x={0} y={LY(v) + 9} size={26} fill={C.muted}>{v}</Label></g>)}
        {LEVELS.map((x, i) => <Label key={x} x={LX(i)} y={218} size={26} anchor="middle" fill={i === l ? C.ink : C.muted}>{x}</Label>)}
        <rect x={LX(l) - 22} y="12" width="44" height="180" rx="8" fill={C.orange} opacity=".14" />
        <path d={line([0, 1, 2, 3, 4].map(() => TC.ir))} stroke={C.grey} strokeWidth="4" fill="none" strokeDasharray="10 7" />
        <path d={line(rgb)} stroke={C.red} strokeWidth="5" fill="none" />
        <path d={line(dv)} stroke={C.green} strokeWidth="5" fill="none" />
        {rgb.map((v, i) => <circle key={`r${i}`} cx={LX(i)} cy={LY(v)} r={i === l ? 9 : 5} fill={C.red}><title>{`只用 RGB · ${LEVELS[i]}：${v}%`}</title></circle>)}
        {dv.map((v, i) => <circle key={`d${i}`} cx={LX(i)} cy={LY(v)} r={i === l ? 9 : 5} fill={C.green}><title>{`DualVision · ${LEVELS[i]}：${v}%`}</title></circle>)}
      </svg>
      <p className="dv-text" aria-live="polite">{msg}</p>
    </div>
  </div>;
}
