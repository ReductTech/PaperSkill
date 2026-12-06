import React, { useEffect, useRef, useState } from 'react';

// VGG-16 各级特征图在 1000×600 输入下的空间尺寸（stride 2 每次减半）
const STAGES: { name: string; size: number; cells: number; label: string }[] = [
  { name: 'conv1', size: 8, cells: 1000 * 600, label: '1000×600' },
  { name: 'conv2', size: 6, cells: 500 * 300, label: '500×300' },
  { name: 'conv3', size: 5, cells: 250 * 150, label: '250×150' },
  { name: 'conv4', size: 4, cells: 125 * 75, label: '125×75' },
  { name: 'conv5', size: 3, cells: 63 * 38, label: '63×38' },
];

function ConvGrid({ x, y, w, h, stage, t, tone, showLabels = true }: {
  x: number; y: number; w: number; h: number;
  stage: (typeof STAGES)[number]; t: number; tone: string; showLabels?: boolean;
}) {
  const n = stage.size;
  const pad = 5;
  const cw = (w - pad * 2) / n;
  const ch = (h - pad * 2) / n;
  const step = Math.floor(t * 2) % (n * n);
  const hx = step % n;
  const hy = Math.floor(step / n);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#fff" stroke={tone} strokeWidth="2" opacity="0.95" />
      {Array.from({ length: n * n }, (_, i) => {
        const cx = x + pad + (i % n) * cw;
        const cy = y + pad + Math.floor(i / n) * ch;
        const on = i % n === hx && Math.floor(i / n) === hy;
        return <rect key={i} x={cx} y={cy} width={cw - 1.5} height={ch - 1.5}
          fill={on ? tone : 'rgba(39,68,110,0.06)'} opacity={on ? 0.85 : 1} rx="1.5" />;
      })}
      {/* 3×3 卷积核覆盖的位置 */}
      <rect x={x + pad + hx * cw - 1} y={y + pad + hy * ch - 1}
        width={cw * 3 - 1} height={ch * 3 - 1} fill="none" stroke={tone} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.75" />
      {showLabels ? (
        <>
          <text x={x + w / 2} y={y + h + 22} textAnchor="middle" fontSize="19" fontWeight="700" fill={tone}>{stage.name}</text>
          <text x={x + w / 2} y={y + h + 44} textAnchor="middle" fontSize="16" fill="#68778f">{stage.label}</text>
        </>
      ) : null}
    </g>
  );
}

export function FcShare() {
  const [shared, setShared] = useState(true);
  const feedback = shared
    ? { text: '共享卷积并走完四步：69.9%。RPN 与检测头读同一份卷积特征，RPN 只多算 3×3 与两个 1×1，边际 10ms。', tone: 'is-good' }
    : { text: '各自独立（等价于停在第 2 步）：68.5%。卷积要算两遍，RPN 也用不上检测器调过的特征。', tone: 'is-bad' };

  const [t, setT] = useState(0);
  const [mix, setMix] = useState(shared ? 0 : 1);
  const mixRef = useRef(shared ? 0 : 1);
  const tRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const target = shared ? 0 : 1;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc >= 0.033) {
        acc = 0;
        tRef.current += dt;
        setT(tRef.current);
        const cur = mixRef.current;
        const next = cur + (target - cur) * 0.14;
        mixRef.current = Math.abs(target - next) < 0.004 ? target : next;
        setMix(mixRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [shared]);

  const sonar = (t * 0.5) % 1;
  const accent = shared ? '#228d5c' : '#c43f52';
  const chart = shared ? { v: 69.9, label: '共享卷积', tone: '#228d5c' } : { v: 68.5, label: '独立卷积', tone: '#c43f52' };
  const gridW = 96;
  const gridX = (i: number) => 20 + i * 104;

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 1000, height: 470 }}>
        <svg viewBox="0 0 1000 470" className="fc-svg" role="img"
          aria-label={shared ? '一条船一套声呐，conv1 到 conv5 的特征图逐层缩小，两层共享' : '两条船各有一套声呐，两条流水线各自算一遍卷积'}>
          <defs>
            <linearGradient id="fc-share-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={shared ? '#f1f8ec' : '#fdf1f2'} />
              <stop offset="100%" stopColor={shared ? '#e4eedb' : '#f6e2e4'} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1000" height="212" fill="url(#fc-share-water)" rx="14" />
          <rect x="0" y="0" width="1000" height="30" className="fc-bank" />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={`v${i}`} x1={44 + i * 100} y1="30" x2={44 + i * 100} y2="212" className="fc-grid" />
          ))}

          {/* 状态徽标 */}
          <g>
            <rect x="22" y="42" width={shared ? 258 : 276} height="44" rx="22"
              fill={shared ? 'rgba(34,141,92,0.12)' : 'rgba(196,63,82,0.12)'} stroke={accent} strokeWidth="2" />
            <circle cx="48" cy="64" r="8" fill={accent} />
            <text x="68" y="73" fontSize="23" fontWeight="700" fill={accent}>
              {shared ? '1 套卷积 · 边际 10ms' : '2 套卷积 · 全量重算'}
            </text>
          </g>

          <g opacity={1 - mix}>
            <path d="M402 142 Q500 186 598 142 L576 164 Q500 198 424 164 Z" className="fc-hull" />
            <line x1="500" y1="118" x2="500" y2="142" stroke="#21324a" strokeWidth="4" />
            <path d="M470 118 L530 118 L500 86 Z" fill="#27446e" opacity="0.9" />
            <circle cx="500" cy="172" r="6" fill="#27446e" />
            {[0, 1, 2].map((i) => {
              const p = (sonar + i / 3) % 1;
              return <circle key={`s${i}`} cx="500" cy="172" r={12 + p * 64} fill="none"
                stroke="#27446e" strokeWidth="3" opacity={0.42 * (1 - p)} />;
            })}
            <text x="500" y="204" textAnchor="middle" fontSize="21" fill="#27446e">一条船、一套声呐：两个头读同一份卷积特征</text>
            <path d="M470 142 L330 86 M530 142 L670 86" stroke="#228d5c" strokeWidth="2.5" strokeDasharray="7 6" opacity="0.65" />
            <g>
              <rect x="230" y="86" width="180" height="40" rx="10" fill="rgba(34,141,92,0.10)" stroke="#228d5c" strokeWidth="2" />
              <text x="320" y="113" textAnchor="middle" fontSize="22" fill="#228d5c">RPN 头</text>
              <rect x="590" y="86" width="180" height="40" rx="10" fill="rgba(34,141,92,0.10)" stroke="#228d5c" strokeWidth="2" />
              <text x="680" y="113" textAnchor="middle" fontSize="22" fill="#228d5c">检测头</text>
            </g>
          </g>

          <g opacity={mix}>
            {[300, 700].map((cx, ri) => (
              <g key={cx}>
                <path d={`M${cx - 64} 142 Q${cx} 178 ${cx + 64} 142 L${cx + 50} 162 Q${cx} 186 ${cx - 50} 162 Z`} className="fc-hull" />
                <line x1={cx} y1="124" x2={cx} y2="142" stroke="#21324a" strokeWidth="4" />
                <path d={`M${cx - 20} 124 L${cx + 20} 124 L${cx} 100 Z`} fill="#c43f52" opacity="0.9" />
                <circle cx={cx} cy="162" r="5" fill="#c43f52" />
                {[0, 1, 2].map((i) => {
                  const p = (sonar + i / 3 + ri * 0.16) % 1;
                  return <circle key={`s${i}`} cx={cx} cy="162" r={10 + p * 50} fill="none"
                    stroke="#c43f52" strokeWidth="3" opacity={0.38 * (1 - p)} />;
                })}
              </g>
            ))}
            <text x="500" y="204" textAnchor="middle" fontSize="21" fill="#c43f52">两条船、两套声呐：卷积从头再算一遍</text>
          </g>

          {/* 卷积层：真实特征图网格 */}
          <g>
            <text x="20" y="240" fontSize="21" fill="#68778f">{shared ? 'VGG-16 共享卷积层：特征图逐层减半，3×3 卷积核在每层滑动' : '两套卷积：两条流水线各自从头计算，特征图不共享'}</text>

            <g opacity={1 - mix}>
              {STAGES.map((s, i) => (
                <ConvGrid key={s.name} x={gridX(i)} y={248} w={gridW} h={62} stage={s} t={t + i * 0.35} tone="#228d5c" />
              ))}
              <path d="M546 288 L600 270 M546 288 L600 316" stroke="#21324a" strokeWidth="3" fill="none" />
              <rect x="600" y="248" width="180" height="44" rx="9" fill="rgba(34,141,92,0.10)" stroke="#228d5c" strokeWidth="2" />
              <text x="690" y="277" textAnchor="middle" fontSize="22" fill="#228d5c">RPN 头</text>
              <rect x="600" y="304" width="180" height="44" rx="9" fill="rgba(34,141,92,0.10)" stroke="#228d5c" strokeWidth="2" />
              <text x="690" y="333" textAnchor="middle" fontSize="22" fill="#228d5c">检测头</text>
              <text x="20" y="404" fontSize="20" fill="#228d5c">卷积只算一遍；RPN 只额外加 3×3 与两个 1×1 的小网络，边际 10ms/图</text>
              <text x="20" y="430" fontSize="19" fill="#9aa8bb">输入按短边 600 缩放；共享层的总步幅为 16，因此 conv5 约 63×38。</text>
            </g>

            <g opacity={mix}>
              {[0, 1].map((row) => (
                <g key={row}>
                  {STAGES.map((s, i) => (
                    <ConvGrid key={s.name} x={gridX(i)} y={row === 0 ? 244 : 322} w={gridW} h={52} showLabels={false}
                      stage={s} t={t + i * 0.35 + row * 0.5} tone="#c43f52" />
                  ))}
                  <path d={`M546 ${270 + row * 78} L600 ${row === 0 ? 277 : 363}`} stroke="#c43f52" strokeWidth="2.5" fill="none" opacity="0.7" />
                  <rect x="600" y={row === 0 ? 256 : 342} width="180" height="42" rx="9"
                    fill="rgba(196,63,82,0.08)" stroke="#c43f52" strokeWidth="2" />
                  <text x="690" y={row === 0 ? 284 : 370} textAnchor="middle" fontSize="22" fill="#c43f52">
                    {row === 0 ? 'RPN 头' : '检测头'}
                  </text>
                </g>
              ))}
              <text x="20" y="402" fontSize="20" fill="#c43f52">两套卷积各自从头算一遍，特征图不共享</text>
              <text x="20" y="430" fontSize="19" fill="#9aa8bb">结构上是两趟完整的前向，不是实测毫秒数。</text>
            </g>
          </g>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 1024, top: 0, width: 448, height: 470 }}>
        <div className="fc-h">VOC 2007 test mAP</div>
        <div className="fc-note" style={{ marginBottom: 6 }}>VGG-16，300 个候选，越高越好</div>
        <svg viewBox="0 0 448 320" className="fc-svg" role="img" aria-label="共享 69.9 与独立 68.5 的 mAP 对比，选中的一根加粗">
          <line x1="40" y1="280" x2="430" y2="280" className="fc-axis" />
          {[0, 20, 40, 60, 80].map((v) => (
            <g key={v}>
              <line x1="40" y1={280 - (v / 80) * 240} x2="430" y2={280 - (v / 80) * 240} className="fc-gridline" />
              <text x="8" y={286 - (v / 80) * 240} className="fc-tick" fontSize="24">{v}</text>
            </g>
          ))}
          {[
            { x: 80, v: 69.9, label: '共享', tone: '#228d5c', active: shared },
            { x: 260, v: 68.5, label: '独立', tone: '#c43f52', active: !shared },
          ].map((b) => (
            <g key={b.label}>
              <rect x={b.x} y={280 - (b.v / 80) * 240} width="104" height={(b.v / 80) * 240}
                fill={b.tone} opacity={b.active ? 0.3 : 0.1} rx="6"
                style={{ transition: 'opacity 280ms ease' }} />
              {b.active ? (
                <rect x={b.x} y={280 - (b.v / 80) * 240} width="104" height={(b.v / 80) * 240}
                  fill="none" stroke={b.tone} strokeWidth="3" rx="6" />
              ) : null}
              <rect x={b.x} y={280 - (b.v / 80) * 240} width="104" height="7" fill={b.tone}
                opacity={b.active ? 1 : 0.45} rx="3" />
              <text x={b.x + 52} y={268 - (b.v / 80) * 240} textAnchor="middle"
                fontSize={b.active ? 38 : 30} fontWeight="700"
                fill={b.active ? b.tone : '#9aa8bb'} style={{ transition: 'font-size 220ms ease' }}>{b.v}</text>
              <text x={b.x + 52} y="314" textAnchor="middle" fontSize="26"
                fontWeight={b.active ? 700 : 400}
                fill={b.active ? '#21324a' : '#9aa8bb'}>{b.label}</text>
            </g>
          ))}
        </svg>
        <div className="fc-note" style={{ marginTop: 4 }}>
          {shared
            ? <>当前 69.9%，比独立高 <b>1.4</b> 个点。</>
            : <>当前 68.5%，比共享低 <b>1.4</b> 个点。</>}
        </div>
      </div>

      <div className="fc-abs fc-row" style={{ left: 0, top: 486, width: 1472, height: 136, gap: 32 }}>
        <div className="fc-col" style={{ width: 560, gap: 10 }}>
          <div className="fc-note">选择训练方式（两者只能选一个）</div>
          <div className="seg" role="radiogroup" aria-label="卷积共享方式">
            <button className={`seg-btn ${shared ? 'is-on' : ''}`} role="radio" aria-checked={shared}
              onClick={() => setShared(true)}>
              共享卷积 · 走完四步 <b>69.9%</b>
            </button>
            <button className={`seg-btn ${!shared ? 'is-on' : ''}`} role="radio" aria-checked={!shared}
              onClick={() => setShared(false)}>
              独立卷积 · 停在第 2 步 <b>68.5%</b>
            </button>
          </div>
        </div>
        <div className={`fc-fb ${feedback.tone}`} style={{ flex: 1, minHeight: 120 }}>
          <span>{feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
