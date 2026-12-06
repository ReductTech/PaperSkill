import React, { useEffect, useRef, useState } from 'react';
import { Fish } from './fish-glyph';

const SCALES = [128, 256, 512];
const RATIOS: { r: number; label: string }[] = [
  { r: 1, label: '1:1' },
  { r: 2, label: '2:1' },
  { r: 0.5, label: '1:2' },
];
const SCALE_COLOR: Record<number, string> = { 128: '#27446e', 256: '#7c3aed', 512: '#228d5c' };
const K = 0.62;
const CX = 430;
const CY = 268;

export function FcAnchors() {
  const [tw, setTw] = useState(300);
  const [th, setTh] = useState(220);
  const [disp, setDisp] = useState({ w: 300, h: 220 });
  const [t, setT] = useState(0);
  const dispRef = useRef({ w: 300, h: 220 });
  const tRef = useRef(0);

  // 平滑过渡：拖动滑块时目标框与锚框一起缓动，而不是瞬间跳变
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc >= 0.033) {
        acc = 0;
        tRef.current += dt;
        setT(tRef.current);
        const cur = dispRef.current;
        const nw = cur.w + (tw - cur.w) * Math.min(1, dt * 9);
        const nh = cur.h + (th - cur.h) * Math.min(1, dt * 9);
        dispRef.current = { w: Math.abs(tw - nw) < 0.4 ? tw : nw, h: Math.abs(th - nh) < 0.4 ? th : nh };
        setDisp(dispRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tw, th]);

  const dw = disp.w;
  const dh = disp.h;

  const anchors = SCALES.flatMap((area) =>
    RATIOS.map(({ r, label }) => {
      const w = Math.sqrt(area * area * r);
      const h = Math.sqrt((area * area) / r);
      const inter = Math.min(w, tw) * Math.min(h, th);
      const iou = inter / (w * h + tw * th - inter);
      return { area, label, w, h, iou };
    })
  );
  const best = anchors.reduce((a, b) => (b.iou > a.iou ? b : a));
  const covered = anchors.filter((a) => a.iou >= 0.7).length;
  const good = best.iou >= 0.7;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

  // 先画未达标的，再画达标的，最后画最佳框，层级即优先级
  const ordered = [...anchors].sort((a, b) => a.iou - b.iou);

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 980, height: 660 }}>
        <svg viewBox="0 0 980 660" className="fc-svg" role="img"
          aria-label="九个大小与宽窄不同的锚框，最接近目标的一个高亮显示">
          <rect x="0" y="0" width="980" height="660" fill="#e9f0e1" rx="16" />
          <rect x="0" y="0" width="980" height="32" className="fc-bank" />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1="0" y1={56 + i * 54} x2="980" y2={56 + i * 54} className="fc-grid" />
          ))}

          {/* 未达标的参照：虚线淡框，颜色区分尺度 */}
          {ordered.filter((a) => a !== best && a.iou < 0.7).map((a) => (
            <rect key={`${a.area}-${a.label}`} x={CX - (a.w * K) / 2} y={CY - (a.h * K) / 2}
              width={a.w * K} height={a.h * K} fill="none"
              stroke={SCALE_COLOR[a.area]} strokeWidth={2} strokeDasharray="9 7" opacity={0.32} rx="4" />
          ))}

          {/* 目标框与鱼 */}
          <rect x={CX - dw / 2} y={CY - dh / 2} width={dw} height={dh}
            fill="rgba(34,141,92,0.10)" stroke="#228d5c" strokeWidth="4" strokeDasharray="10 7" rx="3" />
          <Fish cx={CX} cy={CY} w={dw * 0.82} h={dh * 0.78} />

          {/* 达标的参照：画在目标框之上，粗实线绿框 */}
          {ordered.filter((a) => a !== best && a.iou >= 0.7).map((a) => (
            <g key={`${a.area}-${a.label}-hit`}>
              <rect x={CX - (a.w * K) / 2} y={CY - (a.h * K) / 2}
                width={a.w * K} height={a.h * K} fill="none" stroke="#ffffff" strokeWidth={11} rx="5" opacity="0.9" />
              <rect x={CX - (a.w * K) / 2} y={CY - (a.h * K) / 2}
                width={a.w * K} height={a.h * K} fill="rgba(34,141,92,0.10)"
                stroke="#0f8a56" strokeWidth={6} rx="5" />
              <rect x={CX - (a.w * K) / 2} y={CY - (a.h * K) / 2 - 30} width="104" height="26" rx="13" fill="#0f8a56" />
              <text x={CX - (a.w * K) / 2 + 52} y={CY - (a.h * K) / 2 - 11} textAnchor="middle"
                fontSize="19" fontWeight="700" fill="#fff">IoU {a.iou.toFixed(2)}</text>
            </g>
          ))}

          {/* 最佳参照：橙色实框 + 呼吸光晕 */}
          <rect x={CX - (best.w * K) / 2} y={CY - (best.h * K) / 2}
            width={best.w * K} height={best.h * K} fill="rgba(240,126,71,0.10)"
            stroke="#f07e47" strokeWidth={5 + pulse * 1.6} rx="4" />
          <rect x={CX - (best.w * K) / 2 - 6} y={CY - (best.h * K) / 2 - 6}
            width={best.w * K + 12} height={best.h * K + 12} fill="none"
            stroke="#f07e47" strokeWidth="2" opacity={0.35 * pulse} rx="8" />

          {/* 引导线与标注 */}
          <line x1={CX + (best.w * K) / 2} y1={CY - (best.h * K) / 2}
            x2={CX + (best.w * K) / 2 + 64} y2={CY - (best.h * K) / 2 - 30}
            stroke="#f07e47" strokeWidth="3" />
          <text x={CX + (best.w * K) / 2 + 72} y={CY - (best.h * K) / 2 - 34} fontSize="28" fill="#f07e47">
            {best.area}²、{best.label}
          </text>
          <text x={CX + (best.w * K) / 2 + 72} y={CY - (best.h * K) / 2 - 4} fontSize="24" fill="#68778f">
            IoU {best.iou.toFixed(2)}
          </text>

          {/* 图例：底部通栏 */}
          <g>
            <rect x="20" y="548" width="940" height="92" rx="12" fill="rgba(255,255,255,0.85)" stroke="#dbe4ef" />
            <rect x="44" y="574" width="30" height="16" fill="none" stroke="#f07e47" strokeWidth="4" />
            <text x="84" y="588" fontSize="22" fill="#21324a">最接近的参照</text>
            <rect x="300" y="574" width="30" height="16" fill="none" stroke="#0f8a56" strokeWidth="5" />
            <text x="340" y="588" fontSize="22" fill="#21324a">IoU ≥ 0.7 的参照（{covered} 个）</text>
            <rect x="660" y="574" width="30" height="16" fill="none" stroke="#7c3aed" strokeWidth="2" strokeDasharray="7 5" />
            <text x="700" y="588" fontSize="22" fill="#68778f">其余参照</text>
            <text x="44" y="620" fontSize="20" fill="#68778f">虚线框颜色按尺度区分：128² 蓝、256² 紫、512² 绿；每个尺度各 3 种宽高比（1:1 / 2:1 / 1:2）。</text>
          </g>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 1012, top: 0, width: 460, height: 660, gap: 14 }}>
        <div className="fc-h">目标落进哪个参照</div>
        <div className="fc-panel fc-col" style={{ gap: 4 }}>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">目标宽</span><span className="fc-num">{tw} px</span>
          </div>
          <input className="fc-slider" type="range" min={40} max={640} step={1} value={tw}
            aria-label="目标宽" onChange={(e) => setTw(Number(e.target.value))} />
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">目标高</span><span className="fc-num">{th} px</span>
          </div>
          <input className="fc-slider" type="range" min={40} max={640} step={1} value={th}
            aria-label="目标高" onChange={(e) => setTh(Number(e.target.value))} />
        </div>
        <div className="fc-panel fc-col" style={{ gap: 4 }}>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">最佳参照</span>
            <span className="fc-num" style={{ color: '#f07e47', fontWeight: 700 }}>{best.area}²、{best.label}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">IoU</span>
            <span className="fc-big" style={{ fontSize: 34, color: good ? '#228d5c' : '#f07e47' }}>{best.iou.toFixed(2)}</span>
          </div>
          <div style={{ height: 12, background: '#eef2f7', borderRadius: 6, overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(100, best.iou * 100)}%`, height: '100%',
              background: good ? '#228d5c' : '#f07e47', transition: 'width 140ms linear, background 200ms ease',
            }} />
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <span className="fc-muted">IoU ≥ 0.7 的参照</span><span className="fc-num">{covered} / 9</span>
          </div>
        </div>
        <div className="fc-note">Table 8：只用 1 个锚框，mAP 69.9 → 65.8。</div>
        <div className={`fc-fb ${good ? 'is-good' : 'is-warn'}`} style={{ marginTop: 6, minHeight: 110 }}>
          <span>
            {good
              ? `最接近的参照是 ${best.area}²、${best.label}（IoU ${best.iou.toFixed(2)}）：回归只需小幅修正。`
              : `目标落在两个锚框之间：最近的 ${best.area}²、${best.label} 只有 IoU ${best.iou.toFixed(2)}。`}
          </span>
        </div>
      </div>
    </div>
  );
}
