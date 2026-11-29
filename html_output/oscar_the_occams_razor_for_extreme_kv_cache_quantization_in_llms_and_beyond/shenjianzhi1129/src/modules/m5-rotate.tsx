import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawSceneLabel, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
const STEPS = [
  { label: '原汤', note: '原汤：少数通道尖峰。', color: KV.red },
  { label: 'Q/K 旋转', note: 'Q/K 在线 FHT：结块能量摊到所有通道，点积不变。', color: KV.green },
  { label: 'Value 旋转', note: 'Value：W_V、W_O 离线左/右乘 H，推理时零开销。', color: KV.green },
  { label: '注意力', note: '注意力：旋转后正常算。', color: KV.green },
];

export const M5Rotate: React.FC<WidgetProps> = () => {
  const [stage, setStage] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    const vals = stage === 0 ? [0.9, 0.15, 0.1, 0.12, 0.08, 0.1] : [0.45, 0.42, 0.4, 0.38, 0.41, 0.39];
    vals.forEach((v, i) => {
      const bh = v * 160;
      ctx.fillStyle = stage === 0 ? KV.red : KV.green;
      ctx.fillRect(80 + i * 70, 200 - bh, 50, bh);
    });
    STEPS.forEach((s, i) => {
      const cx = 620 + (i % 2) * 200;
      const cy = 80 + Math.floor(i / 2) * 70;
      const active = i === stage;
      ctx.fillStyle = active ? s.color : KV.card;
      ctx.strokeStyle = active ? s.color : KV.border;
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSceneLabel(ctx, cx - 28, cy + 44, s.label, active ? s.color : KV.ink, 12);
    });
    drawSceneLabel(ctx, 80, 40, stage === 0 ? '通道幅值：尖峰' : '通道幅值：摊平', stage === 0 ? KV.red : KV.green, 13);
    drawSceneLabel(ctx, 80, 240, STEPS[stage].note, STEPS[stage].color, 13);
  }, W, H);

  const onClick = (clientX: number, clientY: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const y = ((clientY - rect.top) / rect.height) * H;
    if (x < 600) return;
    const col = x > 800 ? 1 : 0;
    const row = y > 110 ? 1 : 0;
    setStage(row * 2 + col);
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientX, e.clientY)}>
        <canvas id="cv-m5-rotate" ref={ref} width={W} height={H} />
      </div>
      <div className="chip-row">
        {STEPS.map((s, i) => (
          <button key={i} className={`chip ${stage === i ? 'selected' : ''}`} onClick={() => setStage(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className={`feedback ${stage > 0 ? 'good' : 'bad'}`}>{STEPS[stage].note}</div>
    </div>
  );
};

export default M5Rotate;
