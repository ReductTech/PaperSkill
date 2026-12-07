import React, { useMemo, useRef, useState } from 'react';
import type { WidgetProps } from './registry';

function L({ x, y, w, size = 20, fill = '#68778f', anchor = 'start', weight = 500, children }: {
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

const PAPER = { x: 120, y: 60, w: 520, h: 420 };

const BAND = Array.from({ length: 64 }, (_, i) => {
  const t = i / 63;
  const x = (1 - t) ** 3 * 200 + 3 * t * (1 - t) ** 2 * 180 + 3 * t * t * (1 - t) * 480 + t ** 3 * 560;
  const y = (1 - t) ** 3 * 430 + 3 * t * (1 - t) ** 2 * 200 + 3 * t * t * (1 - t) * 360 + t ** 3 * 120;
  return [x, y] as [number, number];
});

function remainingColor(v: number) {
  const g = [34, 141, 92];
  const o = [240, 126, 71];
  const r = [196, 63, 82];
  const mix = (a: number[], b: number[], t: number) => a.map((n, i) => Math.round(n + (b[i] - n) * t));
  const t = Math.max(0, Math.min(1, v));
  const c = t < 0.5 ? mix(g, o, t / 0.5) : mix(o, r, (t - 0.5) / 0.5);
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function Ch3Residual(_props: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [comp, setComp] = useState(0);
  const [strokes, setStrokes] = useState<{ x: number; y: number }[]>([]);
  const drawing = useRef(false);

  const heights = useMemo(() => {
    return BAND.map(([x, y]) => {
      let d = 0;
      for (const s of strokes) {
        const dist2 = (s.x - x) ** 2 + (s.y - y) ** 2;
        d += Math.exp(-dist2 / (2 * 26 * 26));
      }
      const corr = Math.min(1.2, d);
      const remGlobal = Math.abs(1 - comp);
      const remRefined = Math.abs(1 - comp - corr);
      return { x, y, corr, remGlobal, remRefined };
    });
  }, [strokes, comp]);

  const mseGlobal = (1 - comp) ** 2;
  const mseRefined = heights.reduce((a, h) => a + h.remRefined ** 2, 0) / heights.length;
  const coverage = heights.filter(h => h.corr > 0.4).length / heights.length;
  const offBand = strokes.length > 0 && coverage < 0.15;

  const tone = mseRefined < 0.06 ? 'is-success' : offBand ? 'is-warning' : mseGlobal > 0.2 ? 'is-bad' : 'is-mid';
  const feedback =
    mseRefined < 0.06
      ? '整条带被压到接近零：这就是 r′ = r + Δr 的稠密修正——修正量与残差位置对齐。'
      : offBand
        ? '笔都落在带外了：LRRB 的修正必须和残差出现的位置对齐，否则一点用都没有。'
        : strokes.length === 0
          ? '总补偿只有一个数：和它方向不同的偏差压不掉。现在沿红线涂一笔试试。'
          : '还在补：让绿笔沿整条带走一遍，残余会继续下降。';

  const toLocal = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 760;
    const y = ((e.clientY - r.top) / r.height) * 560;
    if (x < PAPER.x || x > PAPER.x + PAPER.w || y < PAPER.y || y > PAPER.y + PAPER.h) return null;
    return { x, y };
  };

  return (
    <div className="fd-split">
      <div className="fd-stage">
        <svg
          ref={svgRef}
          viewBox="0 0 760 560"
          role="group"
          aria-label={`局部补光：全局补偿后残余 ${mseGlobal.toFixed(2)}，补光后 ${mseRefined.toFixed(2)}`}
          style={{ touchAction: 'none', cursor: 'crosshair' }}
          onPointerDown={(e) => {
            const p = toLocal(e);
            if (!p) return;
            drawing.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            setStrokes(s => [...s, p].slice(-400));
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const p = toLocal(e);
            if (p) setStrokes(s => [...s, p].slice(-400));
          }}
          onPointerUp={() => { drawing.current = false; }}
          onPointerCancel={() => { drawing.current = false; }}
        >
          <rect width="760" height="560" rx="24" fill="#eef1e6" />
          <rect y="500" width="760" height="60" fill="#cfdcc4" />
          <rect x={PAPER.x - 8} y={PAPER.y - 8} width={PAPER.w + 16} height={PAPER.h + 16} rx="8" fill="#e3e0d2" />
          <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="6" fill="#fbfaf4" />
          <rect x={PAPER.x + 14} y={PAPER.y + 14} width={PAPER.w - 28} height={PAPER.h - 28} rx="4" fill="#f3f0e4" />

          {/* residual band: colour = what is left after current compensation */}
          {heights.map((h, i) => (
            <circle key={i} cx={h.x} cy={h.y} r="23" fill={remainingColor(h.remRefined)} opacity="0.72" />
          ))}

          {/* global compensation sheet */}
          <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="6" fill="#f07e47" opacity={0.04 + 0.3 * Math.min(1, comp)} />
          <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="6" fill="none" stroke="#92400e" strokeWidth="2" strokeDasharray="8 8" opacity={0.25 + 0.5 * Math.min(1, comp)} />

          <L x={PAPER.x + 8} y={PAPER.y - 22} w={420} size={20} fill="#68778f">残差带：红＝没补，橙＝只做总补偿，绿＝已补</L>
          <L x={PAPER.x + PAPER.w - 8} y={PAPER.y + PAPER.h - 14} w={420} size={18} fill="#8a4415" anchor="end">
            总补偿滤片 {Math.round(Math.min(1, comp) * 100)}%
          </L>
        </svg>
        <div className="fd-hint">先总补偿一次，再用笔补残差带。</div>
      </div>

      <aside className="fd-side">
        <div className="fd-overline">r′ = r + Δr，z_r = z_L − r′</div>
        <div className="fd-readout"><span>残余 MSE（仅全局）</span><b>{mseGlobal.toFixed(3)}</b></div>
        <div className="fd-readout is-focal"><span>残余 MSE（全局＋补光）</span><b>{mseRefined.toFixed(3)}</b></div>
        <div className="fd-readout"><span>残差带被补到</span><b>{Math.round(coverage * 100)}%</b></div>
        <label className="fd-control">
          <span>总补偿强度 c<b>{comp.toFixed(2)}</b></span>
          <input type="range" min={0} max={2} step={0.05} value={comp} aria-label="总补偿强度" onChange={(e) => setComp(Number(e.target.value))} />
        </label>
        <button className="fd-tag" onClick={() => setStrokes([])} style={{ alignSelf: 'flex-start' }}>重画补光</button>
        <p className={`fd-feedback ${tone}`}>{feedback}</p>
        <p className="fd-note">读数为演示量；实测平均只降 1.62%，RealSR 未改善。</p>
      </aside>
    </div>
  );
}
