import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawDoor, drawSofa, drawBar, drawSceneLabel, drawLegend, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;

export const M1Door: React.FC<WidgetProps> = () => {
  const [bits, setBits] = useState(4);
  const fits = bits >= 12;
  const doorW = 40 + (bits - 4) * 10;
  const doorX = 300 - doorW / 2;

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawDoor(ctx, doorX, 60, doorW, 150);
    drawSofa(ctx, 300, 150, 190, 74, 0, { outlier: true });
    drawSceneLabel(ctx, 60, 50, `门宽 ${bits}bit`, fits ? QR.green : QR.red, 14);
    const x0 = 560;
    drawBar(ctx, x0, 90, 460, 22, 12 / 16, QR.red);
    drawBar(ctx, x0, 145, 460, 22, bits / 16, fits ? QR.green : QR.blue);
    drawSceneLabel(ctx, x0, 80, '家具宽度 12', QR.ink, 12);
    drawSceneLabel(ctx, x0, 135, `门宽 ${bits}`, QR.ink, 12);
    drawLegend(ctx, x0, 230, [
      { label: '家具', color: QR.red },
      { label: '门', color: QR.green },
    ]);
  }, W, H);

  const text = fits
    ? `门宽 ${bits}bit：能通过，但 ${bits}bit 显存更大；4bit 才最省。`
    : `门宽 ${bits}bit：家具宽 12，卡住。需要旋转，而不是把门拆了。`;

  return (
    <div>
      <canvas id="cv-m1-door" ref={ref} width={W} height={H} />
      <div className="ctrl">
        <label>
          门宽 <span className="val">{bits} bit</span>
        </label>
        <input type="range" min={4} max={16} value={bits} onChange={(e) => setBits(Number(e.target.value))} />
      </div>
      <div className={`feedback ${fits ? 'good' : 'bad'}`}>{text}</div>
    </div>
  );
};

export default M1Door;
