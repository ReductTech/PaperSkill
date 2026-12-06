import React, { useEffect, useRef, useState } from 'react';

const VOC = [
  { label: '不共享', value: 68.5, tone: '#c43f52' },
  { label: '07', value: 69.9, tone: '#228d5c' },
  { label: '07+12', value: 73.2, tone: '#27446e' },
  { label: '+COCO', value: 78.8, tone: '#f07e47' },
];
const COCO = [
  { label: 'IoU 0.5', value: 42.1, tone: '#228d5c' },
  { label: 'IoU 0.5–0.95', value: 21.5, tone: '#7c3aed' },
];

export function FcMetrics() {
  const [dataset, setDataset] = useState<'voc' | 'coco'>('voc');
  const [anim, setAnim] = useState(1);
  const prev = useRef<'voc' | 'coco'>('voc');
  const animRef = useRef(1);
  const isVoc = dataset === 'voc';

  // 切换时重新播放一次增长动画
  useEffect(() => {
    if (prev.current === dataset) return;
    prev.current = dataset;
    animRef.current = 0;
    setAnim(0);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      animRef.current = Math.min(1, animRef.current + dt * 2.4);
      setAnim(animRef.current);
      if (animRef.current < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dataset]);

  const ease = 1 - Math.pow(1 - anim, 3);
  const max = isVoc ? 80 : 50;
  const bars = isVoc ? VOC : COCO;

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 880, height: 560 }}>
        <svg viewBox="0 0 880 560" className="fc-svg" role="img"
          aria-label={isVoc ? 'VOC 2007 上不同数据规模的 mAP 柱状图' : 'COCO 上同一模型两个口径的 mAP 柱状图'}>
          <text x="80" y="34" fontSize="28" fill="#68778f">
            {isVoc ? 'PASCAL VOC 2007 test · mAP@0.5（%）' : 'MS COCO test-dev · mAP（%）'}
          </text>
          <line x1="80" y1="480" x2="850" y2="480" className="fc-axis" />
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1="80" y1={480 - f * 400} x2="850" y2={480 - f * 400} className="fc-gridline" />
              <text x="44" y={488 - f * 400} textAnchor="end" className="fc-tick" fontSize="28">{Math.round(f * max)}</text>
            </g>
          ))}
          {/* 旧口径：淡出 */}
          {(isVoc ? COCO : VOC).map((b, i) => {
            // 旧口径的几何与量程按“切换前”那一套算
            const oldIsVoc = !isVoc;
            const w = oldIsVoc ? 110 : 150;
            const gap = oldIsVoc ? 70 : 130;
            const omax = oldIsVoc ? 80 : 50;
            const x = 110 + i * (w + gap);
            const h = (b.value / omax) * 400 * (1 - ease);
            return (
              <g key={'old-' + b.label} opacity={1 - ease}>
                <rect x={x} y={480 - h} width={w} height={h} fill={b.tone} opacity="0.5" rx="6" />
              </g>
            );
          })}
          {/* 新口径：从底部升起，数字递增 */}
          {bars.map((b, i) => {
            const width = isVoc ? 110 : 150;
            const gap = isVoc ? 70 : 130;
            const x = 110 + i * (width + gap);
            const h = (b.value / max) * 400 * ease;
            return (
              <g key={b.label}>
                <rect x={x} y={480 - h} width={width} height={h} fill={b.tone} opacity="0.88" rx="6" />
                <rect x={x} y={480 - h} width={width} height="8" fill={b.tone} rx="4" />
                <text x={x + width / 2} y={480 - h - 16} textAnchor="middle" fontSize="34" fontWeight="700" fill={b.tone}>
                  {(b.value * ease).toFixed(1)}
                </text>
                <text x={x + width / 2} y="516" textAnchor="middle" fontSize="28" fill="#21324a">{b.label}</text>
              </g>
            );
          })}
          {/* 轴与标题同步淡入 */}
          {!isVoc && (
            <g>
              <path d="M185 96 L465 96" stroke="#f07e47" strokeWidth="3" strokeDasharray="8 6" fill="none" />
              <line x1="185" y1="96" x2="185" y2="118" stroke="#f07e47" strokeWidth="3" />
              <line x1="465" y1="96" x2="465" y2="118" stroke="#f07e47" strokeWidth="3" />
              <text x="325" y="82" textAnchor="middle" fontSize="28" fill="#f07e47">同一个模型</text>
            </g>
          )}
          <text x="80" y="552" fontSize="28" fill="#68778f">零基线柱状图；数值为论文报告值</text>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 904, top: 0, width: 568, height: 622, gap: 14 }}>
        <div className="fc-h">一次只看一个口径</div>
        <div className="fc-row" style={{ gap: 12 }}>
          <button className="fc-btn" aria-pressed={isVoc} onClick={() => setDataset('voc')}>VOC 数据规模</button>
          <button className="fc-btn" aria-pressed={!isVoc} onClick={() => setDataset('coco')}>COCO 两个口径</button>
        </div>
        <div className="fc-panel fc-col" style={{ gap: 6 }}>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">数据与划分</span>
            <span>{isVoc ? 'VOC07 trainval → test' : 'COCO train → test-dev'}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">模型</span>
            <span>VGG-16，300 个候选</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">指标</span>
            <span>{isVoc ? 'mAP@0.5' : 'mAP@0.5 与 @[.5,.95]'}</span>
          </div>
        </div>
        <div className="fc-panel" style={{ padding: '10px 16px' }}>
          <span className="fc-muted">
            {isVoc
              ? '两段增益要分开读：一是特征共享带来的提升，二是训练数据规模带来的提升，不要把两者算成同一笔。'
              : '两个口径测的是同一个模型：一个是 IoU 0.5，另一个是 IoU 0.5–0.95 的平均，难度不同。'}
          </span>
        </div>
        <div className={`fc-fb ${isVoc ? 'is-good' : 'is-warn'}`} style={{ marginTop: 'auto' }}>
          <span>
            {isVoc
              ? '四个数都是 VOC 2007 test 的 mAP@0.5，可以放在同一根轴上比较。'
              : '两个口径的难度不同：不能拿 42.1 减 21.5，也不能跨数据集比较。'}
          </span>
        </div>
      </div>
    </div>
  );
}
