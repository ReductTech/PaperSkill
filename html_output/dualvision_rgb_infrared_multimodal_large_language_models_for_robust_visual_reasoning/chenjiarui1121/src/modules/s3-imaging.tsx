import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, SensorRig, Label } from './dv-kit';

// 示意 / toy rules. Paper basis (p.6 Sec.4.3): LWIR measures emitted heat, darkness does not
// change it, fog scatters short wavelengths far more than LWIR; IR lacks colour and fine
// texture (p.1–2). Thresholds below are teaching choices, not measurements.

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

function Street({ v, fog, thermal }: { v: number; fog: number; thermal?: boolean }) {
  // v = visible-light level reaching the camera; thermal = draw the white-hot view instead
  if (thermal) return <g>
    <rect width="300" height="170" fill="#1b1b1b" />
    <rect y="120" width="300" height="50" fill="#3a3a3a" />
    <rect x="40" y="58" width="8" height="64" fill="#454545" />
    <rect x="34" y="50" width="34" height="22" fill="#4a4a4a" />
    <g fill="#f4f4f4"><circle cx="150" cy="72" r="9" /><rect x="141" y="82" width="18" height="34" rx="6" /><rect x="143" y="114" width="6" height="20" /><rect x="151" y="114" width="6" height="20" /></g>
    <rect x="196" y="104" width="74" height="26" rx="8" fill="#6b6b6b" /><rect x="198" y="106" width="20" height="14" fill="#a8a8a8" />
    <rect width="300" height="170" fill="#bdbdbd" opacity={0.15 * fog} />
  </g>;
  return <g>
    <rect width="300" height="170" fill={mix([20, 26, 38], [200, 224, 242], v)} />
    <rect y="120" width="300" height="50" fill={mix([18, 20, 24], [130, 136, 140], v)} />
    <rect x="40" y="58" width="8" height="64" fill={mix([20, 20, 20], [110, 110, 110], v)} />
    <rect x="30" y="44" width="42" height="26" rx="3" fill={mix([20, 20, 20], [250, 250, 250], v)} stroke={mix([20, 20, 20], [196, 63, 82], v)} strokeWidth="4" />
    {v > 0.5 && <Label x={51} y={63} size={15} anchor="middle" fill={mix([20, 20, 20], [33, 50, 74], v)} weight={700}>限速30</Label>}
    <g fill={mix([15, 15, 15], [95, 127, 108], v)}><circle cx="150" cy="72" r="9" fill={mix([15, 15, 15], [229, 174, 120], v)} /><rect x="141" y="82" width="18" height="34" rx="6" /><rect x="143" y="114" width="6" height="20" /><rect x="151" y="114" width="6" height="20" /></g>
    <rect x="196" y="104" width="74" height="26" rx="8" fill={mix([15, 15, 15], [196, 63, 82], v)} />
    <rect width="300" height="170" fill="#e6e6e6" opacity={0.85 * fog} />
  </g>;
}

export function S3Imaging(_: WidgetProps) {
  const [light, setLight] = useState(1);
  const [fog, setFog] = useState(0);
  const v = light * (1 - 0.9 * fog);
  const qs = [
    { q: '有没有人？', rgb: v > 0.35, ir: true },
    { q: '车是什么颜色？', rgb: v > 0.35, ir: false },
    { q: '路牌写了什么？', rgb: v > 0.5, ir: false },
  ];
  const rgbOk = qs.filter(x => x.rgb).length;
  const feedback = rgbOk === 3
    ? '光线充足：可见光相机三题都能答，热像相机只能答“有没有人”，它拍不到颜色和字。'
    : rgbOk === 0
      ? `${light < 0.4 ? '没有光可以反射' : '雾把可见光散射掉了'}：可见光相机一题也答不了；热像相机照样看到人，因为它拍的是人体自己发出的热。`
      : '可见光正在变弱：细小的字最先看不清，颜色和人还勉强可辨；热像画面几乎不变。';
  const sky = mix([24, 31, 46], [205, 228, 245], light);
  const rayO = Math.max(0, v);
  const heatO = 1 - 0.15 * fog;
  return <div className="dv-page dv-s2">
    <div className="dv-s2-left">
      <svg viewBox="0 0 820 440" width="820" height="440" role="img" aria-label="街景：太阳或路灯的光被物体反射进可见光相机，人体发出的热辐射进入热像相机">
        <rect width="820" height="440" fill={sky} />
        <circle cx="720" cy="70" r="34" fill={mix([60, 66, 80], [255, 209, 102], light)} />
        <rect y="330" width="820" height="110" fill={mix([30, 32, 36], [150, 156, 160], light)} />
        <path d="M0 330 H820" stroke={mix([60, 60, 60], [210, 210, 210], light)} strokeWidth="4" />
        {/* reflected light: source → object → visible camera */}
        <g stroke="#e3b33d" strokeWidth="5" fill="none" opacity={rayO} strokeLinecap="round">
          <path d="M700 90 L360 190" strokeDasharray="14 10" /><path d="M700 92 L520 230" strokeDasharray="14 10" /><path d="M705 100 L640 300" strokeDasharray="14 10" />
          <path d="M360 200 L196 252" /><path d="M515 240 L198 254" /><path d="M630 305 L198 256" />
        </g>
        {/* road sign */}
        <rect x="350" y="200" width="12" height="130" fill="#7a7f87" />
        <rect x="318" y="150" width="78" height="56" rx="6" fill="#ffffff" stroke={C.red} strokeWidth="6" />
        <Label x={357} y={186} size={24} anchor="middle" fill={C.ink} weight={800}>限速30</Label>
        {/* person */}
        <g><circle cx="520" cy="210" r="20" fill="#e5ae78" /><rect x="500" y="232" width="40" height="64" rx="12" fill="#5f7f6c" /><rect x="504" y="292" width="13" height="40" fill="#3c4b5f" /><rect x="523" y="292" width="13" height="40" fill="#3c4b5f" /></g>
        {/* car */}
        <g><path d="M580 300 Q590 262 640 258 L700 258 Q740 262 756 300 Z" fill={C.red} /><rect x="566" y="296" width="206" height="30" rx="10" fill={C.red} /><circle cx="610" cy="328" r="16" fill="#222" /><circle cx="730" cy="328" r="16" fill="#222" /></g>
        <rect width="820" height="440" fill="#0d1320" opacity={(1 - light) * 0.6} />
        <rect width="820" height="440" fill="#e8e8e8" opacity={0.75 * fog} />
        {/* emitted heat: person → thermal camera */}
        <g stroke={C.orange} strokeWidth="5" fill="none" opacity={heatO} strokeLinecap="round">
          <path d="M498 252 q-30 -14 -60 0 t-60 0 t-60 0 t-60 0 t-60 0 L198 296" />
          <path d="M500 272 q-30 -14 -60 0 t-60 0 t-60 0 t-60 0 t-60 0 L198 298" />
        </g>
        <SensorRig x={110} y={230} />
        <Label x={24} y={44} size={28} fill={light > 0.5 ? C.ink : '#ffffff'} weight={700}>黄线：反射的可见光　橙线：人体发出的热辐射</Label>
      </svg>
      <div className="dv-row dv-s2-sliders">
        <label className="dv-row"><span className="dv-text">光照</span>
          <input type="range" min={0} max={1} step={0.05} value={light} onChange={e => setLight(Number(e.target.value))} aria-valuetext={light > 0.66 ? '白天' : light > 0.33 ? '黄昏' : '夜晚'} />
          <b className="dv-text dv-s2-val">{light > 0.66 ? '白天' : light > 0.33 ? '黄昏' : '夜晚'}</b></label>
        <label className="dv-row"><span className="dv-text">雾</span>
          <input type="range" min={0} max={1} step={0.05} value={fog} onChange={e => setFog(Number(e.target.value))} aria-valuetext={`${Math.round(fog * 100)}%`} />
          <b className="dv-text dv-s2-val">{Math.round(fog * 100)}%</b></label>
      </div>
    </div>
    <div className="dv-s2-right">
      <div className="dv-row dv-s2-previews">
        <figure><svg viewBox="0 0 300 170" width="290" height="164" role="img" aria-label="可见光相机预览"><Street v={v} fog={fog} /></svg><figcaption className="dv-text">可见光相机</figcaption></figure>
        <figure><svg viewBox="0 0 300 170" width="290" height="164" role="img" aria-label="热像相机预览"><Street v={v} fog={fog} thermal /></svg><figcaption className="dv-text">热像相机</figcaption></figure>
      </div>
      <table className="dv-check">
        <thead><tr><th className="dv-text">问题</th><th className="dv-text">可见光</th><th className="dv-text">热像</th></tr></thead>
        <tbody>{qs.map(x => <tr key={x.q}><td className="dv-text">{x.q}</td>
          <td className={x.rgb ? 'is-ok' : 'is-no'}>{x.rgb ? '能答' : '答不了'}</td>
          <td className={x.ir ? 'is-ok' : 'is-no'}>{x.ir ? '能答' : '答不了'}</td></tr>)}</tbody>
      </table>
      <p className="dv-text" aria-live="polite">{feedback}</p>
    </div>
  </div>;
}
