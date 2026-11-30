import React, { useMemo, useState } from 'react';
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

const curve = (u: number): [number, number] => [110 + 620 * u, 440 - 250 * u + 78 * Math.sin(3.4 * Math.PI * u)];

function Dancer({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <ellipse cy="10" rx="24" ry="6" fill="#21324a" opacity="0.14" />
      <path d="M-6 -34 L-18 -6 M8 -34 L20 -4" stroke="#27446e" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M0 -70 L0 -34" stroke="#27446e" strokeWidth="11" strokeLinecap="round" />
      <path d="M-18 -60 L0 -65 L19 -56" stroke="#27446e" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cy="-86" r="12" fill="#e7b27f" stroke="#27446e" strokeWidth="2" />
    </g>
  );
}

export function Ch1Cost(_props: WidgetProps) {
  const [nfe, setNfe] = useState(1);

  const model = useMemo(() => {
    const dense: [number, number][] = Array.from({ length: 121 }, (_, i) => curve(i / 120));
    const verts: [number, number][] = Array.from({ length: nfe + 1 }, (_, i) => curve(i / nfe));
    let worst = { d: 0, a: verts[0], b: verts[0] };
    for (let i = 0; i < nfe; i++) {
      const u0 = i / nfe;
      const u1 = (i + 1) / nfe;
      const ax = verts[i][0];
      const ay = verts[i][1];
      const bx = verts[i + 1][0];
      const by = verts[i + 1][1];
      for (let k = 1; k < 40; k++) {
        const u = u0 + ((u1 - u0) * k) / 40;
        const c = curve(u);
        const t = Math.max(0, Math.min(1, ((c[0] - ax) * (bx - ax) + (c[1] - ay) * (by - ay)) /
          ((bx - ax) ** 2 + (by - ay) ** 2)));
        const m: [number, number] = [ax + (bx - ax) * t, ay + (by - ay) * t];
        const d = Math.hypot(c[0] - m[0], c[1] - m[1]);
        if (d > worst.d) worst = { d, a: c, b: m };
      }
    }
    return { dense, verts, worst };
  }, [nfe]);

  const err = model.worst.d / 120;
  const tone = err > 0.25 ? 'is-warning' : err < 0.08 ? 'is-success' : 'is-mid';
  const feedback =
    err > 0.25
      ? `一大步抄近路：最远偏离真实路线 ${err.toFixed(2)} m，关键位置被跳过。`
      : err >= 0.08
        ? `折线开始贴合曲线：最远偏差降到 ${err.toFixed(2)} m。`
        : `折线几乎贴住曲线：偏差 ${err.toFixed(2)} m 进入容差，但已经花了 ${nfe} 拍。`;

  return (
    <div className="ppt-layout tf-split tf-split-wide">
      <div className="tf-scene">
        <svg viewBox="0 0 900 560" role="group" aria-label={`采样步数 ${nfe}，最远偏差 ${err.toFixed(2)} 米`}>
          <rect width="900" height="560" rx="26" fill="#f3ecdf" />
          <rect y="470" width="900" height="90" fill="#e2d2b6" />
          <rect x="836" width="64" height="560" fill="#dce8f0" />
          <rect x="832" width="6" height="560" fill="#9fb6c6" />
          <path d={model.dense.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="#9fb6c6" strokeWidth="3" strokeDasharray="9 11" />
          <path d={model.verts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="#c43f52" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
          {model.verts.slice(1, -1).map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r="7" fill="#fff" stroke="#c43f52" strokeWidth="3" />
          ))}
          <line x1={model.worst.a[0]} y1={model.worst.a[1]} x2={model.worst.b[0]} y2={model.worst.b[1]} stroke="#f07e47" strokeWidth="5" strokeDasharray="7 7" />
          <circle cx={model.worst.a[0]} cy={model.worst.a[1]} r="6" fill="#f07e47" />
          <circle cx={model.worst.b[0]} cy={model.worst.b[1]} r="6" fill="#f07e47" />
          <circle cx={curve(1)[0]} cy={curve(1)[1]} r="13" fill="none" stroke="#228d5c" strokeWidth="5" />
          <L x={560} y={curve(1)[1] + 116} w={160} fill="#228d5c">目标位置</L>
          <Dancer x={model.verts[nfe][0]} y={model.verts[nfe][1]} />
          <L x={46} y={58} w={560} size={25}>虚线＝真实轨迹　实线＝采样折线（{nfe} 段）</L>
        </svg>
        <div className="tf-scene-hint">每一段直线就是一次网络前向；段数越少，越容易抄近路。</div>
      </div>
      <aside className="tf-side">
        <div className="tf-overline">折线逼近的代价</div>
        <div className="tf-readout">
          <span>步长 Δt</span>
          <b>1 / {nfe}</b>
        </div>
        <div className="tf-readout">
          <span>最远偏差</span>
          <b>{err.toFixed(2)} m</b>
        </div>
        <label className="tf-control">
          <span>采样步数 NFE<b>{nfe}</b></span>
          <input type="range" min={1} max={8} step={1} value={nfe} onChange={(e) => setNfe(Number(e.target.value))} />
        </label>
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">同骨干、不同方法的官方 GenEval ↑</div>
          <div>SDXL 50×2：0.55 → SDXL-LCM 1-NFE：0.28</div>
          <div>PixArt-Σ 20×2：0.54 → PixArt-LCM 1-NFE：0.41</div>
          <small>偏差是按折线几何计算的演示量，不是实测误差曲线。</small>
        </div>
      </aside>
    </div>
  );
}
