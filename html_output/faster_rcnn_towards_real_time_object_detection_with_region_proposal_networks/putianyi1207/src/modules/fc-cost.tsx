import React, { useEffect, useRef, useState } from 'react';

type PipeId = 'vgg-ss' | 'vgg-rpn' | 'zf-rpn';

const ROWS: { id: PipeId; label: string; conv: number; prop: number; region: number; total: number; fps: string }[] = [
  { id: 'vgg-ss', label: 'VGG-16 + Selective Search', conv: 146, prop: 1510, region: 174, total: 1830, fps: '0.5 fps' },
  { id: 'vgg-rpn', label: 'VGG-16 + RPN', conv: 141, prop: 10, region: 47, total: 198, fps: '5 fps' },
  { id: 'zf-rpn', label: 'ZF + RPN', conv: 31, prop: 3, region: 25, total: 59, fps: '17 fps' },
];

const FEEDBACK: Record<PipeId, { text: string; tone: string }> = {
  'vgg-ss': { text: '1510ms 花在候选区域上，占 1830ms 的 82%。检测器再快，也只能等它算完。', tone: 'is-bad' },
  'vgg-rpn': { text: '候选区域只剩 10ms，整条系统 198ms：比原流程快 9.2 倍，0.5fps → 5fps。', tone: 'is-good' },
  'zf-rpn': { text: '换小网络再快一档：59ms、17fps；但精度要另算，不能直接和 198ms 的数字比。', tone: 'is-warn' },
};

// 候选框网格：固定在左侧区域，避开右侧目标与秒表
const BOXES = [0, 1, 2].flatMap((col) =>
  [0, 1, 2, 3].map((row) => ({ x: 44 + col * 104, y: 66 + row * 84 }))
);

// 声呐候选点：全部落在左侧与中部，不压秒表与目标
const SOUND_POINTS = [
  { x: 84, y: 196 }, { x: 148, y: 132 }, { x: 214, y: 188 }, { x: 282, y: 118 },
  { x: 318, y: 236 }, { x: 108, y: 312 }, { x: 186, y: 330 }, { x: 262, y: 318 }, { x: 350, y: 250 },
];

export function FcCost() {
  const [pipe, setPipe] = useState<PipeId>('vgg-ss');
  const row = ROWS.find((r) => r.id === pipe)!;
  const isOld = pipe === 'vgg-ss';
  const [t, setT] = useState(0);
  const [shown, setShown] = useState(row.total);
  const shownRef = useRef(row.total);
  const tRef = useRef(0);

  // 30fps 的动画循环：驱动摆动、扩散、闪烁与指针平滑移动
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
        const target = row.total;
        const cur = shownRef.current;
        const next = cur + (target - cur) * 0.16;
        shownRef.current = Math.abs(target - next) < 0.6 ? target : next;
        setShown(shownRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [row.total]);

  const dial = Math.min(1, shown / 1900);
  const swing = Math.sin(t * 1.15);
  const netX = swing * 26;
  const ringPhase = (t * 0.55) % 1;

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 608, height: 622 }}>
        <svg viewBox="0 0 608 622" className="fc-svg" role="img"
          aria-label={isOld ? '渔夫拖着网逐段扫过水面，候选框逐个浮现，秒表指针走向 1830 毫秒'
            : '声呐从船底扩散，候选点依次亮起，秒表指针指向新的总时长'}>
          <defs>
            <radialGradient id="fc-cost-water" cx="46%" cy="34%" r="78%">
              <stop offset="0%" stopColor="#f3f8ea" />
              <stop offset="100%" stopColor="#e2ebd9" />
            </radialGradient>
            <linearGradient id="fc-cost-net" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c43f52" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#c43f52" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="608" height="622" fill="url(#fc-cost-water)" rx="16" />
          <rect x="0" y="0" width="608" height="36" className="fc-bank" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`v${i}`} x1={22 + i * 50} y1="36" x2={22 + i * 50} y2="622" className="fc-grid" />
          ))}
          {Array.from({ length: 5 }, (_, j) => (
            <line key={`h${j}`} x1="0" y1={120 + j * 100} x2="608" y2={120 + j * 100} className="fc-grid" />
          ))}

          {/* 目标鱼（右上），尾鳍轻摆 */}
          <g transform="translate(468 246)">
            <ellipse cx="0" cy="0" rx="52" ry="30" fill="#76906a" opacity="0.85" />
            <path d={`M44 0 L${74} ${-17 + Math.sin(t * 6) * 5} L${74} ${17 + Math.sin(t * 6) * 5} Z`} fill="#76906a" opacity="0.85" />
            <circle cx="-20" cy="-7" r="3.5" fill="#3f5240" />
            <rect x={-58} y={-40} width="118" height="80" fill="none" stroke="#228d5c" strokeWidth="3" strokeDasharray="7 5"
              opacity={isOld ? 0.55 : 0.9} />
            <text x="0" y="58" textAnchor="middle" fontSize="18" fill="#228d5c">目标</text>
          </g>

          {/* 秒表（右上角，独立区域） */}
          <g>
            <circle cx="500" cy="118" r="56" fill="#fff" stroke="#d7deea" strokeWidth="4" />
            <circle cx="500" cy="118" r="56" fill="none"
              stroke={isOld ? '#c43f52' : shown > 120 ? '#228d5c' : '#27446e'} strokeWidth="6"
              strokeDasharray={`${dial * 352} 352`} transform="rotate(-90 500 118)" />
            {Array.from({ length: 12 }, (_, i) => {
              const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
              return <line key={`tick${i}`} x1={500 + Math.cos(ang) * 44} y1={118 + Math.sin(ang) * 44}
                x2={500 + Math.cos(ang) * 50} y2={118 + Math.sin(ang) * 50} stroke="#cfd8e4" strokeWidth="2" />;
            })}
            <line x1="500" y1="118" x2={500 + 36 * Math.sin(dial * Math.PI * 2)}
              y2={118 - 36 * Math.cos(dial * Math.PI * 2)} stroke="#21324a" strokeWidth="4" strokeLinecap="round" />
            <circle cx="500" cy="118" r="4" fill="#21324a" />
            <text x="500" y="196" textAnchor="middle" fontSize="22" fontWeight="700" fill="#21324a">{Math.round(shown)} ms/图</text>
          </g>

          {isOld ? (
            <g>
              {/* 拖网：随摆动左右移动，网目随之起伏 */}
              <path d={`M${96 + netX} 534 Q${214 + netX} ${586 + Math.abs(swing) * 6} ${332 + netX} 534`}
                fill="url(#fc-cost-net)" stroke="#c43f52" strokeWidth="4" opacity="0.9" />
              {Array.from({ length: 9 }, (_, i) => {
                const x = 108 + i * 26 + netX;
                const deep = 542 + Math.abs(Math.sin(t * 1.15 + i * 0.35)) * 24;
                return <line key={`m${i}`} x1={x} y1="538" x2={x + 10} y2={deep} stroke="#c43f52" strokeWidth="2" opacity="0.55" />;
              })}
              {/* 候选框逐个浮现 */}
              {BOXES.map((b, i) => {
                const o = 0.3 + 0.45 * ((i % 4) / 3) + 0.2 * Math.sin(t * 2.2 + i * 0.5);
                return <rect key={`b${i}`} x={b.x} y={b.y} width="72" height="56" rx="4"
                  className="fc-box-old" opacity={Math.max(0.2, Math.min(0.95, o))} />;
              })}
            </g>
          ) : (
            <g>
              {/* 声呐：三圈扩散 + 扫描线 + 候选点依次点亮 */}
              {[0, 1, 2].map((i) => {
                const p = (ringPhase + i / 3) % 1;
                return <circle key={`r${i}`} cx="214" cy="470" r={20 + p * 96} fill="none"
                  stroke="#27446e" strokeWidth="3" opacity={0.42 * (1 - p)} />;
              })}
              <path d={`M214 470 L${214 + Math.cos(t * 1.5) * 150} ${470 + Math.sin(t * 1.5) * 44}`}
                stroke="#27446e" strokeWidth="3" opacity="0.45" />
              {SOUND_POINTS.map((p, i) => {
                const lit = ((t * 1.6 + i * 0.32) % 2.2) < 1.4;
                return (
                  <g key={`c${i}`} opacity={lit ? 0.95 : 0.35}>
                    <line x1="214" y1="470" x2={p.x} y2={p.y} stroke="#27446e" strokeWidth="2" opacity="0.4" />
                    <circle cx={p.x} cy={p.y} r={lit ? 7 : 5} fill="#27446e" />
                    <rect x={p.x - 13} y={p.y - 9} width="26" height="18" fill="none" stroke="#228d5c" strokeWidth="1.5" opacity="0.55" />
                  </g>
                );
              })}
            </g>
          )}

          {/* 船与渔夫（中下） */}
          <g>
            <path d="M132 470 Q214 512 296 470 L274 494 Q214 524 154 494 Z" className="fc-hull" />
            <line x1="187" y1="418" x2="187" y2="462" stroke="#21324a" strokeWidth="5" />
            <circle cx="187" cy="410" r="9" fill="#21324a" />
            <text x="392" y="560" textAnchor="middle" fontSize="18" fill="#68778f">{isOld ? '拖网逐段扫过' : '声呐一次扩散'}</text>
          </g>

          <text x="24" y="606" fontSize="19" fill="#68778f">候选框数量：{isOld ? '约 2000 个' : '测试取前 300 个'}</text>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 632, top: 0, width: 840, height: 622 }}>
        <div className="fc-h" style={{ marginBottom: 2 }}>三条实测流水线：各段耗时（毫秒）</div>
        <div className="fc-note" style={{ marginBottom: 8 }}>同一张图，K40 GPU；越短越好</div>

        <div style={{ position: 'relative', height: 300 }}>
          {ROWS.map((r, i) => {
            const active = r.id === pipe;
            const width = (r.total / 1900) * 100;
            return (
              <div key={r.id} className="fc-press" role="button" tabIndex={0} aria-pressed={active}
                onClick={() => setPipe(r.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPipe(r.id); } }}
                style={{
                  position: 'absolute', left: 0, right: 0, top: i * 96,
                  padding: '8px 14px', borderRadius: 14,
                  background: active ? 'rgba(240,126,71,0.10)' : 'transparent',
                  outline: active ? '3px solid #f07e47' : '3px solid transparent',
                  transition: 'background 260ms ease',
                }}>
                <div className="fc-row" style={{ justifyContent: 'space-between' }}>
                  <span className="fc-h" style={{ fontSize: 28, fontWeight: active ? 700 : 500 }}>
                    {active ? '▸ ' : ''}{r.label}
                  </span>
                  <span className="fc-num">{r.total} ms · {r.fps}</span>
                </div>
                <div style={{ height: 36, background: '#eef2f7', borderRadius: 8, marginTop: 6 }}>
                  <div style={{ display: 'flex', width: `${width}%`, height: '100%', borderRadius: 8, overflow: 'hidden', transition: 'width 420ms cubic-bezier(.22,.8,.3,1)' }}>
                    <div style={{ width: `${(r.conv / r.total) * 100}%`, background: '#27446e' }} />
                    <div style={{ width: `${(r.prop / r.total) * 100}%`, background: '#c43f52' }} />
                    <div style={{ width: `${(r.region / r.total) * 100}%`, background: '#b8c9a7' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="fc-legend" style={{ marginBottom: 10 }}>
          <span><i className="fc-dot" style={{ background: '#27446e' }} />卷积</span>
          <span><i className="fc-dot" style={{ background: '#c43f52' }} />候选区域</span>
          <span><i className="fc-dot" style={{ background: '#b8c9a7' }} />逐区域计算</span>
        </div>

        <div className={`fc-fb ${FEEDBACK[pipe].tone}`} style={{ marginTop: 'auto', minHeight: 84 }}>
          <span>{FEEDBACK[pipe].text}</span>
        </div>
        <div className="fc-note" style={{ marginTop: 8 }}>Table 5（第 8 页）：SS 的候选在 CPU 上计时，其余在 GPU。</div>
      </div>
    </div>
  );
}
