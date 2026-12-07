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

const PAPER = { x: 60, y: 56, w: 820, h: 440 };

/** Quadratic feather spine inside the print. */
function spine(t: number): [number, number] {
  const p0 = [150, 430];
  const p1 = [380, 150];
  const p2 = [770, 210];
  const x = (1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0];
  const y = (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1];
  return [x, y];
}

const SAMPLES = Array.from({ length: 60 }, (_, i) => spine(i / 59));

function distToSpine(px: number, py: number) {
  let best = 1e9;
  for (const [x, y] of SAMPLES) {
    const d = Math.hypot(px - x, py - y);
    if (d < best) best = d;
  }
  return best;
}

function hash(x: number, y: number) {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

/** Detail field D (0–1): dense on the feather spine, ~0 on the flat paste. */
function detail(px: number, py: number) {
  const d = Math.max(0, Math.min(1, 1 - distToSpine(px, py) / 82));
  return Math.min(1, d * 1.15 + hash(px * 0.05, py * 0.05) * 0.12);
}

/** Error field E (0–1): large on the barb edges, plus speckle on the flat paste. */
function errorField(px: number, py: number) {
  const d = detail(px, py);
  const edge = Math.min(1, Math.abs(d - 0.45) * 2.4);
  const speckle = d < 0.18 ? hash(px * 0.12, py * 0.12) * 0.55 : 0;
  return Math.min(1, edge * 0.9 + speckle);
}

type Mode = 'D' | 'E' | 'both';

function weightAt(px: number, py: number, mode: Mode) {
  const d = detail(px, py);
  const e = errorField(px, py);
  return mode === 'D' ? d : mode === 'E' ? e : d * e;
}

export function Ch2Weight(_props: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [panel, setPanel] = useState({ x: 420, y: 300 });
  const [mode, setMode] = useState<Mode>('both');
  const dragging = useRef(false);

  const grid = useMemo(() => {
    const cells: { x: number; y: number; w: number }[] = [];
    const step = 34;
    for (let y = PAPER.y + step / 2; y < PAPER.y + PAPER.h; y += step) {
      for (let x = PAPER.x + step / 2; x < PAPER.x + PAPER.w; x += step) {
        cells.push({ x, y, w: weightAt(x, y, mode) });
      }
    }
    return cells;
  }, [mode]);

  const stats = useMemo(() => {
    let inSum = 0;
    let inCount = 0;
    let detailSum = 0;
    let detailCount = 0;
    let flatSum = 0;
    let flatCount = 0;
    let emph = 0;
    for (const c of grid) {
      if (Math.hypot(c.x - panel.x, c.y - panel.y) <= 150) { inSum += c.w; inCount++; }
      const d = detail(c.x, c.y);
      if (d > 0.55) { detailSum += c.w; detailCount++; } else if (d < 0.15) { flatSum += c.w; flatCount++; }
      if (c.w > 0.6) emph++;
    }
    const inMean = inCount ? inSum / inCount : 0;
    const dMean = detailCount ? detailSum / detailCount : 0;
    const fMean = flatCount ? flatSum / flatCount : 0.001;
    return { inMean, ratio: dMean / Math.max(fMean, 0.001), emph: (emph / grid.length) * 100 };
  }, [grid, panel]);

  const toLocal = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 940;
    const y = ((e.clientY - r.top) / r.height) * 560;
    return {
      x: Math.max(PAPER.x + 150, Math.min(PAPER.x + PAPER.w - 150, x)),
      y: Math.max(PAPER.y + 150, Math.min(PAPER.y + PAPER.h - 150, y)),
    };
  };

  const tone = mode === 'both' && stats.ratio >= 2 ? 'is-success' : mode === 'both' ? 'is-warning' : 'is-mid';
  const feedback =
    mode === 'D'
      ? '只看细节图：平滑的相纸底也被一并加权，噪声会被一起放大。'
      : mode === 'E'
        ? '只看误差图：平坦区的小噪点被误当成难点，遮挡板在那儿也会亮。'
        : stats.ratio >= 2
          ? `遮挡板正压在羽枝最密、误差又大的位置：细节区权重是平坦区的 ${stats.ratio.toFixed(1)} 倍。`
          : '这块位置纹理稀、误差小，遮挡板几乎不起作用——把板子移到羽轴两侧试试。';

  return (
    <div className="fd-split">
      <div className="fd-stage">
        <svg
          ref={svgRef}
          viewBox="0 0 940 560"
          role="group"
          aria-label={`难度权重图，细节区权重是平坦区的 ${stats.ratio.toFixed(1)} 倍`}
          style={{ touchAction: 'none', cursor: dragging.current ? 'grabbing' : 'grab' }}
          onPointerDown={(e) => {
            const p = toLocal(e);
            if (!p) return;
            dragging.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            setPanel(p);
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return;
            const p = toLocal(e);
            if (p) setPanel(p);
          }}
          onPointerUp={() => { dragging.current = false; }}
          onPointerCancel={() => { dragging.current = false; }}
        >
          <rect width="940" height="560" rx="24" fill="#eef1e6" />
          <rect y="496" width="940" height="64" fill="#cfdcc4" />
          <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="6" fill="#fbfaf4" />
          <rect x={PAPER.x + 12} y={PAPER.y + 12} width={PAPER.w - 24} height={PAPER.h - 24} rx="4" fill="#f3f0e4" />

          {/* dodging card shadow first, so the weight field stays readable under it */}
          <circle cx={panel.x} cy={panel.y} r="150" fill="#21324a" opacity="0.07" />

          {/* W_DAW heat cells sit under the print marks */}
          {grid.map((c, i) => (
            <rect key={i} x={c.x - 17} y={c.y - 17} width={34} height={34} rx="6" fill="#f07e47" opacity={c.w < 0.12 ? 0 : 0.1 + c.w * 0.55} />
          ))}

          {/* the print itself: feather barbs and a quiet paste area */}
          <path d={SAMPLES.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} stroke="#8f9885" strokeWidth="7" fill="none" />
          {SAMPLES.map(([x, y], i) => {
            const dir = i % 2 ? 1 : -1;
            return <path key={i} d={`M${x} ${y} q${dir * 26} -6 ${dir * 54} -14`} stroke="#7d8874" strokeWidth="2.2" fill="none" opacity="0.62" />;
          })}

          {/* dodging card */}
          <g transform={`translate(${panel.x} ${panel.y})`}>
            <circle r="150" fill="none" stroke="#92400e" strokeWidth="3" strokeDasharray="10 8" opacity="0.75" />
            <path d="M0 -150 L0 -196" stroke="#92400e" strokeWidth="4" />
            <circle cy="-198" r="7" fill="#92400e" />
            <L x={0} y={-210} w={180} size={18} fill="#8a4415" weight={700}>遮挡板（拖我）</L>
          </g>

          <L x={PAPER.x + 14} y={PAPER.y - 16} w={420} size={20} fill="#68778f" anchor="start">相纸：羽枝越密，权重越高</L>
          <L x={860} y={PAPER.y + PAPER.h - 24} w={300} size={18} fill="#68778f" anchor="end">橙色越浓 = W_DAW 越大</L>
        </svg>
        <div className="fd-hint">遮挡板在哪儿，权重就落在哪儿。</div>
      </div>

      <aside className="fd-side">
        <div className="fd-overline">W_DAW = D ⊙ E</div>
        <div className="fd-tags">
          {([['D', '仅细节图 D'], ['E', '仅误差图 E'], ['both', 'D ⊙ E']] as [Mode, string][]).map(([k, label]) => (
            <button key={k} className={`fd-tag ${mode === k ? 'is-active' : ''}`} onClick={() => setMode(k)} aria-pressed={mode === k}>{label}</button>
          ))}
        </div>
        <div className="fd-readout"><span>遮挡区内平均权重</span><b>{stats.inMean.toFixed(2)}</b></div>
        <div className="fd-readout is-focal"><span>细节 / 平坦 权重比</span><b>{stats.ratio.toFixed(1)}×</b></div>
        <div className="fd-readout"><span>被强调面积（W&gt;0.6）</span><b>{stats.emph.toFixed(0)}%</b></div>
        <p className={`fd-feedback ${tone}`}>{feedback}</p>
        <p className="fd-note">D 用梯度＋局部方差近似论文的 Sobel/Laplacian/Variance 平均；权重读数是按式 (3)(7) 构造的演示量，不是论文实测图。</p>
      </aside>
    </div>
  );
}
