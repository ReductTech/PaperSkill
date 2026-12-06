import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawSceneLabel, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
const STEPS = [
  { label: '改权重', note: '改权重：吸收 RMSNorm、预乘/后乘 Q。', color: QR.purple },
  { label: 'GPTQ', note: 'GPTQ：4bit 权重。', color: QR.purple },
  { label: '激活量化', note: '激活：per-token 对称 4bit。', color: QR.green },
  { label: '4bit GEMM', note: '4bit GEMM：INT32 累加，反量化到 FP16。', color: QR.green },
  { label: 'KV cache', note: 'KV cache：4bit，按段反量化 + 在线 softmax。', color: QR.green },
];

export const M8Pipeline: React.FC<WidgetProps> = () => {
  const [stage, setStage] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    STEPS.forEach((s, i) => {
      const cx = 120 + i * 200;
      const active = i === stage;
      ctx.fillStyle = active ? s.color : QR.card;
      ctx.strokeStyle = active ? s.color : QR.border;
      ctx.lineWidth = active ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, 100, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSceneLabel(ctx, cx - 32, 158, s.label, active ? s.color : QR.ink, 12);
      if (i < 4) {
        ctx.strokeStyle = i < stage ? QR.green : QR.border;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + 38, 100);
        ctx.lineTo(cx + 162, 100);
        ctx.stroke();
      }
    });
    ctx.fillStyle = 'rgba(123,75,183,0.06)';
    ctx.fillRect(40, 56, 380, 88);
    ctx.fillStyle = 'rgba(47,125,79,0.06)';
    ctx.fillRect(420, 56, 620, 88);
    drawSceneLabel(ctx, 120, 226, STEPS[stage].note, STEPS[stage].color, 13);
  }, W, H);

  const onClick = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * W;
    const i = Math.round((cx - 120) / 200);
    if (i >= 0 && i < STEPS.length) setStage(i);
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientX)}>
        <canvas id="cv-m8-pipeline" ref={ref} width={W} height={H} />
      </div>
      <div className="chip-row">
        {STEPS.map((s, i) => (
          <button key={i} className={`chip ${stage === i ? 'selected' : ''}`} onClick={() => setStage(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className={`feedback ${stage >= 2 ? 'good' : ''}`}>{STEPS[stage].note}</div>
    </div>
  );
};

export default M8Pipeline;
