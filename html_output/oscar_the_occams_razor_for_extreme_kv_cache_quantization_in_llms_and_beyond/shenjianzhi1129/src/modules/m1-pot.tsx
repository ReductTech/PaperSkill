import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawPot, drawClump, drawBar, drawSceneLabel, drawLegend, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
const CTX = ['4K', '16K', '64K', '128K'];
const FP16 = [1, 4, 16, 32];
const CAP = 12;

export const M1Pot: React.FC<WidgetProps> = () => {
  const [idx, setIdx] = useState(1);
  const fp16 = FP16[idx];
  const int2 = fp16 / 5.3;
  const fits = int2 <= CAP;

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawPot(ctx, 60, 60, 300, 150, Math.min(1, int2 / CAP));
    if (fp16 > CAP) {
      drawClump(ctx, 140, 190, 16);
      drawClump(ctx, 250, 180, 13);
    }
    drawSceneLabel(ctx, 60, 50, `INT2 ${int2.toFixed(1)} 份`, fits ? KV.green : KV.red, 13);
    const x0 = 520;
    const x1 = 1040;
    drawBar(ctx, x0, 90, x1 - x0, 22, Math.min(1, fp16 / 32), fp16 > CAP ? KV.red : KV.blue);
    drawBar(ctx, x0, 145, x1 - x0, 22, Math.min(1, int2 / 32), fits ? KV.green : KV.red);
    drawSceneLabel(ctx, x0, 80, `FP16 ${fp16} 份`, KV.ink, 12);
    drawSceneLabel(ctx, x0, 135, `INT2 ${int2.toFixed(1)} 份`, KV.ink, 12);
    const cx = x0 + (CAP / 32) * (x1 - x0);
    ctx.strokeStyle = KV.orange;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, 60);
    ctx.lineTo(cx, 200);
    ctx.stroke();
    drawSceneLabel(ctx, cx + 6, 210, '容量', KV.orange, 12);
    drawLegend(ctx, x0, 245, [
      { label: 'FP16', color: KV.red },
      { label: 'INT2', color: KV.green },
    ]);
  }, W, H);

  const text = !fits
    ? `上下文 ${CTX[idx]}：INT2 约 ${int2.toFixed(1)} 份，仍超过容量；长上下文必须再靠 batch/分片。`
    : `上下文 ${CTX[idx]}：FP16 约 ${fp16} 份，INT2 约 ${int2.toFixed(1)} 份，才装得下。`;

  return (
    <div>
      <canvas id="cv-m1-pot" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {CTX.map((c, i) => (
          <button key={c} className={`chip ${idx === i ? 'selected' : ''}`} onClick={() => setIdx(i)}>
            {c}
          </button>
        ))}
      </div>
      <div className={`feedback ${fits ? 'good' : 'bad'}`}>{text}</div>
    </div>
  );
};

export default M1Pot;
