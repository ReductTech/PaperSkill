import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBar, drawSceneLabel, drawLegend, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
const A = [1, 1, 1, 100];
const B = [0.1, 0.1, 0.1, 0.1];
const B2 = [0.5, 0.5, 0.5, 0.5];
const FB = [
  { text: '正常 token：第 4 通道 100，其余 1。', cls: '' },
  { text: '淡 token：全通道 0.1。', cls: '' },
  { text: '缩放到同一范数后：淡 token 的 0.5 远大于正常 token 的 0.01，范围从 0.01 撑到 0.5。', cls: 'bad' },
];

export const M4Artifact: React.FC<WidgetProps> = () => {
  const [step, setStep] = useState(0);
  const vals = step === 0 ? A : step === 1 ? B : B2;

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    const x0 = 120;
    vals.forEach((v, i) => {
      const bh = Math.min(140, (v / 100) * 140);
      ctx.fillStyle = step === 2 && i < 3 ? KV.red : KV.blue;
      ctx.fillRect(x0 + i * 90, 200 - bh, 64, bh);
      drawSceneLabel(ctx, x0 + i * 90 + 8, 220, v.toFixed(2), KV.ink, 12);
    });
    drawSceneLabel(ctx, x0, 44, step === 0 ? '正常 token (a)' : step === 1 ? '淡 token (b)' : '缩放后的淡 token (b\')', KV.ink, 13);
    if (step === 2) {
      drawSceneLabel(ctx, 560, 110, '假离群值 0.5', KV.red, 14);
      drawSceneLabel(ctx, 560, 140, '正常通道只有 0.01', KV.muted, 12);
    }
    drawLegend(ctx, 560, 230, [
      { label: '正常', color: KV.blue },
      { label: '假离群', color: KV.red },
    ]);
  }, W, H);

  return (
    <div>
      <canvas id="cv-m4-artifact" ref={ref} width={W} height={H} />
      <div className="step-ctrl">
        <button className="tiny ghost" onClick={() => setStep((v) => Math.max(0, v - 1))} disabled={step === 0}>
          ← 上一步
        </button>
        <span className="step-label">
          第 <b>{step + 1}</b> / 3 步
        </span>
        <button className="tiny" onClick={() => setStep((v) => Math.min(2, v + 1))} disabled={step === 2}>
          下一步 →
        </button>
        <button className="tiny ghost" onClick={() => setStep(0)}>
          重置
        </button>
      </div>
      <div className={`feedback ${FB[step].cls}`}>{FB[step].text}</div>
    </div>
  );
};

export default M4Artifact;
