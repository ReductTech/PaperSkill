import React, { useMemo, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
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

const pt = (u: number, wobble: number): [number, number] => [
  100 + 620 * u,
  430 - 250 * u + 104 * Math.sin(3 * Math.PI * u) * wobble,
];

export function Ch3Rectify(_props: WidgetProps) {
  const [rect, setRect] = useState(20);
  const wobble = 1 - rect / 100;
  const steps = rect < 55 ? 8 : rect < 80 ? 2 : 1;
  const err = 0.42 * wobble;

  const view = useMemo(() => {
    const path = Array.from({ length: 81 }, (_, i) => pt(i / 80, wobble));
    const feet = Array.from({ length: steps * 3 }, (_, i) => pt(i / (steps * 3 - 1), wobble));
    return { path, feet };
  }, [wobble, steps]);

  const tone = steps === 1 ? 'is-success' : steps === 2 ? 'is-mid' : 'is-warning';
  const feedback =
    steps === 1
      ? `轨迹基本拉直：轨迹偏差 ${err.toFixed(2)} m，1 拍即可到位。`
      : steps === 2
        ? `接近直线：还要 2 拍，轨迹偏差 ${err.toFixed(2)} m。`
        : `路线仍然弯：需要 ${steps} 拍逐步逼近，轨迹偏差 ${err.toFixed(2)} m。`;

  return (
    <div className="ppt-layout tf-split tf-split-wide">
      <div className="tf-scene">
        <svg viewBox="0 0 900 560" role="group" aria-label={`整流强度 ${rect}%，所需拍数 ${steps}，落地偏差 ${err.toFixed(2)} 米`}>
          <rect width="900" height="560" rx="26" fill="#f3ecdf" />
          <rect y="474" width="900" height="86" fill="#e2d2b6" />
          <rect x="836" width="64" height="560" fill="#dce8f0" />
          <rect x="832" width="6" height="560" fill="#9fb6c6" />
          <path d={view.path.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="#8fa6c4" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
          {view.feet.map((p, i) => (
            <ellipse key={i} cx={p[0]} cy={p[1]} rx="12" ry="6.5" fill={steps === 1 ? '#228d5c' : '#27446e'} opacity="0.85" transform={`rotate(-18 ${p[0]} ${p[1]})`} />
          ))}
          {steps === 1 && <path d="M100 430 L720 180" stroke="#228d5c" strokeWidth="6" strokeDasharray="14 10" opacity="0.85" />}
          <circle cx="720" cy="180" r="14" fill="none" stroke="#228d5c" strokeWidth="5" />
          <L x={560} y={150} w={170} fill="#228d5c">成舞位置</L>
          <g transform="translate(100 430)" aria-hidden="true">
            <path d="M-7 -34 L-18 -6 M8 -34 L20 -4" stroke="#21324a" strokeWidth="8" strokeLinecap="round" />
            <path d="M0 -70 L0 -34" stroke="#21324a" strokeWidth="11" strokeLinecap="round" />
            <circle cy="-82" r="11" fill="#e7b27f" stroke="#21324a" strokeWidth="2" />
          </g>
          <L x={46} y={60} w={700} size={25}>脚印密度＝采样拍数　直线虚线＝1 拍落地</L>
        </svg>
      </div>
      <aside className="tf-side">
        <label className="tf-control">
          <span>整流强度<b>{rect}%</b></span>
          <input type="range" min={0} max={100} step={5} value={rect} onChange={(e) => setRect(Number(e.target.value))} />
        </label>
        <div className="tf-readout"><span>所需拍数</span><b>{steps}</b></div>
        <div className="tf-readout"><span>轨迹偏差</span><b>{err.toFixed(2)} m</b></div>
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <div className="tf-formula">
          <span className="tf-formula-lead">带 stop-gradient 的整流损失：</span>
          <div className="tf-formula-line tf-formula-small">
            <SymbolHint meaning="L_rectify：整流损失，把噪声到数据的轨迹拉直。">L<sub>rectify</sub></SymbolHint>
            {' = 𝔼‖ '}
            <SymbolHint meaning="F_θ(z,0)：从噪声直接预测到目标时间 0 的速度，即 1 步输出。">F<sub>θ</sub>(z,0)</SymbolHint>
            {' − sg['}
            <SymbolHint meaning="Δv + F_θ(z,0)：用真实与孪生的速度差修正后的目标，sg 表示不回传梯度。">Δv + F<sub>θ</sub>(z,0)</SymbolHint>
            {'] ‖'}
          </div>
        </div>
        <div className="tf-evidence">
          <div className="tf-evidence-title">这一页在教什么</div>
          <small>目标时间固定 r=0。论文的措辞是「拉直轨迹使整个积分过程能用大步长近似」；页面把弯曲度映射成「所需拍数」只为表达趋势。</small>
        </div>
      </aside>
    </div>
  );
}
