import React, { useEffect, useRef, useState } from 'react';

const BARS = [
  { key: 'full', label: '完整', value: 56.8, tone: '#228d5c' },
  { key: 'noreg', label: '去 reg', value: 52.1, tone: '#f07e47' },
  { key: 'ncls', label: '去 cls', value: 44.6, tone: '#c43f52' },
];

export function FcAblation() {
  const [cls, setCls] = useState(true);
  const [reg, setReg] = useState(true);
  const [tick, setTick] = useState(0);
  const [flash, setFlash] = useState(0);
  const flashRef = useRef(0);
  const tickRef = useRef(0);
  const activeKey = !cls ? 'ncls' : !reg ? 'noreg' : 'full';
  const active = BARS.find((b) => b.key === activeKey)!;

  // 动画：选中柱呼吸、每次切换时闪一下、耗时条宽度过渡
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
        tickRef.current += dt;
        setTick(tickRef.current);
        if (flashRef.current > 0) {
          flashRef.current = Math.max(0, flashRef.current - dt * 1.6);
          setFlash(flashRef.current);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    flashRef.current = 1;
    setFlash(1);
  }, [activeKey]);
  // 画布柱状图已经标出当前设定的 mAP，右栏不再重复同一个数，只留文字反馈。
  const feedback = !cls
    ? { text: '没有 cls 得分，候选无法排序，只取前 100 个：44.6%（300 个时 51.4，1000 个时 55.8）。', tone: 'is-bad' }
    : !reg
      ? { text: '没有回归，候选退回锚框本身：52.1%（1000 个时 51.3）：高质量候选主要靠回归框。', tone: 'is-bad' }
      : { text: '两个分支都在：56.8%（ZF）；VGG 系统 198ms（5fps），SS 流程要 1830ms。', tone: 'is-good' };

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 860, height: 560 }}>
        <svg viewBox="0 0 860 560" className="fc-svg" role="img"
          aria-label="打开或关闭 cls 与 reg 分支时的 mAP 柱状图">
          <text x="70" y="34" fontSize="28" fill="#68778f">VOC 2007 test mAP（%）· Fast R-CNN + ZF 检测器</text>
          <line x1="70" y1="470" x2="830" y2="470" className="fc-axis" />
          {[0, 20, 40, 60].map((v) => (
            <g key={v}>
              <line x1="70" y1={470 - (v / 60) * 380} x2="830" y2={470 - (v / 60) * 380} className="fc-gridline" />
              <text x="34" y={478 - (v / 60) * 380} textAnchor="end" className="fc-tick" fontSize="28">{v}</text>
            </g>
          ))}
          {BARS.map((b, i) => {
            const h = (b.value / 60) * 380;
            const x = 110 + i * 240;
            const on = activeKey === b.key;
            const pop = on ? 1 + 0.06 * flash : 1;
            const pulse = 0.5 + 0.5 * Math.sin(tick * 2.4);
            return (
              <g key={b.key} style={{ opacity: on ? 1 : 0.45, transition: 'opacity 260ms ease' }}>
                {on ? (
                  <rect x={x - 8} y={470 - h - 8} width="156" height={h + 8} rx="10"
                    fill="none" stroke={b.tone} strokeWidth="3" opacity={0.25 + 0.35 * pulse} />
                ) : null}
                <rect x={x + (140 * (1 - pop)) / 2} y={470 - h} width={140 * pop} height={h} fill={b.tone} opacity="0.85" rx="6" />
                <rect x={x + (140 * (1 - pop)) / 2} y={470 - h} width={140 * pop} height="8" fill={b.tone} rx="4" />
                <text x={x + 70} y={470 - h + 46} textAnchor="middle" fontSize="32" fontWeight="700" fill="#fff">{b.value}</text>
                <text x={x + 70} y="506" textAnchor="middle" fontSize="28" fill="#21324a">{b.label}</text>
                {on ? (
                  <g>
                    <rect x={x + 34} y={470 - h - 34} width="72" height="26" rx="13" fill={b.tone} />
                    <text x={x + 70} y={470 - h - 15} textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff">当前设定</text>
                  </g>
                ) : null}
                {!on && b.key !== 'full' ? (
                  <text x={x + 70} y={470 - h - 14} textAnchor="middle" fontSize="24" fill="#9aa8bb">−{(56.8 - b.value).toFixed(1)}</text>
                ) : null}
              </g>
            );
          })}
          <text x="70" y="548" fontSize="28" fill="#68778f">Table 2：检测器固定，只换测试候选</text>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 884, top: 0, width: 588, height: 622, gap: 12 }}>
        <div className="fc-h">关掉哪个分支会掉点</div>
        <button className="fc-switch" onClick={() => setCls((v) => !v)} aria-pressed={cls}>
          <span className={`fc-track ${cls ? 'is-on' : ''}`}><span className="fc-knob" /></span>
          <span>保留 cls（目标性得分）</span>
        </button>
        <button className="fc-switch" onClick={() => setReg((v) => !v)} aria-pressed={reg} disabled={!cls}
          style={{ opacity: cls ? 1 : 0.45 }}>
          <span className={`fc-track ${reg && cls ? 'is-on' : ''}`}><span className="fc-knob" /></span>
          <span>保留 reg（边界框回归）</span>
        </button>
        {!cls && <div className="fc-note">论文没有“同时去掉 cls 与 reg”的设定，所以 reg 开关在此停用。</div>}
        <div className="fc-panel fc-col" style={{ gap: 6 }}>
          <span className="fc-muted">整条系统耗时（Table 5，不受开关影响）</span>
          <div className="fc-row" style={{ gap: 10 }}>
            <span style={{ width: 70 }}>SS</span>
            <div style={{ height: 30, background: '#c43f52', width: `${(1830 / 1900) * 100}%`, borderRadius: 6, opacity: 0.7, transition: 'width 300ms ease' }} />
            <span className="fc-num">1830ms</span>
          </div>
          <div className="fc-row" style={{ gap: 10 }}>
            <span style={{ width: 70 }}>RPN</span>
            <div style={{ height: 30, background: '#228d5c', width: `${(198 / 1900) * 100}%`, borderRadius: 6, transition: 'width 300ms ease' }} />
            <span className="fc-num">198ms</span>
          </div>
        </div>
        <div className={`fc-fb ${feedback.tone}`} style={{ marginTop: 'auto' }}>
          <span>{feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
