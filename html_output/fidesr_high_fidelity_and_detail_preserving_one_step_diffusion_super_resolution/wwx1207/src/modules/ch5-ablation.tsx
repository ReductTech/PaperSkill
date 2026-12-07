import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';

function L({ x, y, w, size = 18, fill = '#68778f', anchor = 'middle', weight = 500, children }: {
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

type Metric = 'clipiqa' | 'niqe' | 'musiq' | 'manqa';

const METRICS: { key: Metric; label: string; digits: number }[] = [
  { key: 'clipiqa', label: 'CLIPIQA ↑', digits: 4 },
  { key: 'niqe', label: 'NIQE ↓', digits: 4 },
  { key: 'musiq', label: 'MUSIQ ↑', digits: 2 },
  { key: 'manqa', label: 'MANIQA ↑', digits: 4 },
];

const ROWS: { label: string; short: string; values: Record<Metric, number> }[] = [
  { label: '去掉 DAW 与 LRRB', short: '都去掉', values: { clipiqa: 0.6611, niqe: 4.7381, musiq: 67.6043, manqa: 0.6237 } },
  { label: '去掉 LRRB', short: '去 LRRB', values: { clipiqa: 0.6641, niqe: 4.7129, musiq: 67.628, manqa: 0.6236 } },
  { label: '去掉 DAW', short: '去 DAW', values: { clipiqa: 0.6626, niqe: 4.734, musiq: 67.9515, manqa: 0.6278 } },
  { label: '完整 FiDeSR', short: '完整', values: { clipiqa: 0.6699, niqe: 4.63, musiq: 68.2869, manqa: 0.6285 } },
];

const HF = [
  { set: 'DIV2K', base: 0.1051, lrrb: 0.1038 },
  { set: 'DRealSR', base: 0.1049, lrrb: 0.1028 },
  { set: 'RealSR', base: 0.1029, lrrb: 0.1045 },
];

export function Ch5Ablation(_props: WidgetProps) {
  const [metric, setMetric] = useState<Metric>('manqa');
  const [sel, setSel] = useState(3);
  const m = METRICS.find(x => x.key === metric)!;

  const geo = useMemo(() => {
    const vals = ROWS.map(r => r.values[metric]);
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = (hi - lo) * 0.35 || 0.01;
    const W = 720;
    const H = 470;
    const py = (v: number) => H - 96 - ((v - (lo - pad)) / ((hi + pad) - (lo - pad))) * (H - 190);
    const px = (i: number) => 132 + i * 158;
    return { vals, lo: lo - pad, hi: hi + pad, py, px, W, H };
  }, [metric]);

  const best = metric === 'niqe' ? Math.min(...geo.vals) : Math.max(...geo.vals);
  const feedback =
    metric === 'niqe'
      ? '越低越好：4.7381 → 4.7129 → 4.7340 → 4.6300。完整模型最好，但每一步增益都在千分位。'
      : metric === 'manqa'
        ? 'DAW 带来的提升（0.6237 → 0.6278）比 LRRB 更明显，但两者合起来才是最好。'
        : metric === 'musiq'
          ? 'MUSIQ 上“去 DAW”反而优于“去 LRRB”：两个模块的相对贡献随指标变化。'
          : 'CLIPIQA 上完整模型最高，但三行消融之间的差距只有 0.005 量级。';

  return (
    <div className="fd-split-even fd-split">
      <div className="fd-stage">
        <svg viewBox={`0 0 ${geo.W} ${geo.H}`} role="group" aria-label={`消融对比：${m.label}`}>
          <rect width={geo.W} height={geo.H} rx="24" fill="#eef1e6" />
          <rect y={geo.H - 66} width={geo.W} height="66" fill="#cfdcc4" />
          {[0, 0.25, 0.5, 0.75, 1].map(t => {
            const v = geo.lo + (geo.hi - geo.lo) * t;
            return (
              <g key={t}>
                <line x1="112" y1={geo.py(v)} x2={geo.W - 34} y2={geo.py(v)} stroke="#dbe3d4" strokeWidth="2" />
                <L x={96} y={geo.py(v) + 7} w={90} size={15} anchor="end">{v.toFixed(metric === 'musiq' ? 1 : 3)}</L>
              </g>
            );
          })}
          {ROWS.map((r, i) => {
            const v = r.values[metric];
            const isSel = i === sel;
            return (
              <g key={r.short} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
                <line x1={geo.px(i)} y1={geo.py(v)} x2={geo.px(i)} y2={geo.H - 96} stroke={isSel ? '#27446e' : '#c9d2c0'} strokeWidth="2" strokeDasharray="4 6" />
                <circle cx={geo.px(i)} cy={geo.py(v)} r={v === best ? 13 : 9} fill={i === 3 ? '#228d5c' : '#27446e'} opacity={isSel ? 1 : 0.7} stroke={isSel ? '#21324a' : '#fff'} strokeWidth="2.5" />
                <circle cx={geo.px(i)} cy={geo.py(v)} r="26" fill="transparent" />
                <L x={geo.px(i)} y={geo.py(v) - 26} w={140} size={17} fill={i === 3 ? '#186245' : '#1d3557'} weight={700}>{v.toFixed(m.digits)}</L>
                <L x={geo.px(i)} y={geo.H - 34} w={150} size={18} fill={isSel ? '#1d3557' : '#68778f'} weight={isSel ? 800 : 500}>{r.short}</L>
              </g>
            );
          })}
          <L x={geo.W / 2} y={34} w={520} size={20} fill="#21324a" weight={700}>DIV2K 上的四点消融（未启 LFIM）</L>
        </svg>
        <div className="fd-hint">纵轴按指标方向缩放，数值即原表。</div>
      </div>

      <aside className="fd-side" style={{ gap: 8 }}>
        <div className="fd-overline">四个配置，一个指标</div>
        <div className="fd-tags">
          {METRICS.map(x => (
            <button key={x.key} className={`fd-tag ${metric === x.key ? 'is-on' : ''}`} onClick={() => setMetric(x.key)} aria-pressed={metric === x.key}>{x.label}</button>
          ))}
        </div>
        <div className="fd-readout"><span>选中配置</span><b>{ROWS[sel].label}</b></div>
        <div className="fd-readout is-focal"><span>{m.label}</span><b>{ROWS[sel].values[metric].toFixed(m.digits)}</b></div>
        <p className={`fd-feedback ${sel === 3 ? 'is-success' : 'is-mid'}`}>{feedback}</p>

        <div className="fd-overline" style={{ marginTop: 4 }}>LRRB 的高频误差</div>
        {HF.map(r => {
          const better = r.lrrb < r.base;
          return (
            <div key={r.set} className="fd-readout" style={{ fontSize: 'var(--ppt-body-text)' }}>
              <span>{r.set}</span>
              <b style={{ color: better ? 'var(--green)' : 'var(--red)' }}>{r.base.toFixed(4)} → {r.lrrb.toFixed(4)}</b>
            </div>
          );
        })}
        <p className="fd-note">Table 3：平均改善 1.62%，但 RealSR 上反而变差（0.1029 → 0.1045）。</p>
      </aside>
    </div>
  );
}
