import React, { useCallback, useRef, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const W = 560;
const H = 420;
const origin: [number, number] = [190, 268];
const realAngle = Math.atan2(-110, 250);
const realTip: [number, number] = [origin[0] + 250, origin[1] - 110];


function L({ x, y, w, size = 22, fill = '#68778f', anchor = 'start', weight = 400, children }: {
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

function gauss(mean: number, sd: number, height: number) {
  const pts: string[] = [];
  for (let x = 0; x <= 460; x += 4) {
    const y = 168 - height * Math.exp(-((x - mean) ** 2) / (2 * sd * sd));
    pts.push(`${pts.length ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function Ch2Velocity(_props: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [offset, setOffset] = useState(42);
  const [len, setLen] = useState(0.85);
  const dragRef = useRef(false);

  const angle = realAngle + (offset * Math.PI) / 180;
  const twinTip: [number, number] = [origin[0] + 250 * len * Math.cos(angle), origin[1] + 250 * len * Math.sin(angle)];
  const dx = realTip[0] - twinTip[0];
  const dy = realTip[1] - twinTip[1];
  const dv = Math.hypot(dx, dy) / 250;
  const overlap = clamp(1 - dv * 1.25, 0, 1);
  const tone = dv > 0.55 ? 'is-warning' : dv > 0.2 ? 'is-mid' : 'is-success';
  const feedback =
    dv > 0.55
      ? `两支箭头方向不一致：|Δv| = ${dv.toFixed(2)}，还要继续整流。`
      : dv > 0.2
        ? `速度差在缩小：|Δv| = ${dv.toFixed(2)}，两条分布开始重合。`
        : `速度一致，|Δv| ≈ ${dv.toFixed(2)}：分布对齐，整流梯度趋近 0。`;

  const move = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const box = svg.getBoundingClientRect();
    const x = ((clientX - box.left) / box.width) * W;
    const y = ((clientY - box.top) / box.height) * H;
    const vx = x - origin[0];
    const vy = y - origin[1];
    const a = Math.atan2(vy, vx) - realAngle;
    const deg = clamp((a * 180) / Math.PI, -60, 60);
    setOffset(Math.round(deg));
    setLen(clamp(Math.hypot(vx, vy) / 250, 0.5, 1.3));
  }, []);

  return (
    <div className="ppt-layout tf-split">
      <div className="tf-scene tf-velocity-scene">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={`真实速度与孪生速度的夹角 ${offset} 度，速度差 ${dv.toFixed(2)}`}
          onPointerDown={(e) => { dragRef.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX, e.clientY); }}
          onPointerMove={(e) => { if (dragRef.current) move(e.clientX, e.clientY); }}
          onPointerUp={() => { dragRef.current = false; }}
          onPointerCancel={() => { dragRef.current = false; }}
        >
          <rect width={W} height={H} rx="22" fill="#faf7f0" />
          <rect y="330" width={W} height="90" fill="#f1ece0" />
          <L x={24} y={40} w={430} size={21}>同一个采样点 x_t 上的两支速度</L>

          <circle cx={origin[0]} cy={origin[1]} r="9" fill="#21324a" />
          <L x={origin[0] - 18} y={origin[1] + 34} w={80} size={23} fill="#21324a">x_t</L>
          <line x1={origin[0]} y1={origin[1]} x2={realTip[0]} y2={realTip[1]} stroke="#27446e" strokeWidth="10" strokeLinecap="round" />
          <L x={realTip[0] - 74} y={realTip[1] - 18} w={110} size={23} fill="#27446e">v_real</L>
          <line x1={origin[0]} y1={origin[1]} x2={twinTip[0]} y2={twinTip[1]} stroke="#7c3aed" strokeWidth="8" strokeLinecap="round" strokeDasharray="12 7" />
          <L x={twinTip[0] - 20} y={twinTip[1] + 42} w={110} size={23} fill="#7c3aed">v_fake</L>
          <line x1={twinTip[0]} y1={twinTip[1]} x2={realTip[0]} y2={realTip[1]} stroke="#f07e47" strokeWidth={6 + dv * 12} strokeLinecap="round" />
          <circle cx={twinTip[0]} cy={twinTip[1]} r="16" fill="#fff" stroke="#f07e47" strokeWidth="6" style={{ cursor: 'grab' }} />
          <L x={(twinTip[0] + realTip[0]) / 2 - 34} y={(twinTip[1] + realTip[1]) / 2 - 22} w={70} size={25} fill="#f07e47">Δv</L>
        </svg>
        <div className="tf-scene-hint">拖动橙色圆点：改变孪生分支的速度方向与大小。</div>
      </div>
      <aside className="tf-side">
        <div className="tf-velocity-curves">
          <svg viewBox="0 0 460 190" role="img" aria-label={`真实分布与孪生分布的重合程度 ${Math.round(overlap * 100)}%`}>
            <line x1="10" y1="172" x2="450" y2="172" stroke="#d7deea" strokeWidth="3" />
            <path d={gauss(200, 54, 120)} fill="none" stroke="#228d5c" strokeWidth="6" />
            <path d={gauss(200 + dv * 150, 54, 120)} fill="none" stroke="#7c3aed" strokeWidth="5" strokeDasharray="10 7" />
            <L x={18} y={26} w={130} size={21} fill="#228d5c">p_real</L>
            <L x={356} y={26} w={130} size={21} fill="#7c3aed">p_fake</L>
          </svg>
        </div>
        <div className="tf-formula">
          <div className="tf-formula-line tf-formula-small">
            <SymbolHint meaning="Δv：真实分支速度与孪生分支速度之差。">Δv</SymbolHint>
            {' = '}
            <SymbolHint meaning="v_real(x_t, t)：真实分支在时刻 t 的速度场，即 F_θ(x_t, t)。">v<sub>real</sub>(x<sub>t</sub>, t)</SymbolHint>
            {' − '}
            <SymbolHint meaning="v_fake(x_t, −t)：同一网络在负时间条件 −t 下的速度场。">v<sub>fake</sub>(x<sub>t</sub>, −t)</SymbolHint>
          </div>
        </div>
        <div className="tf-readout"><span>速度差 |Δv|</span><b>{dv.toFixed(2)}</b></div>
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">由 KL 梯度推来（Eq. 6–7）</div>
          <small>∇<sub>θ</sub>D<sub>KL</sub> = 𝔼[−(1−t)/t·Δv·∂x<sub>t</sub>/∂θ]，在线性输运 α(t)=t、γ(t)=1−t 下成立。分布曲线按 |Δv| 示意。</small>
        </div>
      </aside>
    </div>
  );
}
