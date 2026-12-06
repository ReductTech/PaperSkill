import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBar, drawSceneLabel, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
type M = 'smooth' | 'quik' | 'quarot';
const DATA: Record<M, { name: string; ppl: number; outliers: number; note: string; color: string }> = {
  smooth: { name: 'SmoothQuant', ppl: 83.12, outliers: 0, note: '83.12，4bit 激活直接崩。', color: QR.red },
  quik: { name: 'QUIK', ppl: 8.87, outliers: 256, note: '8.87，但保留 256 个高精度通道。', color: QR.orange },
  quarot: { name: 'QuaRot', ppl: 6.10, outliers: 0, note: '6.10，无高精度通道。', color: QR.green },
};

export const M9Compare: React.FC<WidgetProps> = () => {
  const [m, setM] = useState<M | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const d = m ? DATA[m] : null;

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    (['smooth', 'quik', 'quarot'] as M[]).forEach((k, i) => {
      const active = m === k;
      const y = 64 + i * 62;
      ctx.strokeStyle = active ? DATA[k].color : QR.border;
      ctx.lineWidth = active ? 4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(70, y);
      ctx.lineTo(600, y);
      ctx.stroke();
      drawSceneLabel(ctx, 70, y - 10, DATA[k].name, active ? DATA[k].color : QR.ink, 13);
    });
    if (d) {
      drawBar(ctx, 660, 80, 340, 22, Math.min(1, d.ppl / 90), d.color);
      drawBar(ctx, 660, 140, 340, 22, 1 - Math.min(1, d.outliers / 300), QR.purple);
      drawSceneLabel(ctx, 660, 70, `PPL ${d.ppl}`, QR.ink, 12);
      drawSceneLabel(ctx, 660, 130, `高精度通道 ${d.outliers}`, QR.ink, 12);
    }
    drawSceneLabel(ctx, 70, 250, d ? d.note : '点一条路线，比较精度与高精度通道。', d ? d.color : QR.muted, 13);
  }, W, H);

  const onClick = (clientY: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const y = ((clientY - rect.top) / rect.height) * H;
    setM(y < 95 ? 'smooth' : y < 157 ? 'quik' : 'quarot');
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientY)}>
        <canvas id="cv-m9-compare" ref={ref} width={W} height={H} />
      </div>
      <div className="chip-row">
        <button className={`chip ${m === 'smooth' ? 'selected' : ''}`} onClick={() => setM('smooth')}>
          SmoothQuant
        </button>
        <button className={`chip ${m === 'quik' ? 'selected' : ''}`} onClick={() => setM('quik')}>
          QUIK
        </button>
        <button className={`chip ${m === 'quarot' ? 'selected' : ''}`} onClick={() => setM('quarot')}>
          QuaRot
        </button>
      </div>
      <div className={`feedback ${m === 'quarot' ? 'good' : m === 'smooth' ? 'bad' : ''}`}>{d ? d.note : '点一条路线，比较精度与高精度通道。'}</div>
    </div>
  );
};

export default M9Compare;
