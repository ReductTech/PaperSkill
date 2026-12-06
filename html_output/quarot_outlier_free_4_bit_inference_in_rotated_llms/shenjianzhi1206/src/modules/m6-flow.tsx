import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawArrow, drawSceneLabel, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
const STEPS = [
  { label: 'W_v 右乘', note: 'W_v ← W_v H：按头离线融合。', color: QR.purple },
  { label: 'W_out 左乘', note: 'W_out ← H W_out：输出侧抵消。', color: QR.purple },
  { label: 'Q/K 在线', note: 'Q/K 在位置编码后各乘 H：RoPE 阻止离线融合。', color: QR.orange },
  { label: '分数不变', note: '两边都转，QKᵀ 不变。', color: QR.green },
];

export const M6Flow: React.FC<WidgetProps> = () => {
  const [stage, setStage] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    STEPS.forEach((s, i) => {
      const cx = 130 + i * 240;
      const active = i === stage;
      ctx.fillStyle = active ? s.color : QR.card;
      ctx.strokeStyle = active ? s.color : QR.border;
      ctx.lineWidth = active ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, 100, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSceneLabel(ctx, cx - 32, 158, s.label, active ? s.color : QR.ink, 12);
      if (i < 3) drawArrow(ctx, cx + 38, 100, cx + 190, 100, i < stage ? QR.green : QR.border);
    });
    drawSceneLabel(ctx, 130, 225, STEPS[stage].note, STEPS[stage].color, 13);
  }, W, H);

  const onClick = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * W;
    const i = Math.round((cx - 130) / 240);
    if (i >= 0 && i < STEPS.length) setStage(i);
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientX)}>
        <canvas id="cv-m6-flow" ref={ref} width={W} height={H} />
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

export default M6Flow;
