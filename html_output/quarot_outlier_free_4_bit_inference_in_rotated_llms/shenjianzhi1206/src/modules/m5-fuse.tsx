import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawDoor, drawSofa, drawBolt, drawArrow, drawSceneLabel, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
const STEPS = [
  { label: '拆 RMSNorm', note: '拆 RMSNorm：把 diag(α) 吸收进相邻权重。' },
  { label: '预乘 Qᵀ', note: '预乘：W_k ← Qᵀ diag(α) W_k。' },
  { label: '后乘 Q', note: '后乘：W_out ← W_out Q。' },
  { label: '推理', note: '推理：块间激活已是 XQ，直接算。' },
];

export const M5Fuse: React.FC<WidgetProps> = () => {
  const [stage, setStage] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawSofa(ctx, 200, 140, 190, 74, Math.PI / 2, { outlier: stage === 3 });
    if (stage >= 1) drawBolt(ctx, 150, 110, 8);
    if (stage >= 2) drawBolt(ctx, 250, 110, 8);
    drawDoor(ctx, 480, 60, 110, 150);
    if (stage === 3) drawArrow(ctx, 310, 140, 460, 140, QR.green);
    drawSceneLabel(ctx, 80, 50, stage === 3 ? '已固定，直接通过' : '仓库预转', stage === 3 ? QR.green : QR.blue, 13);
    drawSceneLabel(ctx, 620, 90, STEPS[stage].label, QR.purple, 15);
    drawSceneLabel(ctx, 620, 125, stage === 3 ? '运行时旋转 0 次' : '运行时旋转 0 次', QR.green, 13);
    drawSceneLabel(ctx, 80, 250, STEPS[stage].note, QR.ink, 13);
  }, W, H);

  const onClick = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    if (x < 450) return;
    setStage(Math.min(3, Math.max(0, Math.floor((x - 450) / 150))));
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientX)}>
        <canvas id="cv-m5-fuse" ref={ref} width={W} height={H} />
      </div>
      <div className="chip-row">
        {STEPS.map((s, i) => (
          <button key={i} className={`chip ${stage === i ? 'selected' : ''}`} onClick={() => setStage(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className={`feedback ${stage === 3 ? 'good' : ''}`}>{STEPS[stage].note}</div>
    </div>
  );
};

export default M5Fuse;
