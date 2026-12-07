import React, { useEffect, useRef, useState } from 'react';
import { Fish } from './fish-glyph';

const AX0 = 70;
const AX1 = 1010;
const INIT = [0.82, 0.71, 0.55, 0.31, 0.22, 0.08];

const zoneOf = (v: number) => (v > 0.7 ? 'pos' : v >= 0.3 ? 'ign' : 'neg');
const labelOf = (v: number) => (v > 0.7 ? '正' : v >= 0.3 ? '忽略' : '负');
const toneOf = (v: number) => (v > 0.7 ? '#228d5c' : v >= 0.3 ? '#a9762c' : '#c43f52');

export function FcLabels() {
  const [ious, setIous] = useState<number[]>(INIT);
  const [t, setT] = useState(0);
  const [flash, setFlash] = useState<Record<number, number>>({});
  const prevZone = useRef<string[]>(INIT.map(zoneOf));
  const flashRef = useRef<Record<number, number>>({});
  const tRef = useRef(0);
  const dragging = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // 动画帧：浮标上下浮动、水纹扩散、跨区间时的高亮衰减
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
        const next: Record<number, number> = {};
        Object.entries(flashRef.current).forEach(([k, v]) => {
          if (now - v < 900) next[Number(k)] = v;
        });
        flashRef.current = next;
        setFlash({ ...next });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pos = ious.filter((v) => v > 0.7).length;
  const neg = ious.filter((v) => v < 0.3).length;
  const ign = ious.length - pos - neg;
  const batchPos = Math.min(pos, 128);
  const boundary = ious.some((v) => Math.abs(v - 0.7) < 0.001 || Math.abs(v - 0.3) < 0.001);
  const feedback = boundary
    ? { text: 'IoU 恰好落在 0.7 或 0.3 上不算：规则是严格大于 0.7 才算正，严格小于 0.3 才算负。', tone: 'is-warn' }
    : pos === 0
      ? { text: '一个正样本都没有：这一批只能全是负样本，回归项也没有东西可学。', tone: 'is-bad' }
      : { text: `本示例 ${pos} 正、${ign} 忽略、${neg} 负；若照这批比例配 256，正最多 ${batchPos}，其余用负样本补满。`, tone: 'is-good' };

  const xOf = (v: number) => AX0 + v * (AX1 - AX0);

  const commit = (next: number[]) => {
    // 记录跨区间的浮标，用于高亮动画
    const now = performance.now();
    next.forEach((v, i) => {
      const z = zoneOf(v);
      if (prevZone.current[i] !== z) {
        flashRef.current = { ...flashRef.current, [i]: now };
        prevZone.current[i] = z;
      }
    });
    setIous(next);
  };

  const move = (clientX: number) => {
    const i = dragging.current;
    const svg = svgRef.current;
    if (i === null || !svg) return;
    const r = svg.getBoundingClientRect();
    const vx = ((clientX - r.left) / r.width) * 1050;
    const next = Math.max(0, Math.min(1, (vx - AX0) / (AX1 - AX0)));
    const rounded = Math.round(next * 100) / 100;
    commit(ious.map((v, k) => (k === i ? rounded : v)));
  };

  const nudge = (i: number, d: number) => {
    commit(ious.map((v, k) => (k === i ? Math.max(0, Math.min(1, Math.round((v + d) * 100) / 100)) : v)));
  };

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 1050, height: 560 }}>
        <svg ref={svgRef} viewBox="0 0 1050 560" className="fc-svg" role="img"
          aria-label="六个浮标沿 IoU 刻度排开，拖动改变锚框与鱼的 IoU，浮标颜色表示正/忽略/负">
          <rect x="0" y="0" width="1050" height="560" fill="#e9f0e1" rx="16" />
          <rect x="0" y="0" width="1050" height="30" className="fc-bank" />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={40 + i * 100} y1="30" x2={40 + i * 100} y2="560" className="fc-grid" />
          ))}

          {/* 三条区间背景带（贯穿整个绘图区） */}
          {[{ a: 0, b: 0.3, c: 'rgba(196,63,82,0.05)' },
            { a: 0.3, b: 0.7, c: 'rgba(169,118,44,0.06)' },
            { a: 0.7, b: 1, c: 'rgba(34,141,92,0.06)' }].map((z) => (
            <rect key={z.a} x={xOf(z.a)} y="60" width={xOf(z.b) - xOf(z.a)} height="400" fill={z.c} />
          ))}

          {/* 真值框与鱼 */}
          <rect x="568" y="352" width="200" height="76" fill="none" stroke="#228d5c" strokeWidth="3" strokeDasharray="9 6" rx="4" />
          <Fish cx={646} cy={390} w={150} h={62} />
          <text x="668" y="452" textAnchor="middle" fontSize="24" fill="#228d5c">真值框</text>

          {/* 区间底条与刻度 */}
          {[{ a: 0, b: 0.3, c: 'rgba(196,63,82,0.12)', t: '负样本' },
            { a: 0.3, b: 0.7, c: 'rgba(169,118,44,0.12)', t: '忽略区' },
            { a: 0.7, b: 1, c: 'rgba(34,141,92,0.14)', t: '正样本' }].map((z) => (
            <g key={z.t}>
              <rect x={xOf(z.a)} y="466" width={xOf(z.b) - xOf(z.a)} height="26" fill={z.c} />
              <text x={(xOf(z.a) + xOf(z.b)) / 2} y="522" textAnchor="middle" fontSize="26" fill="#68778f">{z.t}</text>
            </g>
          ))}
          <line x1={AX0} y1="479" x2={AX1} y2="479" stroke="#21324a" strokeWidth="3" />
          {Array.from({ length: 21 }, (_, i) => {
            const v = i / 20;
            const major = v === 0 || v === 0.3 || v === 0.7 || v === 1;
            return <line key={i} x1={xOf(v)} y1="472" x2={xOf(v)} y2={major ? 492 : 484}
              stroke="#21324a" strokeWidth={major ? 3 : 1.5} opacity={major ? 1 : 0.5} />;
          })}
          {[0, 0.3, 0.7, 1].map((v) => (
            <text key={v} x={xOf(v)} y="548" textAnchor="middle" fontSize="28" fill="#21324a">{v}</text>
          ))}
          <text x="24" y="488" fontSize="28" fill="#21324a">IoU</text>

          {/* 六个浮标 */}
          {ious.map((v, i) => {
            const x = xOf(v);
            const tone = toneOf(v);
            const bob = Math.sin(t * 1.7 + i * 0.9) * 3;
            const cy = 168 + bob;
            const age = flash[i] ? (performance.now() - flash[i]) / 900 : 1;
            const pop = age < 1 ? 1 + 0.5 * (1 - age) * (1 - age) : 1;
            const haloR = 34 + (age < 1 ? 26 * (1 - age) : 0);
            return (
              <g key={i}>
                <line x1={x} y1={cy + 18} x2={x} y2="396" stroke="#68778f" strokeWidth="2" strokeDasharray="6 6" />
                <path d={`M${x} 396 q0 34 -22 34 q-16 0 -16 -18`} fill="none" stroke={tone} strokeWidth="5" strokeLinecap="round" />
                {/* 水纹：随浮动周期扩散 */}
                {[0, 1].map((k) => {
                  const p = ((t * 0.7 + k * 0.5 + i * 0.13) % 1);
                  return <ellipse key={k} cx={x} cy={400} rx={10 + p * 34} ry={4 + p * 12}
                    fill="none" stroke={tone} strokeWidth="2" opacity={0.45 * (1 - p)} />;
                })}
                <circle cx={x} cy={cy} r={haloR} fill="none" stroke={tone} strokeWidth="2" opacity={age < 1 ? 0.5 * (1 - age) : 0} />
                <circle cx={x} cy={cy} r={18 * pop} fill="#fff" stroke={tone} strokeWidth="5" />
                <circle cx={x} cy={cy} r={7 * pop} fill={tone} opacity="0.85" />
                <text x={x} y={cy - 38} textAnchor="middle" fontSize="28" fontWeight="700" fill={tone}>{v.toFixed(2)}</text>
                <text x={x} y={cy - 66} textAnchor="middle" fontSize="26" fill={tone}>{labelOf(v)}</text>
                <circle cx={x} cy={cy} r="34" fill="transparent" tabIndex={0} role="slider"
                  aria-label={`第 ${i + 1} 个锚框的 IoU`} aria-valuenow={v} aria-valuemin={0} aria-valuemax={1}
                  style={{ cursor: 'grab' }}
                  onPointerDown={(e) => { dragging.current = i; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
                  onPointerMove={(e) => { if (dragging.current === i) move(e.clientX); }}
                  onPointerUp={(e) => { dragging.current = null; e.currentTarget.releasePointerCapture(e.pointerId); }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      nudge(i, e.key === 'ArrowLeft' ? -0.01 : 0.01);
                    }
                  }} />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 1074, top: 0, width: 398, height: 622, gap: 12 }}>
        <div className="fc-h">三类样本怎么分</div>
        <div className="fc-panel fc-col" style={{ gap: 2 }}>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">正样本（IoU &gt; 0.7）</span><span className="fc-num" style={{ color: '#228d5c', fontWeight: 700 }}>{pos}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">忽略（0.3–0.7）</span><span className="fc-num" style={{ color: '#a9762c' }}>{ign}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">负样本（IoU &lt; 0.3）</span><span className="fc-num" style={{ color: '#c43f52' }}>{neg}</span>
          </div>
        </div>
        <div className="fc-h" style={{ fontSize: 28 }}>示例 6 个锚框怎么分</div>
        <div style={{ display: 'flex', height: 40, borderRadius: 8, overflow: 'hidden', background: '#eef2f7' }}>
          <div style={{ width: `${(pos / 6) * 100}%`, background: '#228d5c', transition: 'width 220ms ease' }} />
          <div style={{ width: `${(ign / 6) * 100}%`, background: '#c8a05b', transition: 'width 220ms ease' }} />
          <div style={{ width: `${(neg / 6) * 100}%`, background: '#c43f52', opacity: 0.7, transition: 'width 220ms ease' }} />
        </div>
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-muted">正 {pos}</span>
          <span className="fc-muted">忽略 {ign}</span>
          <span className="fc-muted">负 {neg}</span>
        </div>
        <div className="fc-note" style={{ fontSize: 24 }}>
          真实训练：每图约 20000 个锚框，随机抽 256 个算损失，正负比最高 1:1；正样本不足 128 时用负样本补满。
        </div>
        <div className={`fc-fb ${feedback.tone}`} style={{ marginTop: 'auto' }}>
          <span>{feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
