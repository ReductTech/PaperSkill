import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawCrate, drawBar, drawSceneLabel, drawLegend, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
type Method = 'gptq' | 'rtn';
type Bits = 4 | 8;
const PPL: Record<Method, Record<Bits, number>> = {
  gptq: { 4: 6.10, 8: 5.48 },
  rtn: { 4: 8.37, 8: 5.50 },
};
const BASE = 5.47;

export const M7Quant: React.FC<WidgetProps> = () => {
  const [method, setMethod] = useState<Method>('gptq');
  const [bits, setBits] = useState<Bits>(4);
  const ppl = PPL[method][bits];

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawCrate(ctx, 90, 60, 160, 140, bits === 4 ? 0.8 : 0.4);
    drawCrate(ctx, 280, 60, 160, 140, bits === 4 ? 0.6 : 0.3);
    drawSceneLabel(ctx, 90, 50, method === 'gptq' ? '精细拆装' : '现场快装', method === 'gptq' ? QR.purple : QR.blue, 13);
    drawBar(ctx, 560, 100, 440, 24, (ppl - 5) / 4, ppl > 7 ? QR.red : QR.green);
    const bx = 560 + ((BASE - 5) / 4) * 440;
    ctx.strokeStyle = QR.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, 84);
    ctx.lineTo(bx, 140);
    ctx.stroke();
    drawSceneLabel(ctx, 560, 90, `PPL ${ppl}`, QR.ink, 12);
    drawSceneLabel(ctx, bx + 4, 155, '基线 5.47', QR.muted, 12);
    drawLegend(ctx, 560, 230, [
      { label: '当前', color: ppl > 7 ? QR.red : QR.green },
      { label: '基线', color: QR.ink },
    ]);
  }, W, H);

  const text =
    method === 'rtn' && bits === 4
      ? 'RTN 4bit：8.37，小模型掉得多。'
      : bits === 8
      ? '8bit：RTN 也无损（5.50 vs 5.47）。'
      : 'GPTQ 4bit：6.10，4bit 可用。';

  return (
    <div>
      <canvas id="cv-m7-quant" ref={ref} width={W} height={H} />
      <div className="chip-row">
        <button className={`chip ${method === 'gptq' ? 'selected' : ''}`} onClick={() => setMethod('gptq')}>
          GPTQ
        </button>
        <button className={`chip ${method === 'rtn' ? 'selected' : ''}`} onClick={() => setMethod('rtn')}>
          RTN
        </button>
      </div>
      <div className="chip-row">
        {([4, 8] as Bits[]).map((b) => (
          <button key={b} className={`chip ${bits === b ? 'selected' : ''}`} onClick={() => setBits(b)}>
            {b}bit
          </button>
        ))}
      </div>
      <div className={`feedback ${method === 'rtn' && bits === 4 ? 'bad' : 'good'}`}>{text}</div>
    </div>
  );
};

export default M7Quant;
