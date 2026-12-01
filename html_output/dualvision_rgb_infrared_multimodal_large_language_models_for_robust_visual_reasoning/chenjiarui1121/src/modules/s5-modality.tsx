import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, CameraBack, DegradedPhoto, LEVELS, TC, TYPES, TYPE_ZH, paramText, series, type DegType, Label } from './dv-kit';

const LX = (i: number) => 40 + i * 110;
const LY = (v: number) => 24 + (90 - v) * 5.2;

export function S5Modality(_: WidgetProps) {
  const [t, setT] = useState<DegType>('fog');
  const [l, setL] = useState(3);
  const [viewMode, setViewMode] = useState<'curtain' | 'dual'>('curtain');
  const [split, setSplit] = useState(50);

  const rgb = series(TC.rgb, t), dv = series(TC.dv, t);
  const bars = [
    { name: '纯 RGB', v: rgb[l], color: C.red },
    { name: '纯红外', v: TC.ir, color: C.grey },
    { name: 'DualVision', v: dv[l], color: C.green },
  ];
  const drop = rgb[0] - rgb[l];
  const msg = l === 0
    ? `清晰原图：纯 RGB ${rgb[0].toFixed(1)}%，纯红外 ${TC.ir}%，DualVision 融合后达 ${dv[0].toFixed(2)}%。调高退化强度，看哪条曲线先崩。`
    : `${TYPE_ZH[t]}·${LEVELS[l]}：纯 RGB 暴跌至 ${rgb[l].toFixed(1)}%（-${drop.toFixed(1)} 点）；红外热像不受影响，DualVision 仍稳守 ${dv[l].toFixed(2)}%。`;
  const line = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${LX(i)} ${LY(v)}`).join(' ');

  return <div className="dv-page dv-s1">
    <div className="dv-s1-left">
      <div className="dv-row" style={{ justifyContent: 'space-between' }}>
        <div className="dv-row" role="group" aria-label="视图模式">
          <button className={`dv-chip ${viewMode === 'curtain' ? 'is-on' : ''}`} onClick={() => setViewMode('curtain')}>卷帘透视对比</button>
          <button className={`dv-chip ${viewMode === 'dual' ? 'is-on' : ''}`} onClick={() => setViewMode('dual')}>双相机并排</button>
        </div>
        <span className="dv-text dv-muted">{paramText(t, l)}</span>
      </div>

      {viewMode === 'curtain' ? <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ position: 'relative', width: 520, height: 340, borderRadius: 14, overflow: 'hidden', border: `2px solid ${C.line}`, background: '#111' }}>
          <img src="./images/fig1-ir.jpg" alt="红外热成像（右侧）" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - split}% 0 0)` }}>
            <DegradedPhoto src="./images/fig1-rgb.jpg" t={t} l={l} w={520} h={340} alt="退化可见光照片（左侧）" />
          </div>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${split}%`, width: 4, background: '#fff', boxShadow: '0 0 8px rgba(0,0,0,.6)' }} />
          <span style={{ position: 'absolute', top: 10, left: 12, padding: '2px 10px', borderRadius: 8, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 18, fontWeight: 700 }}>RGB（{TYPE_ZH[t]}·{LEVELS[l]}）</span>
          <span style={{ position: 'absolute', top: 10, right: 12, padding: '2px 10px', borderRadius: 8, background: 'rgba(34,141,92,.85)', color: '#fff', fontSize: 18, fontWeight: 700 }}>红外热像（IR）</span>
        </div>
        <label className="dv-row dv-s1-slider">
          <span className="dv-text">卷帘位置</span>
          <input type="range" min={5} max={95} value={split} onChange={e => setSplit(Number(e.target.value))} aria-valuetext={`RGB 占比 ${split}%`} />
          <b className="dv-text">{split}%</b>
        </label>
      </div> : <div className="dv-row dv-s1-cams">
        <CameraBack kind="rgb" label="可见光相机（RGB）">
          <DegradedPhoto src="./images/fig1-rgb.jpg" t={t} l={l} w={420} h={315} alt="教堂广场的可见光照片，按所选退化处理" />
        </CameraBack>
        <CameraBack kind="ir" label="热像相机（红外）">
          <img src="./images/fig1-ir.jpg" alt="同一场景的红外热成像" width={420} height={315} />
        </CameraBack>
      </div>}

      <div className="dv-row" role="group" aria-label="退化类型">
        <span className="dv-text">退化</span>
        {TYPES.map(x => <button key={x.id} className={`dv-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.zh}</button>)}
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
        {rgb.map((v, i) => <circle key={`r${i}`} cx={LX(i)} cy={LY(v)} r={i === l ? 9 : 5} fill={C.red}><title>{`纯 RGB · ${LEVELS[i]}：${v}%`}</title></circle>)}
        {dv.map((v, i) => <circle key={`d${i}`} cx={LX(i)} cy={LY(v)} r={i === l ? 9 : 5} fill={C.green}><title>{`DualVision · ${LEVELS[i]}：${v}%`}</title></circle>)}
      </svg>
      <p className="dv-text" aria-live="polite">{msg}</p>
    </div>
  </div>;
}
