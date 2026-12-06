import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawArrow, drawSceneLabel, drawLegend, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
const FB = [
  { text: 'Y = XW：原始线性层。', cls: '' },
  { text: '插入 Q：Y = (XQ)(QᵀW)，输出不变。', cls: '' },
  { text: 'Q 取随机 Hadamard：H̃ = H diag(s)，O(d log d)。', cls: 'good' },
];

export const M4Math: React.FC<WidgetProps> = () => {
  const [step, setStep] = useState(0);

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    const boxes = step === 0 ? ['X', 'W'] : step === 1 ? ['X', 'Q', 'Qᵀ', 'W'] : ['H', 'diag(s)', 'W'];
    boxes.forEach((b, i) => {
      const x = 90 + i * 150;
      ctx.fillStyle = b === 'Q' || b === 'Qᵀ' ? 'rgba(123,75,183,0.16)' : b === 'H' || b === 'diag(s)' ? 'rgba(47,125,79,0.16)' : QR.card;
      ctx.strokeStyle = b === 'Q' || b === 'Qᵀ' ? QR.purple : b === 'H' || b === 'diag(s)' ? QR.green : QR.border;
      ctx.lineWidth = 2;
      ctx.fillRect(x, 90, 110, 70);
      ctx.strokeRect(x, 90, 110, 70);
      drawSceneLabel(ctx, x + 40, 132, b, QR.ink, 20);
      if (i < boxes.length - 1) drawArrow(ctx, x + 112, 125, x + 145, 125, QR.muted);
    });
    drawSceneLabel(ctx, 90, 60, step === 0 ? '原始' : step === 1 ? '两边夹 Q' : '快速实现', step === 2 ? QR.green : QR.ink, 14);
    drawSceneLabel(ctx, 90, 220, step === 2 ? '每层 1.5 次 Hadamard' : '输出保持等价', QR.green, 13);
    drawLegend(ctx, 700, 230, [
      { label: '旋转', color: QR.purple },
      { label: 'Hadamard', color: QR.green },
    ]);
  }, W, H);

  return (
    <div>
      <canvas id="cv-m4-math" ref={ref} width={W} height={H} />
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

export default M4Math;
