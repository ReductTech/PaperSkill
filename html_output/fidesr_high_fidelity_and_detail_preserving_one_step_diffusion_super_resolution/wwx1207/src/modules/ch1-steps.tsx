import React, { useMemo, useState } from 'react';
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

const TIERS = [
  { method: 'FiDeSR', steps: 1, seconds: 0.078, lpips: 0.2836, layers: 2, label: '1 步' },
  { method: 'AddSR', steps: 4, seconds: 0.76, lpips: 0.3695, layers: 3, label: '4 步' },
  { method: 'PASD', steps: 20, seconds: 2.1, lpips: 0.3176, layers: 4, label: '20 步' },
  { method: 'SeeSR', steps: 50, seconds: 3.3, lpips: 0.3141, layers: 5, label: '50 步' },
  { method: 'StableSR', steps: 200, seconds: 7.52, lpips: 0.3306, layers: 6, label: '200 步' },
];

const FEEDBACK = [
  '0.078 s 就能出片，可纹理只有两层——这就是一步法站的位置。',
  '0.76 s：纹理多一层，结构仍会歪，代价已经是 10 倍。',
  '2.10 s：纹理明显回来，但时间是 27 倍，且感知指标并未随之变好。',
  '3.30 s：细节最足的一档，42 倍时间；LPIPS 仍高于一步法。',
  '7.52 s：96 倍时间换来更厚的纹理，边缘反而更容易过火。',
];

function Print({ x, y, layers, tone, active }: { x: number; y: number; layers: number; tone: string; active: boolean }) {
  const w = 150;
  const h = 118;
  const barbs: React.ReactNode[] = [];
  for (let s = 0; s < 3; s++) {
    const sx = x + (w * (s + 1)) / 4;
    for (let k = 0; k < layers * 2; k++) {
      const by = y + 18 + (k * (h - 34)) / (layers * 2);
      const dir = k % 2 ? 1 : -1;
      barbs.push(<path key={`${s}-${k}`} d={`M${sx} ${by} q${dir * 13} ${-4} ${dir * 24} ${-8}`} stroke={tone} strokeWidth="1.6" opacity="0.55" fill="none" />);
    }
    barbs.push(<path key={`sp${s}`} d={`M${sx} ${y + 12} L${sx + 2} ${y + h - 14}`} stroke={tone} strokeWidth="2" opacity="0.7" fill="none" />);
  }
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx="5" fill="#e3e0d2" />
      <rect x={x} y={y} width={w} height={h} rx="4" fill="#fbfaf4" />
      <rect x={x} y={y} width={w} height={h} rx="4" fill="none" stroke={active ? '#27446e' : '#e0ddcf'} strokeWidth={active ? 4 : 2} />
      <g clipPath={`url(#clip-${x})`}>{barbs}</g>
      <clipPath id={`clip-${x}`}><rect x={x} y={y} width={w} height={h} rx="4" /></clipPath>
    </g>
  );
}

export function Ch1Steps(_props: WidgetProps) {
  const [tier, setTier] = useState(0);
  const cur = TIERS[tier];
  const maxSeconds = TIERS[TIERS.length - 1].seconds;
  const width = useMemo(() => Math.max(6, (Math.log10(cur.seconds * 1000) / Math.log10(maxSeconds * 1000)) * 100), [cur]);

  return (
    <div className="fd-split">
      <div className="fd-stage">
        <svg viewBox="0 0 880 560" role="group" aria-label={`当前档位 ${cur.label}，耗时 ${cur.seconds} 秒`}>
          <rect width="880" height="560" rx="24" fill="#eef1e6" />
          <rect y="470" width="880" height="90" fill="#cfdcc4" />
          <path d="M20 96 Q440 120 860 96" stroke="#92400e" strokeWidth="4" fill="none" opacity="0.6" />
          {TIERS.map((t, i) => {
            const x = 24 + i * 168;
            return (
              <g key={t.method}>
                <rect x={x + 71} y={92} width={10} height={16} rx="3" fill="#92400e" opacity="0.75" />
                <Print x={x} y={112} layers={t.layers} tone={i === tier ? '#27446e' : '#8b97ab'} active={i === tier} />
                <L x={x + 75} y={258} w={150} size={19} fill={i === tier ? '#1d3557' : '#68778f'} weight={700}>{t.method}</L>
                <L x={x + 75} y={284} w={150} size={17} fill="#68778f">{t.label} · {t.seconds} s</L>
                <rect x={x + 20} y={302} width={110} height={8} rx="4" fill="#d7deea" />
                <rect x={x + 20} y={302} width={22 + t.layers * 14} height={8} rx="4" fill={i === tier ? '#27446e' : '#b8c4d6'} />
                <L x={x + 75} y={330} w={150} size={16} fill="#68778f">纹理 {t.layers} 层</L>
              </g>
            );
          })}
          <L x={440} y={392} w={780} size={22} fill="#21324a" weight={700}>每张挂片是一个方法，档位越高＝试印次数越多</L>
          <L x={440} y={428} w={780} size={18} fill="#68778f">相片上的笔触层数只表示“试印次数”的示意，不是论文图像</L>
        </svg>
        <div className="fd-hint">一次曝光，还是反复试印？</div>
      </div>
      <aside className="fd-side">
        <div className="fd-overline">论文报告的真实代价</div>
        <div className="fd-readout"><span>当前方案</span><b>{cur.method}（{cur.label}）</b></div>
        <div className="fd-readout is-focal"><span>DRealSR LPIPS ↓</span><b>{cur.lpips.toFixed(4)}</b></div>
        <div className="fd-bar">
          <span>耗时</span>
          <span className="fd-bar-track"><span className="fd-bar-fill" style={{ width: `${width}%`, background: tier === 0 ? 'var(--green)' : 'var(--blue)' }} /></span>
          <b>{cur.seconds} s</b>
        </div>
        <label className="fd-control">
          <span>试印次数<b>{cur.label}</b></span>
          <input
            type="range" min={0} max={4} step={1} value={tier} aria-label="试印次数档位"
            onChange={(e) => setTier(Number(e.target.value))}
          />
        </label>
        <p className={`fd-feedback ${tier === 0 ? 'is-success' : tier === 4 ? 'is-warning' : 'is-mid'}`}>{FEEDBACK[tier]}</p>
        <p className="fd-note">耗时取 Table 6，LPIPS 取 DRealSR 的 Table 1（属于该方法，不属于步数本身）；两者不单调。</p>
      </aside>
    </div>
  );
}
