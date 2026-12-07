import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawSofa, drawSceneLabel, drawLegend, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
const N = 32;
const VALS = Array.from({ length: N }, (_, i) => (i === 3 ? 12 : i === 11 ? 9 : i === 19 ? 7 : 0.2 + ((i * 7) % 24) / 30));

export const M2Outlier: React.FC<WidgetProps> = () => {
  const [pos, setPos] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const idx = Math.min(N - 1, Math.round(pos * (N - 1)));
  const v = VALS[idx];
  const out = v > 4;

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    const x0 = 70;
    const y0 = 210;
    const step = 22;
    VALS.forEach((val, i) => {
      const bh = (val / 12) * 130;
      ctx.fillStyle = val > 4 ? QR.red : QR.blue;
      ctx.fillRect(x0 + i * step, y0 - bh, step - 4, bh);
    });
    ctx.strokeStyle = QR.orange;
    ctx.lineWidth = 2.5;
    const cx = x0 + idx * step + (step - 4) / 2;
    ctx.beginPath();
    ctx.moveTo(cx, 50);
    ctx.lineTo(cx, y0);
    ctx.stroke();
    drawSceneLabel(ctx, x0, 40, '通道幅值', QR.ink, 13);
    drawSofa(ctx, 860, 150, 170, 70, 0, { outlier: out });
    drawSceneLabel(ctx, 800, 220, out ? '长边' : '普通', out ? QR.red : QR.green, 13);
    drawLegend(ctx, x0, 250, [
      { label: '普通', color: QR.blue },
      { label: '离群', color: QR.red },
    ]);
  }, W, H);

  const setFromClientX = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)));
  };

  const text = out ? `幅值 ${v.toFixed(1)}，是长边；4bit 的范围被它撑大。` : `幅值 ${v.toFixed(1)}，正常。`;

  return (
    <div>
      <div
        ref={areaRef}
        style={{ cursor: 'ew-resize' }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) setFromClientX(e.clientX);
        }}
      >
        <canvas id="cv-m2-outlier" ref={ref} width={W} height={H} />
      </div>
      <div className="ctrl">
        <label>
          检查位置 <span className="val">{(pos * 100).toFixed(0)}%</span>
        </label>
        <input type="range" min={0} max={100} value={Math.round(pos * 100)} onChange={(e) => setPos(Number(e.target.value) / 100)} />
      </div>
      <div className={`feedback ${out ? 'bad' : 'good'}`}>{text}</div>
    </div>
  );
};

export default M2Outlier;
