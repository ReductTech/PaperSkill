import React, { useEffect, useRef, useState } from 'react';

type S = 'train' | 'frozen' | 'off';

const STEP_TEXT = [
  '第 1 步：RPN 从 ImageNet 权重出发，用端到端训练学会给出候选区域。',
  '第 2 步：用第 1 步的候选区域训练检测器；此时两个网络各有一套卷积。',
  '第 3 步：用检测器权重初始化 RPN，冻结共享卷积，只调 RPN 独占的层。',
  '第 4 步：共享卷积仍冻结，只调检测头自己的层，四步走完形成统一网络。',
];
const STEP_TITLE = ['RPN 单独训练', '检测器单独训练', '冻结共享 · 训 RPN', '冻结共享 · 训检测头'];

const CHIP: Record<S, { fill: string; stroke: string; text: string; label: string }> = {
  train: { fill: 'rgba(240,126,71,0.16)', stroke: '#f07e47', text: '#c2410c', label: '可训练' },
  frozen: { fill: 'rgba(39,68,110,0.10)', stroke: '#27446e', text: '#27446e', label: '❄ 冻结' },
  off: { fill: 'rgba(104,119,143,0.06)', stroke: '#c9d3e0', text: '#9aa8bb', label: '尚未参与' },
};

export function FcFourStep() {
  const [step, setStep] = useState(1);
  const [stop2, setStop2] = useState(false);
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  const shared = !stop2 && step >= 3;
  const done = stop2 || step === 4;
  const map = done ? (stop2 ? 68.5 : 69.9) : null;
  const feedback = stop2
    ? { text: '停在第 2 步 = 不共享：68.5%。两套卷积各算一遍，RPN 也没用上检测器调过的特征。', tone: 'is-bad' }
    : step === 4
      ? { text: '四步走完：共享卷积两次冻结交接，69.9%。RPN 的边际成本因此只有 10ms。', tone: 'is-good' }
      : { text: STEP_TEXT[step - 1], tone: 'is-warn' };

  // 动画：可训练节点呼吸、冻结节点静止、数据流上的光点移动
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
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);

  // 每一步各节点处于什么状态
  const state = (() => {
    if (stop2) return { rpnConv: 'frozen' as S, rpnHead: 'frozen' as S, detConv: 'train' as S, detHead: 'train' as S, sharedConv: 'off' as S };
    if (step === 1) return { rpnConv: 'train' as S, rpnHead: 'train' as S, detConv: 'off' as S, detHead: 'off' as S, sharedConv: 'off' as S };
    if (step === 2) return { rpnConv: 'frozen' as S, rpnHead: 'frozen' as S, detConv: 'train' as S, detHead: 'train' as S, sharedConv: 'off' as S };
    if (step === 3) return { rpnConv: 'off' as S, rpnHead: 'train' as S, detConv: 'off' as S, detHead: 'frozen' as S, sharedConv: 'frozen' as S };
    return { rpnConv: 'off' as S, rpnHead: 'frozen' as S, detConv: 'off' as S, detHead: 'train' as S, sharedConv: 'frozen' as S };
  })();

  const convY = shared ? 150 : 0;
  const laneTop = 96;
  const laneBottom = 218;

  const drawConv = (x: number, y: number, st: S, keyPrefix: string) => {
    const c = CHIP[st];
    return (
      <g key={keyPrefix}>
        {st === 'train' ? (
          <rect x={x - 6} y={y - 6} width={5 * 74 + 12} height={72} rx="12"
            fill="none" stroke="#f07e47" strokeWidth="3" opacity={0.18 + 0.32 * pulse} />
        ) : null}
        {[1, 2, 3, 4, 5].map((n) => (
          <g key={n}>
            <rect x={x + (n - 1) * 74} y={y} width="64" height="60" rx="8" fill={c.fill} stroke={c.stroke} strokeWidth="2.5" />
            <text x={x + (n - 1) * 74 + 32} y={y + 38} textAnchor="middle" fontSize="20" fill={c.text}>conv{n}</text>
          </g>
        ))}
        <text x={x + 5 * 74 - 5} y={y - 14} textAnchor="end" fontSize="21" fill={c.text}>{c.label}</text>
      </g>
    );
  };

  const drawHead = (x: number, y: number, st: S, label: string) => {
    const c = CHIP[st];
    return (
      <g>
        {st === 'train' ? (
          <rect x={x - 6} y={y - 6} width="212" height="72" rx="12" fill="none"
            stroke="#f07e47" strokeWidth="3" opacity={0.18 + 0.32 * pulse} />
        ) : null}
        <rect x={x} y={y} width="200" height="60" rx="10" fill={c.fill} stroke={c.stroke} strokeWidth="2.5" />
        <text x={x + 100} y={y + 28} textAnchor="middle" fontSize="21" fill={c.text}>{label}</text>
        <text x={x + 100} y={y + 50} textAnchor="middle" fontSize="19" fill={c.text}>{c.label}</text>
      </g>
    );
  };

  const drawImage = (x: number, y: number, st: S, label: string) => {
    const c = CHIP[st];
    return (
      <g>
        <rect x={x} y={y} width="96" height="60" rx="8" fill="#fff" stroke={c.stroke} strokeWidth="2.5" opacity={st === 'off' ? 0.5 : 1} />
        <text x={x + 48} y={y + 36} textAnchor="middle" fontSize="19" fill={c.text}>{label}</text>
      </g>
    );
  };

  const flowDots = (x1: number, x2: number, y: number, color: string, phase = 0) => (
    <g>
      {[0, 1, 2].map((k) => {
        const p = (t * 0.6 + k / 3 + phase) % 1;
        return <circle key={k} cx={x1 + (x2 - x1) * p} cy={y} r="4" fill={color} opacity={0.75 * Math.sin(Math.PI * p)} />;
      })}
    </g>
  );

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 1472, height: 380 }}>
        <svg viewBox="0 0 1472 380" className="fc-svg" role="img"
          aria-label="四步交替训练中，每一步哪些层可训练、哪些层被冻结">
          <rect x="0" y="0" width="1472" height="380" fill="#fbfdff" rx="16" />
          <text x="28" y="34" fontSize="24" fontWeight="700" fill="#21324a">
            {shared ? '共享一套卷积：conv1–conv5 冻结，分头训练' : '各训各的卷积：RPN 与检测器各有一套'}
          </text>
          <text x="28" y="62" fontSize="19" fill="#68778f">橙色=本步在训练；蓝色=本步冻结（参数固定，只做前向）；灰色=本步尚未参与。</text>

          {shared ? (
            <g>
              {drawImage(28, convY, 'off', '图像')}
              <line x1="124" y1={convY + 30} x2="166" y2={convY + 30} stroke="#9aa8bb" strokeWidth="3" />
              {drawConv(166, convY, 'frozen', 'shared')}
              {flowDots(130, 160, convY + 30, '#27446e', 0.2)}
              {/* 分叉到两个头 */}
              <path d={`M536 ${convY + 30} L600 ${convY + 30} L600 ${laneTop + 30} M600 ${convY + 30} L600 ${laneBottom + 30}`}
                fill="none" stroke="#27446e" strokeWidth="3" opacity="0.6" />
              <line x1="600" y1={laneTop + 30} x2="650" y2={laneTop + 30} stroke="#27446e" strokeWidth="3" opacity="0.6" />
              <line x1="600" y1={laneBottom + 30} x2="650" y2={laneBottom + 30} stroke="#27446e" strokeWidth="3" opacity="0.6" />
              {flowDots(540, 596, convY + 30, '#f07e47', 0)}
              {drawHead(650, laneTop, state.rpnHead, 'RPN 头')}
              {drawHead(650, laneBottom, state.detHead, '检测头')}
            </g>
          ) : (
            <g>
              {/* 上车道：RPN */}
              {drawImage(28, laneTop, state.rpnConv === 'off' ? 'off' : 'frozen', '图像')}
              <line x1="124" y1={laneTop + 30} x2="166" y2={laneTop + 30} stroke="#9aa8bb" strokeWidth="3" />
              {drawConv(166, laneTop, state.rpnConv, 'rpn')}
              {state.rpnConv !== 'off' ? flowDots(130, 160, laneTop + 30, '#c43f52', 0) : null}
              <line x1="536" y1={laneTop + 30} x2="620" y2={laneTop + 30} stroke="#9aa8bb" strokeWidth="3" />
              {drawHead(620, laneTop, state.rpnHead, 'RPN 头')}

              {/* 下车道：检测器 */}
              {drawImage(28, laneBottom, state.detConv === 'off' ? 'off' : 'frozen', '图像')}
              <line x1="124" y1={laneBottom + 30} x2="166" y2={laneBottom + 30} stroke="#9aa8bb" strokeWidth="3" />
              {drawConv(166, laneBottom, state.detConv, 'det')}
              {state.detConv !== 'off' ? flowDots(130, 160, laneBottom + 30, '#228d5c', 0.3) : null}
              <line x1="536" y1={laneBottom + 30} x2="620" y2={laneBottom + 30} stroke="#9aa8bb" strokeWidth="3" />
              {drawHead(620, laneBottom, state.detHead, '检测头')}
            </g>
          )}

          {/* 第 1 步：检测器车道未开始 */}
          {!shared && step === 1 ? (
            <text x="840" y={laneBottom + 34} fontSize="19" fill="#9aa8bb">第 2 步才会用 RPN 的候选区域训练检测器</text>
          ) : null}

          {/* 四步卡片 */}
          {[1, 2, 3, 4].map((n) => {
            const x = 28 + (n - 1) * 350;
            const active = step === n;
            return (
              <g key={n} className="fc-press" role="button" tabIndex={0} aria-pressed={active}
                onClick={() => setStep(n)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setStep(n); } }}>
                <rect x={x} y="300" width="330" height="62" rx="12"
                  fill={active ? 'rgba(240,126,71,0.12)' : '#fff'}
                  stroke={active ? '#f07e47' : '#d7deea'} strokeWidth={active ? 3 : 2}
                  style={{ transition: 'fill 200ms ease, stroke 200ms ease' }} />
                <circle cx={x + 34} cy="331" r="17" fill={active ? '#f07e47' : '#eef2f7'} />
                <text x={x + 34} y="339" textAnchor="middle" fontSize="22" fontWeight="700"
                  fill={active ? '#fff' : '#68778f'}>{n}</text>
                <text x={x + 62} y="340" fontSize="22" fontWeight={active ? 700 : 400}
                  fill={active ? '#c2410c' : '#21324a'}>{STEP_TITLE[n - 1]}</text>
                {active ? (
                  <rect x={x} y="300" width="330" height="62" rx="12" fill="none"
                    stroke="#f07e47" strokeWidth="2" opacity={0.25 + 0.35 * pulse} />
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 0, top: 400, width: 900, height: 130, gap: 10 }}>
        <div className="fc-row" style={{ gap: 16, alignItems: 'center' }}>
          <button className="fc-switch" onClick={() => setStop2((v) => !v)} aria-pressed={stop2}>
            <span className={`fc-track ${stop2 ? 'is-on' : ''}`}><span className="fc-knob" /></span>
            <span>停在第 2 步（不共享）</span>
          </button>
        </div>
        <div className="fc-note">第 3、4 步都冻结共享层，只调各自独有的层；这正是“交替”的含义。</div>
      </div>

      <div className="fc-abs fc-panel fc-col" style={{ left: 920, top: 400, width: 552, height: 130, justifyContent: 'center', gap: 4 }}>
        <span className="fc-muted">VOC 2007 test mAP</span>
        <span className="fc-big" style={{ color: map === null ? '#68778f' : map === 69.9 ? '#228d5c' : '#c43f52' }}>
          {map === null ? '—' : `${map}%`}
        </span>
        <span className="fc-note">{map === null ? '走完第 4 步才有最终模型' : stop2 ? '停在第 2 步的支线' : '四步走完的共享模型'}</span>
      </div>

      <div className="fc-abs" style={{ left: 0, top: 548, width: 1472, height: 84 }}>
        <div className={`fc-fb ${feedback.tone}`} style={{ height: '100%' }}>
          <span>{feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
