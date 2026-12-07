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

type Key = 'FiDeSR' | 'PiSA-SR' | 'OSEDiff' | 'SinSR' | 'AddSR' | 'PASD' | 'SeeSR' | 'DiffBIR' | 'StableSR';
type Metric = 'lpips' | 'manqa' | 'psnr' | 'fid';
type Set = 'DRealSR' | 'RealSR' | 'DIV2K';

const META: Record<Key, { steps: string; time: number; params: number }> = {
  FiDeSR: { steps: '1 步', time: 0.078, params: 1.29 },
  'PiSA-SR': { steps: '1 步', time: 0.057, params: 1.3 },
  OSEDiff: { steps: '1 步', time: 0.087, params: 1.77 },
  SinSR: { steps: '1 步', time: 0.097, params: 0.18 },
  AddSR: { steps: '4 步', time: 0.76, params: 2.28 },
  PASD: { steps: '20 步', time: 2.1, params: 2.31 },
  SeeSR: { steps: '50 步', time: 3.3, params: 2.51 },
  DiffBIR: { steps: '50 步', time: 2.04, params: 1.68 },
  StableSR: { steps: '200 步', time: 7.52, params: 1.56 },
};

const DATA: Record<Set, Record<Key, { psnr: number; lpips: number; manqa: number; fid: number }>> = {
  DRealSR: {
    StableSR: { psnr: 27.93, lpips: 0.3306, manqa: 0.5569, fid: 147.48 },
    SeeSR: { psnr: 28.14, lpips: 0.3141, manqa: 0.6016, fid: 146.98 },
    DiffBIR: { psnr: 25.9, lpips: 0.4669, manqa: 0.6221, fid: 180.34 },
    PASD: { psnr: 29.17, lpips: 0.3176, manqa: 0.4683, fid: 143.08 },
    AddSR: { psnr: 26.62, lpips: 0.3695, manqa: 0.5993, fid: 167.69 },
    OSEDiff: { psnr: 27.92, lpips: 0.2967, manqa: 0.5898, fid: 135.45 },
    SinSR: { psnr: 28.34, lpips: 0.3705, manqa: 0.4912, fid: 175.96 },
    'PiSA-SR': { psnr: 28.32, lpips: 0.296, manqa: 0.6161, fid: 130.48 },
    FiDeSR: { psnr: 28.9, lpips: 0.2836, manqa: 0.6239, fid: 127.97 },
  },
  RealSR: {
    StableSR: { psnr: 24.73, lpips: 0.305, manqa: 0.6259, fid: 130.43 },
    SeeSR: { psnr: 25.21, lpips: 0.3004, manqa: 0.6435, fid: 125.09 },
    DiffBIR: { psnr: 24.83, lpips: 0.365, manqa: 0.6502, fid: 130.52 },
    PASD: { psnr: 26.63, lpips: 0.2869, manqa: 0.539, fid: 124.52 },
    AddSR: { psnr: 22.54, lpips: 0.3867, manqa: 0.6751, fid: 156.68 },
    OSEDiff: { psnr: 25.15, lpips: 0.3194, manqa: 0.6335, fid: 123.49 },
    SinSR: { psnr: 26.29, lpips: 0.3194, manqa: 0.542, fid: 134.27 },
    'PiSA-SR': { psnr: 25.5, lpips: 0.2672, manqa: 0.6551, fid: 124.18 },
    FiDeSR: { psnr: 26.02, lpips: 0.2626, manqa: 0.6681, fid: 109.68 },
  },
  DIV2K: {
    StableSR: { psnr: 23.27, lpips: 0.3106, manqa: 0.6178, fid: 24.43 },
    SeeSR: { psnr: 23.73, lpips: 0.3193, manqa: 0.62, fid: 25.8 },
    DiffBIR: { psnr: 23.14, lpips: 0.3669, manqa: 0.644, fid: 32.71 },
    PASD: { psnr: 24.41, lpips: 0.3794, manqa: 0.5362, fid: 31.53 },
    AddSR: { psnr: 22.38, lpips: 0.3815, manqa: 0.63, fid: 35.07 },
    OSEDiff: { psnr: 23.72, lpips: 0.2942, manqa: 0.6131, fid: 26.33 },
    SinSR: { psnr: 24.4, lpips: 0.3244, manqa: 0.5393, fid: 35.59 },
    'PiSA-SR': { psnr: 23.87, lpips: 0.2823, manqa: 0.6375, fid: 25.09 },
    FiDeSR: { psnr: 24.33, lpips: 0.2678, manqa: 0.6384, fid: 23.3 },
  },
};

const METRICS: { key: Metric; label: string; digits: number }[] = [
  { key: 'lpips', label: 'LPIPS↓', digits: 4 },
  { key: 'manqa', label: 'MANIQA↑', digits: 3 },
  { key: 'psnr', label: 'PSNR↑', digits: 2 },
  { key: 'fid', label: 'FID↓', digits: 1 },
];

const ORDER: Key[] = ['FiDeSR', 'PiSA-SR', 'OSEDiff', 'SinSR', 'AddSR', 'PASD', 'SeeSR', 'DiffBIR', 'StableSR'];

export function Ch5Speed(_props: WidgetProps) {
  const [set, setSet] = useState<Set>('DRealSR');
  const [metric, setMetric] = useState<Metric>('lpips');
  const [sel, setSel] = useState<Key>('FiDeSR');
  const m = METRICS.find(x => x.key === metric)!;

  const chart = useMemo(() => {
    const rows = ORDER.map(k => ({ key: k, v: DATA[set][k][metric], t: META[k].time }));
    const lo = Math.min(...rows.map(r => r.v));
    const hi = Math.max(...rows.map(r => r.v));
    const pad = (hi - lo) * 0.16 || 0.1;
    const x0 = Math.log10(0.05);
    const x1 = Math.log10(8);
    const W = 960;
    const H = 480;
    const px = (t: number) => 96 + ((Math.log10(t) - x0) / (x1 - x0)) * (W - 150);
    const py = (v: number) => H - 74 - ((v - (lo - pad)) / ((hi + pad) - (lo - pad))) * (H - 150);
    return { rows, px, py, W, H, lo: lo - pad, hi: hi + pad };
  }, [set, metric]);

  const cur = DATA[set][sel];
  const feedback = `${META[sel].steps} · ${META[sel].time} s · ${set} ${m.label} ${cur[metric].toFixed(m.digits)}`;

  return (
    <div className="fd-split-wide fd-split">
      <div className="fd-stage">
        <svg viewBox={`0 0 ${chart.W} ${chart.H}`} role="group" aria-label={`${set} 上推理时间与 ${m.label} 的散点图`}>
          <rect width={chart.W} height={chart.H} rx="24" fill="#eef1e6" />
          <rect x={chart.px(0.05)} y="44" width={chart.px(0.12) - chart.px(0.05)} height={chart.H - 120} fill="#cfdcc4" opacity="0.45" />
          <L x={(chart.px(0.05) + chart.px(0.12)) / 2} y={chart.H - 96} w={220} size={18} fill="#186245" weight={700}>单步区</L>

          <line x1="96" y1={chart.H - 74} x2={chart.W - 46} y2={chart.H - 74} stroke="#d7deea" strokeWidth="2" />
          <line x1="96" y1="44" x2="96" y2={chart.H - 74} stroke="#d7deea" strokeWidth="2" />
          {[0, 0.5, 1].map(f => {
            const v = chart.lo + (chart.hi - chart.lo) * f;
            return (
              <g key={f}>
                <line x1="96" y1={chart.py(v)} x2={chart.W - 46} y2={chart.py(v)} stroke="#dbe3d4" strokeWidth="2" />
                <L x={86} y={chart.py(v) + 7} w={84} size={15} anchor="end">{v.toFixed(m.digits)}</L>
              </g>
            );
          })}
          {[0.06, 0.1, 0.3, 1, 3, 8].map(t => (
            <g key={t}>
              <line x1={chart.px(t)} y1={chart.H - 74} x2={chart.px(t)} y2={chart.H - 70} stroke="#9fb0c8" strokeWidth="2" />
              <L x={chart.px(t)} y={chart.H - 44} w={80} size={16}>{t} s</L>
            </g>
          ))}

          {chart.rows.map(r => {
            const isSel = r.key === sel;
            return (
              <g key={r.key} onClick={() => setSel(r.key)} style={{ cursor: 'pointer' }}>
                <circle cx={chart.px(r.t)} cy={chart.py(r.v)} r={isSel ? 13 : 8}
                  fill={r.key === 'FiDeSR' ? '#228d5c' : '#27446e'}
                  stroke={isSel ? '#21324a' : '#fff'} strokeWidth={isSel ? 3 : 2} opacity={isSel ? 1 : 0.72} />
                <circle cx={chart.px(r.t)} cy={chart.py(r.v)} r="22" fill="transparent" />
              </g>
            );
          })}
          <L x={chart.px(META[sel].time)} y={chart.py(DATA[set][sel][metric]) - 30} w={220} size={20} fill={sel === 'FiDeSR' ? '#186245' : '#1d3557'} weight={700}>{sel}</L>
          <L x={chart.W / 2} y={chart.H - 12} w={520} size={18}>推理时间（对数轴，越低越快）· {set}</L>
          <L x={96} y={40} w={300} size={18} anchor="start">{m.label}</L>
        </svg>
        <div className="fd-hint">点圆点：位置是真实表值。</div>
      </div>

      <aside className="fd-side" style={{ gap: 6 }}>
        <div className="fd-tags">
          {(['DRealSR', 'RealSR', 'DIV2K'] as Set[]).map(s => (
            <button key={s} className={`fd-tag ${set === s ? 'is-active' : ''}`} onClick={() => setSet(s)} aria-pressed={set === s}>{s}</button>
          ))}
        </div>
        <div className="fd-tags">
          {METRICS.map(x => (
            <button key={x.key} className={`fd-tag ${metric === x.key ? 'is-on' : ''}`} onClick={() => setMetric(x.key)} aria-pressed={metric === x.key}>{x.label}</button>
          ))}
        </div>
        {ORDER.map(k => (
          <button
            key={k}
            onClick={() => setSel(k)}
            className="fd-readout"
            style={{ background: 'none', border: 'none', borderBottom: '1px dashed var(--fd-line)', textAlign: 'left', width: '100%', cursor: 'pointer', padding: 0, lineHeight: 1.12 }}
            aria-pressed={sel === k}
          >
            <span style={{ color: sel === k ? 'var(--blue)' : 'var(--fd-muted)', fontWeight: sel === k ? 800 : 500 }}>{k} · {META[k].steps}</span>
            <b>{DATA[set][k][metric].toFixed(m.digits)}</b>
          </button>
        ))}
        <p className={`fd-feedback ${sel === 'FiDeSR' ? 'is-success' : 'is-mid'}`}>{feedback}</p>
      </aside>
    </div>
  );
}
