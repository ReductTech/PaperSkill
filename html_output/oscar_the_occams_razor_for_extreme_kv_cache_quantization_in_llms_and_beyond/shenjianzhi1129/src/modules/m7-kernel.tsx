import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBar, drawSceneLabel, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
const STEPS = [
  { label: 'FHT+scaling', note: 'FHT+scaling：一次读入，搅匀并归一。', color: KV.green, traffic: 100 },
  { label: '量化', note: '量化：Key 按通道、Value 按 token。', color: KV.green, traffic: 48 },
  { label: '反量化+attention', note: '反量化+de-scaling+attention：边解压边算，不写回 FP16。', color: KV.green, traffic: 30 },
];

export const M7Kernel: React.FC<WidgetProps> = () => {
  const [stage, setStage] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    STEPS.forEach((s, i) => {
      const cx = 180 + i * 300;
      const active = i === stage;
      ctx.fillStyle = active ? s.color : KV.card;
      ctx.strokeStyle = active ? s.color : KV.border;
      ctx.lineWidth = active ? 3 : 2;
      ctx.fillRect(cx - 110, 70, 220, 70);
      ctx.strokeRect(cx - 110, 70, 220, 70);
      drawSceneLabel(ctx, cx - 92, 112, s.label, active ? KV.card : KV.ink, 13);
      if (i < 2) {
        ctx.strokeStyle = i < stage ? KV.green : KV.border;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + 112, 105);
        ctx.lineTo(cx + 188, 105);
        ctx.stroke();
      }
    });
    drawBar(ctx, 180, 190, 720, 16, STEPS[stage].traffic / 100, STEPS[stage].color);
    drawSceneLabel(ctx, 180, 182, `相对搬运 ${STEPS[stage].traffic}%`, STEPS[stage].color, 12);
    drawSceneLabel(ctx, 180, 244, STEPS[stage].note, STEPS[stage].color, 13);
  }, W, H);

  const onClick = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * W;
    const i = Math.round((cx - 180) / 300);
    if (i >= 0 && i < STEPS.length) setStage(i);
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientX)}>
        <canvas id="cv-m7-kernel" ref={ref} width={W} height={H} />
      </div>
      <div className="chip-row">
        {STEPS.map((s, i) => (
          <button key={i} className={`chip ${stage === i ? 'selected' : ''}`} onClick={() => setStage(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className={`feedback ${stage > 0 ? 'good' : ''}`}>{STEPS[stage].note}</div>
    </div>
  );
};

export default M7Kernel;
