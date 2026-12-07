import React, { useMemo, useRef, useState } from 'react';
import type { WidgetProps } from './registry';

function L({ x, y, w, size = 20, fill = '#68778f', anchor = 'middle', weight = 500, children }: {
  x: number; y: number; w: number; size?: number; fill?: string;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode;
}) {
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const align = anchor === 'middle' ? 'center' : anchor;
  return (
    <foreignObject x={left} y={y - size} width={w} height={size * 1.8}>
      <div style={{ font: `${weight} ${size}px/1.28 system-ui, sans-serif`, color: fill, textAlign: align as 'left' | 'center' | 'right' }}>{children}</div>
    </foreignObject>
  );
}

/** Table 4 (RealSR). Index 0 = baseline (no injection), 1–5 = strength 0.1–0.5. */
const LF_PSNR = [26.2542, 26.2905, 26.3066, 26.3221, 26.3377, 26.3448];
const LF_SSIM = [0.7498, 0.7506, 0.7513, 0.752, 0.7526, 0.7532];
const HF_MUSIQ = [69.361, 69.645, 69.8562, 70.012, 70.1132, 70.1617];
const HF_MANIQA = [0.658, 0.6639, 0.6692, 0.6737, 0.6774, 0.6803];

const interp = (arr: number[], v: number) => {
  const t = Math.max(0, Math.min(5, v * 10));
  const i = Math.floor(t);
  const f = t - i;
  return arr[i] + (arr[Math.min(5, i + 1)] - arr[i]) * f;
};

function Chart({ series, color, value, label, unit }: {
  series: number[]; color: string; value: number; label: string; unit: string;
}) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const W = 250;
  const H = 118;
  const px = (i: number) => 54 + (i / 5) * (W - 74);
  const py = (v: number) => H - 26 - ((v - min) / (max - min || 1)) * (H - 52);
  const path = series.map((v, i) => `${i ? 'L' : 'M'}${px(i)} ${py(v)}`).join(' ');
  return (
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', width: '100%' }} role="img" aria-label={`${label} 曲线`}>
        <rect width={W} height={H} rx="10" fill="#fff" stroke="#d7deea" />
        <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
        {series.map((v, i) => <circle key={i} cx={px(i)} cy={py(v)} r="3" fill={color} opacity="0.55" />)}
        <circle cx={px(Math.max(0, Math.min(5, value * 10)))} cy={py(value)} r="7" fill="#fff" stroke={color} strokeWidth="3" />
        <line x1={px(0)} y1={py(max)} x2={px(5)} y2={py(max)} stroke="#e5eaf2" strokeWidth="1.5" />
        <line x1={px(0)} y1={py(min)} x2={px(5)} y2={py(min)} stroke="#e5eaf2" strokeWidth="1.5" />
        <L x={4} y={py(max) + 5} w={48} size={13} anchor="start">{max.toFixed(2)}</L>
        <L x={4} y={py(min) + 5} w={48} size={13} anchor="start">{min.toFixed(2)}</L>
        <L x={px(0)} y={H - 4} w={40} size={14} anchor="middle">0</L>
        <L x={px(2)} y={H - 4} w={40} size={14} anchor="middle">0.2</L>
        <L x={px(4)} y={H - 4} w={40} size={14} anchor="middle">0.4</L>
        <L x={W / 2} y={13} w={W - 12} size={16} fill="#21324a" weight={700}>{label}</L>
      </svg>
    </div>
  );
}

export function Ch4Band(_props: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [rc, setRc] = useState(0.55);
  const [lf, setLf] = useState(0.2);
  const [hf, setHf] = useState(0.2);
  const dragging = useRef(false);

  const psnr = interp(LF_PSNR, lf);
  const ssim = interp(LF_SSIM, lf);
  const musiq = interp(HF_MUSIQ, hf);
  const manqa = interp(HF_MANIQA, hf);

  const rings = useMemo(() => Array.from({ length: 26 }, (_, i) => i / 25), []);
  const maxR = 200;

  const tone = hf > 0.3 && lf <= 0.2 ? 'is-warning' : lf > 0.3 && hf <= 0.2 ? 'is-warning' : 'is-mid';
  const feedback =
    lf >= 0.4 && hf <= 0.2
      ? `反差压满：PSNR ${psnr.toFixed(2)}、SSIM ${ssim.toFixed(3)} 最高。`
      : hf >= 0.4 && lf <= 0.2
        ? `锐化压满：MANIQA ${manqa.toFixed(3)} 最高，PSNR 掉到 ${psnr.toFixed(2)}。`
        : lf > 0.2 && hf > 0.2
          ? '两张一起上：Table 8 的 26.02 / 0.6681，是折中。'
          : '默认 (0.2, 0.2)：结构稳住，纹理略提。';

  return (
    <div className="fd-split">
      <div className="fd-stage">
        <svg
          ref={svgRef}
          viewBox="0 0 760 560"
          role="group"
          aria-label={`频谱截止半径 ${rc.toFixed(2)}，低频强度 ${lf.toFixed(1)}，高频强度 ${hf.toFixed(1)}`}
          style={{ touchAction: 'none', cursor: dragging.current ? 'grabbing' : 'grab' }}
          onPointerDown={(e) => {
            dragging.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragging.current || !svgRef.current) return;
            const r = svgRef.current.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 760 - 380;
            const y = ((e.clientY - r.top) / r.height) * 560 - 280;
            const d = Math.hypot(x, y) / maxR;
            setRc(Math.max(0.2, Math.min(0.9, d)));
          }}
          onPointerUp={() => { dragging.current = false; }}
          onPointerCancel={() => { dragging.current = false; }}
        >
          <rect width="760" height="560" rx="24" fill="#eef1e6" />
          <rect y="496" width="760" height="64" fill="#cfdcc4" />
          <g transform="translate(380 280)">
            {rings.map((t, i) => {
              const r = 20 + t * (maxR - 20);
              const isLF = r <= rc * maxR;
              return (
                <circle
                  key={i}
                  r={r}
                  fill="none"
                  stroke={isLF ? '#27446e' : '#f07e47'}
                  strokeWidth={3}
                  opacity={0.15 + 0.55 * (1 - Math.abs(t - 0.4))}
                />
              );
            })}
            <circle r={rc * maxR} fill="#27446e" opacity="0.1" />
            <circle r={rc * maxR} fill="none" stroke="#27446e" strokeWidth="4" strokeDasharray="10 8" />
            <line x1={rc * maxR} y1="0" x2={maxR + 12} y2="0" stroke="#92400e" strokeWidth="3" />
            <circle cx={rc * maxR} cy="0" r="13" fill="#fff" stroke="#92400e" strokeWidth="4" />
            <L x={-70} y={-48} w={240} size={18} fill="#1d3557" weight={700}>ΔLP 低频（内圈）</L>
            <L x={maxR + 22} y={-4} w={220} size={18} fill="#8a4415" weight={700} anchor="start">ΔHP 高频（外圈）</L>
            <L x={0} y={maxR - 8} w={260} size={18} fill="#92400e">截止半径 r_c = {rc.toFixed(2)}</L>
          </g>
          <L x={380} y={44} w={600} size={22} fill="#21324a" weight={700}>潜变量的频谱：一条界限分出结构与纹理</L>
          <L x={380} y={524} w={680} size={18} fill="#68778f">截止半径是教学旋钮：论文用固定 Butterworth 滤波器，未给截止频率。</L>
        </svg>
      </div>

      <aside className="fd-side" style={{ gap: 8 }}>
        <div className="fd-overline">两张滤片的强度</div>
        <div className="fd-bar" style={{ gridTemplateColumns: '150px minmax(0, 1fr) 60px' }}>
          <span>低频 ΔLP</span>
          <span className="fd-bar-track"><span className="fd-bar-fill" style={{ width: `${(lf / 0.5) * 100}%`, background: 'var(--blue)' }} /></span>
          <b>{lf.toFixed(1)}</b>
        </div>
        <div className="fd-bar" style={{ gridTemplateColumns: '150px minmax(0, 1fr) 60px' }}>
          <span>高频 ΔHP</span>
          <span className="fd-bar-track"><span className="fd-bar-fill" style={{ width: `${(hf / 0.5) * 100}%`, background: 'var(--orange)' }} /></span>
          <b>{hf.toFixed(1)}</b>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Chart series={LF_PSNR} color="#27446e" value={psnr} label="PSNR ↑" unit="dB" />
          <Chart series={HF_MANIQA} color="#f07e47" value={manqa} label="MANIQA ↑" unit="" />
        </div>
        <label className="fd-control">
          <span>低频强度 lf_alpha<b>{lf.toFixed(1)}</b></span>
          <input type="range" min={0} max={0.5} step={0.1} value={lf} aria-label="低频注入强度" onChange={(e) => setLf(Number(e.target.value))} />
        </label>
        <label className="fd-control">
          <span>高频强度 hf_beta<b>{hf.toFixed(1)}</b></span>
          <input type="range" min={0} max={0.5} step={0.1} value={hf} aria-label="高频注入强度" onChange={(e) => setHf(Number(e.target.value))} />
        </label>
        <p className={`fd-feedback ${tone}`}>{feedback}</p>
        <p className="fd-note">曲线点取自 Table 4；两档独立，论文未报联合取值。</p>
      </aside>
    </div>
  );
}
