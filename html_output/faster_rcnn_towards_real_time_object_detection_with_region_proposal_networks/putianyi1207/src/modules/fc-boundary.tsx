import React, { useEffect, useRef, useState } from 'react';

export function FcBoundary() {
  const [mode, setMode] = useState<'two' | 'one'>('two');
  const [boundary, setBoundary] = useState<'ignore' | 'count'>('ignore');
  const [t, setT] = useState(0);
  const [anim, setAnim] = useState(1);
  const animRef = useRef(1);
  const prevMode = useRef<'two' | 'one'>('two');
  const tRef = useRef(0);
  const isTwo = mode === 'two';
  const fail = boundary === 'count';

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
        if (animRef.current < 1) {
          animRef.current = Math.min(1, animRef.current + dt * 2.6);
          setAnim(animRef.current);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 切换阶段时重播一次增长动画（首屏不播）
  useEffect(() => {
    if (prevMode.current === mode) return;
    prevMode.current = mode;
    animRef.current = 0;
    setAnim(0);
  }, [mode]);

  const ease = 1 - Math.pow(1 - anim, 3);
  const wave = (t * 0.55) % 1;
  const netSwing = Math.sin(t * 1.2) * 18;

  const feedback = isTwo
    ? fail
      ? { text: '两阶段 58.7%，但训练若把越界锚框也算进去，回归目标无定义，误差项难以纠正——所以训练忽略、测试裁剪。', tone: 'is-warn' }
      : { text: '受控设定下两阶段 58.7%：先给类别无关的候选，再做类别相关的检测，候选只需 300 个。', tone: 'is-good' }
    : fail
      ? { text: '单阶段 53.9%，候选却有 20000 个：越界锚框若也算进损失，误差项会把训练带偏。', tone: 'is-bad' }
      : { text: '同一套 ZF + Fast R-CNN 下，稠密滑窗 53.9%，低 4.8 个点，候选却多 60 多倍（20000 个）。', tone: 'is-bad' };

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 1472, height: 320 }}>
        <svg viewBox="0 0 1472 320" className="fc-svg" role="img"
          aria-label="两阶段先撒网再抄网，单阶段在整片水域逐个捞">
          <rect x="0" y="0" width="1472" height="320" fill="#e9f0e1" rx="16" />
          <rect x="0" y="0" width="1472" height="26" className="fc-bank" />

          {/* 两阶段面板 */}
          <g style={{ transition: 'opacity 260ms ease' }} opacity={isTwo ? 1 : 0.38}
            onClick={() => setMode('two')} className="fc-press">
            <rect x="24" y="42" width="690" height="252" rx="12" fill="rgba(255,255,255,0.6)"
              stroke={isTwo ? '#f07e47' : '#d7deea'} strokeWidth={isTwo ? 4 : 2} />
            <text x="44" y="80" fontSize="27" fontWeight={isTwo ? 700 : 400} fill={isTwo ? '#c2410c' : '#68778f'}>两阶段：先撒网，再抄网</text>
            {isTwo ? (
              <g>
                <rect x="556" y="54" width="132" height="34" rx="17" fill="#f07e47" />
                <text x="622" y="77" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">当前查看</text>
              </g>
            ) : null}
            <path d={`M${120 + netSwing} 210 Q${320 + netSwing} 280 ${520 + netSwing} 210`}
              fill="none" stroke="#27446e" strokeWidth="5" opacity="0.85" />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1={130 + i * 32 + netSwing} y1="216" x2={140 + i * 32 + netSwing} y2="252"
                stroke="#27446e" strokeWidth="2" opacity="0.45" />
            ))}
            {[0, 1, 2].map((i) => {
              const r = 26 + 4 * Math.sin(t * 2 + i * 0.8);
              return (
                <g key={i}>
                  <circle cx={230 + i * 120} cy="196" r={r} fill="none" stroke="#228d5c" strokeWidth="4" />
                  <rect x={206 + i * 120} y="172" width="48" height="48" fill="rgba(34,141,92,0.08)" stroke="#228d5c" strokeWidth="3" />
                  <line x1={230 + i * 120} y1="170" x2={230 + i * 120} y2="150" stroke="#228d5c" strokeWidth="2" strokeDasharray="5 4" opacity="0.7" />
                </g>
              );
            })}
            <text x="120" y="292" fontSize="27" fontWeight={isTwo ? 700 : 400} fill={isTwo ? '#228d5c' : '#68778f'}>
              候选 300 个 → 逐区域判类别
            </text>
          </g>

          {/* 单阶段面板 */}
          <g style={{ transition: 'opacity 260ms ease' }} opacity={isTwo ? 0.38 : 1}
            onClick={() => setMode('one')} className="fc-press">
            <rect x="756" y="42" width="690" height="252" rx="12" fill="rgba(255,255,255,0.6)"
              stroke={!isTwo ? '#f07e47' : '#d7deea'} strokeWidth={!isTwo ? 4 : 2} />
            <text x="776" y="80" fontSize="27" fontWeight={!isTwo ? 700 : 400} fill={!isTwo ? '#c2410c' : '#68778f'}>单阶段：整片水域稠密滑捞</text>
            {!isTwo ? (
              <g>
                <rect x="1290" y="54" width="132" height="34" rx="17" fill="#f07e47" />
                <text x="1356" y="77" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">当前查看</text>
              </g>
            ) : null}
            {Array.from({ length: 36 }, (_, i) => {
              const col = i % 9;
              const row = Math.floor(i / 9);
              const near = Math.abs(col / 8 - wave) < 0.1;
              return (
                <rect key={i} x={776 + col * 58} y={110 + row * 48} width="46" height="38"
                  fill={near ? 'rgba(196,63,82,0.22)' : 'none'} stroke="#c43f52"
                  strokeWidth={near ? 2.6 : 2} opacity={near ? 0.95 : 0.6} />
              );
            })}
            <text x="776" y="292" fontSize="27" fontWeight={!isTwo ? 700 : 400} fill={!isTwo ? '#c43f52' : '#68778f'}>
              候选 20000 个 → 全部判类别
            </text>
          </g>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 0, top: 336, width: 860, height: 330, gap: 10 }}>
        <div className="fc-row" style={{ gap: 12 }}>
          <button className="fc-btn" aria-pressed={isTwo} onClick={() => setMode('two')}>两阶段</button>
          <button className="fc-btn" aria-pressed={!isTwo} onClick={() => setMode('one')}>单阶段（稠密滑窗）</button>
        </div>
        <div className="fc-row" style={{ gap: 28, alignItems: 'flex-end' }}>
          {[{ l: '两阶段', v: 58.7, on: isTwo }, { l: '单阶段', v: 53.9, on: !isTwo }].map((b) => (
            <div key={b.l} className="fc-col" style={{ alignItems: 'center', gap: 4, opacity: b.on ? 1 : 0.5, transition: 'opacity 240ms ease' }}>
              <span className="fc-big" style={{ fontSize: b.on ? 38 : 32, color: b.on ? '#228d5c' : '#68778f', transition: 'font-size 240ms ease' }}>
                {(b.v * (b.on ? ease : 1)).toFixed(1)}
              </span>
              <div style={{ width: 96, height: 10, background: b.on ? '#228d5c' : '#d7deea', borderRadius: 4, transition: 'background 240ms ease' }} />
              <span className="fc-muted">{b.l} mAP</span>
            </div>
          ))}
          <div className="fc-col" style={{ gap: 4 }}>
            <span className="fc-h" style={{ fontSize: 26 }}>{isTwo ? '候选 300 个' : '候选 20000 个'}</span>
            <span className="fc-muted" style={{ fontSize: 20 }}>同 ZF + Fast R-CNN；{isTwo ? '高 4.8 点' : '低 4.8 点，多 60 多倍'}</span>
          </div>
        </div>
        <div className="fc-note">这是 2015 年的受控模拟（单阶段仿 OverFeat），换掉这两个前提后需要重新验证。</div>
      </div>

      <div className="fc-abs fc-col" style={{ left: 884, top: 336, width: 588, height: 330, gap: 10 }}>
        <div className="fc-h" style={{ fontSize: 28 }}>跨边界锚框怎么算</div>
        <div className="fc-row" style={{ gap: 10 }}>
          <button className="fc-btn" aria-pressed={!fail} onClick={() => setBoundary('ignore')}>训练时忽略</button>
          <button className="fc-btn" aria-pressed={fail} onClick={() => setBoundary('count')}>训练时也算</button>
        </div>
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-muted">每图参与损失的锚框</span>
          <span className="fc-num" style={{ fontSize: 32, color: fail ? '#c43f52' : '#228d5c', transition: 'color 220ms ease' }}>
            {fail ? '约 20000' : '约 6000'}
          </span>
        </div>
        <div className="fc-note">{fail ? '越界锚框的回归目标无定义，强行计入会引入难以纠正的误差。' : '训练只保留完整落在图内的锚框（两万剩约六千），测试再对整图计算并裁剪。'}</div>
        <div className={`fc-fb ${fail ? 'is-bad' : 'is-good'}`} style={{ minHeight: 92, marginTop: 'auto' }}>
          <span>{feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
