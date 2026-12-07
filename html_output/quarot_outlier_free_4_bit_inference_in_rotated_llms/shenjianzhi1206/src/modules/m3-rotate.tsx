import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawDoor, drawSofa, drawArrow, drawBar, drawSceneLabel, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
type Mode = 'raw' | 'rot';

export const M3Rotate: React.FC<WidgetProps> = () => {
  const [mode, setMode] = useState<Mode>('raw');

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawDoor(ctx, 90, 60, 100, 150);
    drawSofa(ctx, 140, 140, 180, 74, mode === 'raw' ? 0 : Math.PI / 2, { outlier: true });
    drawDoor(ctx, 620, 60, 100, 150);
    drawSofa(ctx, 670, 140, 180, 74, mode === 'raw' ? 0 : Math.PI / 2, { outlier: true });
    if (mode === 'rot') drawArrow(ctx, 320, 120, 400, 120, QR.green);
    drawSceneLabel(ctx, 90, 50, '门宽 4bit', QR.ink, 13);
    drawSceneLabel(ctx, 620, 50, '门宽 4bit', QR.ink, 13);
    drawBar(ctx, 780, 100, 240, 20, mode === 'raw' ? 1 : 0.35, mode === 'raw' ? QR.red : QR.green);
    drawSceneLabel(ctx, 780, 90, mode === 'raw' ? '宽度 12：卡住' : '宽度 4：通过', mode === 'raw' ? QR.red : QR.green, 13);
    drawSceneLabel(ctx, 780, 150, '输出 = 不变', QR.purple, 13);
  }, W, H);

  const text =
    mode === 'raw'
      ? '原始：长边 12 > 门宽 4，卡住。'
      : '旋转：转到长边对齐，宽度变 4；输出完全不变。';

  return (
    <div>
      <canvas id="cv-m3-rotate" ref={ref} width={W} height={H} />
      <div className="chip-row">
        <button className={`chip ${mode === 'raw' ? 'selected' : ''}`} onClick={() => setMode('raw')}>
          原始
        </button>
        <button className={`chip ${mode === 'rot' ? 'selected' : ''}`} onClick={() => setMode('rot')}>
          旋转
        </button>
      </div>
      <div className={`feedback ${mode === 'raw' ? 'bad' : 'good'}`}>{text}</div>
    </div>
  );
};

export default M3Rotate;
