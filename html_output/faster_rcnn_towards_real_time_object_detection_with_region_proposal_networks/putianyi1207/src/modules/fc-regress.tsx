import React, { useEffect, useRef, useState } from 'react';
import { Fish } from './fish-glyph';
import { SymbolHint } from './symbol-hint';

const AX = 400;
const AY = 285;
const AW = 170;
const AH = 170;
const GX = 432;
const GY = 271;
const GW = 210;
const GH = 140;
const TS = {
  x: (GX - AX) / AW,
  y: (GY - AY) / AH,
  w: Math.log(GW / AW),
  h: Math.log(GH / AH),
};

export function FcRegress() {
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [tw, setTw] = useState(0);
  const [th, setTh] = useState(0);
  const [disp, setDisp] = useState({ tx: 0, ty: 0, tw: 0, th: 0 });
  const dispRef = useRef({ tx: 0, ty: 0, tw: 0, th: 0 });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = Math.min(1, dt * 10);
      const cur = dispRef.current;
      const next = {
        tx: cur.tx + (tx - cur.tx) * k,
        ty: cur.ty + (ty - cur.ty) * k,
        tw: cur.tw + (tw - cur.tw) * k,
        th: cur.th + (th - cur.th) * k,
      };
      dispRef.current = next;
      setDisp(next);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tx, ty, tw, th]);

  const px = AX + AW * disp.tx;
  const py = AY + AH * disp.ty;
  const pw = AW * Math.exp(disp.tw);
  const ph = AH * Math.exp(disp.th);
  const residual = (Math.abs(tx - TS.x) + Math.abs(ty - TS.y) + Math.abs(tw - TS.w) + Math.abs(th - TS.h)) / 4;
  const good = residual < 0.05;
  const near = residual < 0.2;
  const feedback = good
    ? { text: '四个参数都贴近真值：候选框已经落在鱼身上，回归项可以收工。', tone: 'is-good' }
    : near
      ? { text: '还差一点：宽高项用对数，t_w 的 0.1 只改变约 10% 宽度，调整要更细。', tone: 'is-warn' }
      : { text: '偏离较大：先调中心 (t_x, t_y)，再调对数宽高 (t_w, t_h)。', tone: 'is-bad' };

  const rows = [
    { key: 'tx', label: 't_x 横向偏移', value: tx, set: setTx, min: -0.4, max: 0.4, star: TS.x },
    { key: 'ty', label: 't_y 纵向偏移', value: ty, set: setTy, min: -0.4, max: 0.4, star: TS.y },
    { key: 'tw', label: 't_w 对数宽度', value: tw, set: setTw, min: -0.4, max: 0.4, star: TS.w },
    { key: 'th', label: 't_h 对数高度', value: th, set: setTh, min: -0.4, max: 0.4, star: TS.h },
  ];

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 860, height: 560 }}>
        <svg viewBox="0 0 860 560" className="fc-svg" role="img"
          aria-label="锚框通过四个回归参数移动到真值框">
          <rect x="0" y="0" width="860" height="560" fill="#e9f0e1" rx="16" />
          <rect x="0" y="0" width="860" height="30" className="fc-bank" />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={40 + i * 100} y1="30" x2={40 + i * 100} y2="560" className="fc-grid" />
          ))}
          {Array.from({ length: 7 }, (_, j) => (
            <line key={j} x1="0" y1={90 + j * 80} x2="860" y2={90 + j * 80} className="fc-grid" />
          ))}
          <rect x={GX - GW / 2} y={GY - GH / 2} width={GW} height={GH} fill="rgba(34,141,92,0.16)" stroke="#228d5c" strokeWidth="4" strokeDasharray="10 7" />
          <Fish cx={GX} cy={GY} w={GW * 0.72} h={GH * 0.62} />
          <text x={GX + GW / 2} y={GY - GH / 2 - 14} textAnchor="end" fontSize="28" fill="#228d5c">真值框</text>
          <rect x={AX - AW / 2} y={AY - AH / 2} width={AW} height={AH} className="fc-box-anchor" />
          <text x={AX - AW / 2} y={AY - AH / 2 - 14} fontSize="28" fill="#27446e">锚框</text>
          <line x1={AX} y1={AY} x2={px} y2={py} stroke="#f07e47" strokeWidth="3" strokeDasharray="8 6" />
          <rect x={px - pw / 2} y={py - ph / 2} width={pw} height={ph} fill="rgba(240,126,71,0.10)" stroke="#f07e47" strokeWidth="4" />
          <text x={px - pw / 2} y={Math.min(py + ph / 2 + 34, 548)} fontSize="28" fill="#f07e47">候选框</text>
          <circle cx={AX} cy={AY} r="6" fill="#27446e" />
          <circle cx={px} cy={py} r="6" fill="#f07e47" />
          {/* 中心位移：从锚框中心指向候选框中心 */}
          <line x1={AX} y1={AY} x2={px} y2={py} stroke="#f07e47" strokeWidth="3" strokeDasharray="7 5" />
          <path d={`M${px} ${py} l-10 -4 l0 8 z`} fill="#f07e47" transform={`rotate(${Math.atan2(py - AY, px - AX) * 180 / Math.PI} ${px} ${py})`} />
          <text x={(AX + px) / 2} y={(AY + py) / 2 - 12} textAnchor="middle" fontSize="22" fill="#f07e47">Δ中心</text>
          {/* 宽高伸缩：在候选框上沿与左沿标出与锚框的差 */}
          <line x1={AX - AW / 2} y1={AY - AH / 2 - 18} x2={px - pw / 2} y2={py - ph / 2 - 18}
            stroke="#228d5c" strokeWidth="2.5" strokeDasharray="6 5" />
          <text x={px - pw / 2 - 8} y={py - ph / 2 - 24} textAnchor="end" fontSize="20" fill="#228d5c">宽 ×{Math.exp(disp.tw).toFixed(2)}</text>
          <text x={px + pw / 2 + 8} y={py + ph / 2 + 26} fontSize="20" fill="#228d5c">高 ×{Math.exp(disp.th).toFixed(2)}</text>
          <ellipse cx={GX} cy={GY} rx={GW * 0.72} ry={GH * 0.72} fill="none" stroke="#228d5c" strokeWidth="2" opacity="0.18" />
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 890, top: 0, width: 582, height: 560, gap: 14 }}>
        <div className="fc-h">拖四个参数，把框拉到鱼身上</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 22px' }}>
          {rows.map((r) => (
            <div key={r.key} className="fc-col">
              <div className="fc-row" style={{ justifyContent: 'space-between' }}>
                <span className="fc-muted">{r.label}</span>
                <span className="fc-num">{r.value.toFixed(2)}</span>
              </div>
              <input className="fc-slider" type="range" min={r.min} max={r.max} step={0.01} value={r.value}
                aria-label={r.label}
                onChange={(e) => r.set(Number(e.target.value))} />
            </div>
          ))}
        </div>
        <div className="fc-row" style={{ justifyContent: 'space-between', marginTop: 4 }}>
          <span className="fc-muted">真值 t*</span>
          <span className="fc-num">{TS.x.toFixed(2)}, {TS.y.toFixed(2)}, {TS.w.toFixed(2)}, {TS.h.toFixed(2)}</span>
        </div>
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-muted">平均残差 |t − t*|</span>
          <span className="fc-big" style={{ fontSize: 34, color: good ? '#228d5c' : near ? '#f07e47' : '#c43f52' }}>
            {residual.toFixed(3)}
          </span>
        </div>
        <div style={{ height: 12, background: '#eef2f7', borderRadius: 6, overflow: 'hidden' }}>
          <div style={{ width: `${Math.max(4, Math.min(100, (1 - residual) * 100))}%`, height: '100%',
            background: good ? '#228d5c' : near ? '#f07e47' : '#c43f52', transition: 'width 160ms linear, background 200ms ease' }} />
        </div>
        <div className={`fc-fb ${feedback.tone}`} style={{ marginTop: 6, minHeight: 96 }}>
          <span>{feedback.text}</span>
        </div>
      </div>

    </div>
  );
}
