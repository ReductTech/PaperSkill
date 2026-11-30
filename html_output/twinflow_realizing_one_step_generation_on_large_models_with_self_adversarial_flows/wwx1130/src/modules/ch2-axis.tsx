import React, { useState } from 'react';
import type { WidgetProps } from './registry';


function L({ x, y, w, size = 24, fill = '#68778f', anchor = 'middle', weight = 400, children }: {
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

const real: [number, number][] = [[450, 470], [545, 404], [640, 306], [748, 186]];

function along(points: [number, number][], t: number): [number, number] {
  const seg = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let remain = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (remain <= seg[i] || i === seg.length - 1) {
      const f = seg[i] ? remain / seg[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f];
    }
    remain -= seg[i];
  }
  return points[points.length - 1];
}

function Dancer({ x, y, tone, ghost = false }: { x: number; y: number; tone: string; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={ghost ? 0.45 : 1} aria-hidden="true">
      <ellipse cy="11" rx="26" ry="6" fill="#21324a" opacity="0.13" />
      <path d="M-7 -36 L-20 -6 M9 -36 L22 -4" stroke={tone} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M0 -74 L0 -36" stroke={tone} strokeWidth="11" strokeLinecap="round" />
      <path d="M-19 -63 L0 -68 L20 -58" stroke={tone} strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cy="-90" r="12" fill={ghost ? '#cbb8f7' : '#e7b27f'} stroke={tone} strokeWidth="2" />
    </g>
  );
}

export function Ch2Axis(_props: WidgetProps) {
  const [t, setT] = useState(0);
  const u = Math.abs(t);
  const [rx, ry] = along(real, u);
  const mirror = (x: number) => 900 - x;
  const branch = t > 0.02 ? 'real' : t < -0.02 ? 'fake' : 'both';

  return (
    <div className="ppt-layout tf-split tf-split-wide">
      <div className="tf-scene">
        <svg viewBox="0 0 900 560" role="group" aria-label={`时间 t 等于 ${t.toFixed(2)}，${branch === 'fake' ? '孪生分支' : branch === 'real' ? '真实分支' : '两条分支在噪声平面汇合'}`}>
          <rect width="900" height="560" rx="26" fill="#f3ecdf" />
          <rect y="474" width="900" height="86" fill="#e2d2b6" />
          <rect width="450" height="474" fill="#dce8f0" opacity="0.55" />
          <rect x="444" y="0" width="14" height="474" fill="#9fb6c6" />
          <L x={259} y={52} w={430} size={25} fill="#7c3aed">镜内：t &lt; 0（自生成样本）</L>
          <L x={695} y={52} w={390} size={25} fill="#27446e">镜外：t &gt; 0（真实数据）</L>
          <path d={real.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="#27446e" strokeWidth="8" strokeLinecap="round" opacity="0.9" />
          <path d={real.map((p, i) => `${i ? 'L' : 'M'}${mirror(p[0])} ${p[1]}`).join(' ')} fill="none" stroke="#7c3aed" strokeWidth="6" strokeDasharray="13 9" strokeLinecap="round" opacity="0.75" />
          <circle cx="748" cy="186" r="12" fill="none" stroke="#228d5c" strokeWidth="5" />
          <circle cx="152" cy="186" r="12" fill="none" stroke="#7c3aed" strokeWidth="5" />
          <Dancer x={rx} y={ry} tone="#27446e" />
          {u > 0.03 && <Dancer x={mirror(rx)} y={ry} tone="#7c3aed" ghost />}
          <circle cx="450" cy="470" r="10" fill="#21324a" opacity="0.5" />
        </svg>
        <div className="tf-axis-track">
          <input aria-label="时间 t" type="range" min={-1} max={1} step={0.05} value={t} onChange={(e) => setT(Number(e.target.value))} />
          <div className="tf-axis-ticks"><span>−1</span><span>0 噪声</span><span>+1</span></div>
        </div>
      </div>
      <aside className="tf-side">
        <div className="tf-overline">时间条件 t</div>
        <div className="tf-metric">{t.toFixed(2)}</div>
        <div className="tf-branch-cards">
          <div className={`tf-branch ${branch === 'real' ? 'is-active is-real' : ''}`}>
            <strong>t &gt; 0 · 真实分支</strong>
            <span>噪声 → 舞台上的成舞（真实数据）</span>
          </div>
          <div className={`tf-branch ${branch === 'fake' ? 'is-active is-fake' : ''}`}>
            <strong>t &lt; 0 · 孪生分支</strong>
            <span>噪声 → 模型自己生成的那一版</span>
          </div>
        </div>
        <p className="tf-feedback is-mid">
          {branch === 'real'
            ? '镜外：条件 t 把噪声送到真实数据。'
            : branch === 'fake'
              ? '镜内：条件 −t 把噪声送到模型上一次的输出。'
              : 't = 0：两条轨迹共用同一个起点，也就是同一份噪声。'}
        </p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">同一网络，只换时间条件的符号</div>
          <small>论文 Sec. 3.1 与 Fig. 2(a)：时间区间由 [0,1] 扩到 [−1,1]。镜中影不是第二个模型，也不是判别器。</small>
        </div>
      </aside>
    </div>
  );
}
