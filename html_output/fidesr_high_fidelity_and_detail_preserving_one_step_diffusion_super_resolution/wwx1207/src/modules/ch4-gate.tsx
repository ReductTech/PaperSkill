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

const PAPER = { x: 110, y: 74, w: 560, h: 400 };

const SPINE = Array.from({ length: 40 }, (_, i) => {
  const t = i / 39;
  const x = (1 - t) ** 2 * 180 + 2 * t * (1 - t) * 380 + t * t * 590;
  const y = (1 - t) ** 2 * 400 + 2 * t * (1 - t) * 140 + t * t * 330;
  return [x, y] as [number, number];
});

function detailAt(px: number, py: number) {
  let best = 1e9;
  for (const [x, y] of SPINE) best = Math.min(best, Math.hypot(px - x, py - y));
  return Math.max(0, Math.min(1, 1 - best / 90));
}

const CH_ENERGY = [0.42, 0.31, 0.17, 0.1];

export function Ch4Gate(_props: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [card, setCard] = useState({ x: 390, y: 270 });
  const [channels, setChannels] = useState([true, true, true, true]);
  const [spatial, setSpatial] = useState(true);
  const dragging = useRef(false);

  const cells = useMemo(() => {
    const out: { x: number; y: number; d: number; lf: number; hf: number }[] = [];
    const step = 28;
    for (let y = PAPER.y + step / 2; y < PAPER.y + PAPER.h; y += step) {
      for (let x = PAPER.x + step / 2; x < PAPER.x + PAPER.w; x += step) {
        const d = detailAt(x, y);
        out.push({ x, y, d, lf: (1 - d) ** 2, hf: d ** 2 });
      }
    }
    return out;
  }, []);

  const { inDetail, inFlat, lfShareFlat } = useMemo(() => {
    let detailLF = 0, detailHF = 0, flatLF = 0, flatHF = 0;
    const chSum = CH_ENERGY.reduce((a, v, i) => a + (channels[i] ? v : 0), 0);
    for (const c of cells) {
      if (Math.hypot(c.x - card.x, c.y - card.y) > 140) continue;
      const lfE = (spatial ? c.lf : 0.85) * (c.d > 0.5 ? 0.9 : 1);
      const hfE = (spatial ? c.hf : 0.85) * (c.d > 0.5 ? 1 : 0.9);
      if (c.d > 0.5) { detailLF += lfE; detailHF += hfE; } else if (c.d < 0.15) { flatLF += lfE; flatHF += hfE; }
    }
    const dTotal = detailLF + detailHF || 1;
    const fTotal = flatLF + flatHF || 1;
    return {
      inDetail: { lf: (detailLF / dTotal) * 100, hf: (detailHF / dTotal) * 100 },
      inFlat: { lf: (flatLF / fTotal) * 100, hf: (flatHF / fTotal) * 100 },
      lfShareFlat: chSum > 0 ? (flatLF / (flatLF + detailLF || 1)) * 100 : 0,
    };
  }, [cells, card, spatial, channels]);

  const anyChannel = channels.some(Boolean);
  const cardOnBand = detailAt(card.x, card.y) > 0.5;

  const tone = !anyChannel ? 'is-warning' : !spatial ? 'is-bad' : cardOnBand ? 'is-success' : 'is-mid';
  const feedback = !anyChannel
    ? '四个通道全关：没有分量进来，等于没装滤片，只剩 LRRB 的结果。'
    : !spatial
      ? '空间门关掉：低频铺到羽枝上把纹理抹平，高频又落在平坦区点出噪点。'
      : cardOnBand
        ? `开口正对羽枝：低频被门挡在细节区外（仅 ${inDetail.lf.toFixed(0)}%），高频补进去 ${inDetail.hf.toFixed(0)}%——结构不塌，纹理也不吵。`
        : '开口落在平坦区：进来的几乎全是低频，纹理一点没补——把开口移到羽枝上试试。';

  const toLocal = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 820;
    const y = ((e.clientY - r.top) / r.height) * 560;
    return {
      x: Math.max(PAPER.x + 140, Math.min(PAPER.x + PAPER.w - 140, x)),
      y: Math.max(PAPER.y + 140, Math.min(PAPER.y + PAPER.h - 140, y)),
    };
  };

  return (
    <div className="fd-split">
      <div className="fd-stage">
        <svg
          ref={svgRef}
          viewBox="0 0 820 560"
          role="group"
          aria-label={`空间门开口位置下的注入能量：细节区低频 ${inDetail.lf.toFixed(0)}%，高频 ${inDetail.hf.toFixed(0)}%`}
          style={{ touchAction: 'none', cursor: dragging.current ? 'grabbing' : 'grab' }}
          onPointerDown={(e) => {
            const p = toLocal(e);
            if (!p) return;
            dragging.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            setCard(p);
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return;
            const p = toLocal(e);
            if (p) setCard(p);
          }}
          onPointerUp={() => { dragging.current = false; }}
          onPointerCancel={() => { dragging.current = false; }}
        >
          <rect width="820" height="560" rx="24" fill="#eef1e6" />
          <rect y="496" width="820" height="64" fill="#cfdcc4" />
          <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} rx="6" fill="#fbfaf4" />
          <rect x={PAPER.x + 12} y={PAPER.y + 12} width={PAPER.w - 24} height={PAPER.h - 24} rx="4" fill="#f3f0e4" />
          <path d={SPINE.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} stroke="#cfc9b8" strokeWidth="8" fill="none" />
          {SPINE.filter((_, i) => i % 2 === 0).map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q${i % 2 ? 22 : -22} -6 ${i % 2 ? 44 : -44} -14`} stroke="#d6d0be" strokeWidth="2.4" fill="none" />
          ))}

          {cells.map((c, i) => {
            const inside = Math.hypot(c.x - card.x, c.y - card.y) <= 140;
            if (!inside) return null;
            const chSum = CH_ENERGY.reduce((a, v, k) => a + (channels[k] ? v : 0), 0);
            const lfE = (spatial ? c.lf : 0.85) * chSum;
            const hfE = (spatial ? c.hf : 0.85) * chSum;
            return (
              <g key={i}>
                {lfE > 0.04 && <rect x={c.x - 13} y={c.y - 13} width={26} height={26} rx={6} fill="#27446e" opacity={Math.min(0.6, lfE * 0.85)} />}
                {hfE > 0.04 && <rect x={c.x - 13} y={c.y - 13} width={26} height={26} rx={6} fill="#f07e47" opacity={Math.min(0.85, hfE * 1.15)} />}
              </g>
            );
          })}

          <g transform={`translate(${card.x} ${card.y})`}>
            <circle r="140" fill="none" stroke="#92400e" strokeWidth="3" strokeDasharray="10 8" opacity="0.75" />
            <path d="M0 -140 L0 -184" stroke="#92400e" strokeWidth="4" />
            <circle cy="-186" r="6" fill="#92400e" />
            <L x={0} y={-198} w={200} size={18} fill="#8a4415" weight={700}>空间门开口</L>
          </g>

          <path d={SPINE.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} stroke="#6f7a66" strokeWidth="2.5" fill="none" opacity="0.55" />
          <L x={PAPER.x + 6} y={PAPER.y - 20} w={520} size={20} fill="#68778f" anchor="start">蓝＝低频注入　橙＝高频注入</L>
          <L x={PAPER.x + PAPER.w - 10} y={PAPER.y + PAPER.h - 12} w={360} size={18} fill="#8a4415" anchor="end">开口内：细节区低频 {inDetail.lf.toFixed(0)}%</L>
        </svg>
        <div className="fd-hint">开口位置是手，门控开合是规则。</div>
      </div>

      <aside className="fd-side" style={{ gap: 8 }}>
        <div className="fd-overline">M_sp 与 M_ch 两个门</div>
        <div className="fd-tags">
          <button className={`fd-tag ${spatial ? 'is-active' : ''}`} onClick={() => setSpatial(true)} aria-pressed={spatial}>空间门 开</button>
          <button className={`fd-tag ${!spatial ? 'is-on' : ''}`} onClick={() => setSpatial(false)} aria-pressed={!spatial}>空间门 关</button>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {CH_ENERGY.map((v, i) => (
            <button
              key={i}
              onClick={() => setChannels(c => c.map((b, k) => (k === i ? !b : b)))}
              aria-pressed={channels[i]}
              aria-label={`通道 ${i}，能量比 ${v}`}
              className={`fd-tag ${channels[i] ? 'is-active' : ''}`}
              style={{ flex: 1, padding: '4px 2px', textAlign: 'center', lineHeight: 1.15 }}
            >
              通道{i}<br />{v.toFixed(2)}
            </button>
          ))}
        </div>
        <div className="fd-readout"><span>细节区 低频 / 高频</span><b>{inDetail.lf.toFixed(0)}% / {inDetail.hf.toFixed(0)}%</b></div>
        <div className="fd-readout"><span>平坦区 低频 / 高频</span><b>{inFlat.lf.toFixed(0)}% / {inFlat.hf.toFixed(0)}%</b></div>
        <div className="fd-readout is-focal"><span>低频落在平坦区</span><b>{lfShareFlat.toFixed(0)}%</b></div>
        <p className={`fd-feedback ${tone}`}>{feedback}</p>
        <p className="fd-note">论文的 M_sp 是整图逐像素门；可拖动的"开口"是教学道具。能量比为演示量。</p>
      </aside>
    </div>
  );
}
